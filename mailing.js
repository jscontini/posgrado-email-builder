// Módulo de Mailing 1 a 1 con Gmail + Programador (Google Apps Script Bridge)
import { BASE_LAYOUT, BLOCK_TEMPLATES, DEFAULT_TEMPLATES, renderBaseHeader } from './templates.js';

let mailingHooks = null;
let mailingState = {
  configured: false,
  scriptUrl: '',
  senderName: 'Posgrados EEyN - UNSAM',
  senderEmail: '',
  remainingQuota: null,
  sourceMode: 'current', // 'current' | 'base' | 'history'
  selectedBaseId: '',
  selectedHistoryId: '',
  selectedHistoryPayload: null,
  parsedRecipients: [],
  invalidCount: 0,
  duplicateCount: 0,
  sendMode: 'now', // 'now' | 'schedule'
  activeTab: 'compose' // 'compose' | 'campaigns' | 'config'
};

// Personalización espejo de Google Apps Script para vista previa en vivo
export function applyPersonalizationPreview(templateStr, rawName, fallbackName) {
  const str = String(templateStr || '');
  const cleanName = String(rawName || '').trim();
  const cleanFallback = String(fallbackName || '').trim();
  const effectiveName = cleanName || cleanFallback;

  if (effectiveName) {
    return str.replace(/\{\{\s*nombre\s*\}\}/gi, effectiveName);
  }

  return str
    .replace(/\s+\{\{\s*nombre\s*\}\}(\s*[,.:;!?])/gi, '$1')
    .replace(/\{\{\s*nombre\s*\}\}\s*([,.:;!?])/gi, '$1')
    .replace(/\s+\{\{\s*nombre\s*\}\}\s+/gi, ' ')
    .replace(/\{\{\s*nombre\s*\}\}/gi, '');
}

// Parsear destinatarios desde texto pegado (Excel, CSV, líneas simples o "Nombre <email>")
export function parseRecipientsText(rawText) {
  const lines = String(rawText || '')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n');

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;
  const seen = new Set();
  const recipients = [];
  let invalidCount = 0;
  let duplicateCount = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    // Ignorar posible encabezado de CSV (ej: "email,nombre", "nombre;correo", etc.) en la primera línea no vacía
    if (!recipients.length && invalidCount === 0 && /^(e-?mail|correo|destinatario|nombre|apellido)/i.test(line) && !line.includes('@')) {
      continue;
    }

    let email = '';
    let name = '';

    // Formato: Nombre <correo@dominio.com>
    const angleMatch = line.match(/^(.*?)<\s*([^\s<>@]+@[^\s<>@]+\.[^\s<>@]{2,})\s*>$/);
    if (angleMatch) {
      name = angleMatch[1].replace(/^["']|["']$/g, '').trim();
      email = angleMatch[2].trim().toLowerCase();
    } else {
      // Separar por coma, punto y coma o tabulación (Excel / Sheets / CSV)
      const parts = line.split(/[;\t,]/).map(p => p.replace(/^["']|["']$/g, '').trim()).filter(Boolean);
      if (parts.length === 1) {
        email = parts[0].toLowerCase();
      } else if (parts.length >= 2) {
        // Detectar cuál columna contiene el @ (por si suben "Nombre, email" o "email, Nombre")
        const emailIdx = parts.findIndex(p => emailRegex.test(p));
        if (emailIdx !== -1) {
          email = parts[emailIdx].toLowerCase();
          name = parts.filter((_, idx) => idx !== emailIdx).join(' ').trim();
        } else {
          email = parts[0].toLowerCase();
          name = parts.slice(1).join(' ').trim();
        }
      }
    }

    if (!emailRegex.test(email)) {
      invalidCount++;
      continue;
    }

    if (seen.has(email)) {
      duplicateCount++;
      continue;
    }

    seen.add(email);
    recipients.push({ email, name });
  }

  return { recipients, invalidCount, duplicateCount };
}

function compilePayloadHtml(payload) {
  if (!payload || !Array.isArray(payload.blocks)) return '';
  const blocksHtml = payload.blocks.map(block => {
    const cfg = BLOCK_TEMPLATES[block.type];
    return cfg ? cfg.render(block.data) : '';
  }).join('\n');
  const headerHtml = renderBaseHeader(payload.emailTitle || 'Posgrados EEyN - UNSAM', payload.layout);
  return `${headerHtml}\n${blocksHtml}\n${BASE_LAYOUT.footer}`;
}

function formatDateAR(iso) {
  if (!iso) return '-';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleString('es-AR', {
    timeZone: 'America/Argentina/Buenos_Aires',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function getDefaultScheduleValue() {
  const d = new Date(Date.now() + 60 * 60 * 1000);
  d.setMinutes(0, 0, 0);
  const pad = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

// Llamada unificada a la API proxy de Cloudflare (con fallback a credenciales locales)
async function callMailingApi(payload) {
  const localCfg = getLocalMailingConfig();
  const body = {
    ...payload,
    scriptUrl: payload.scriptUrl || localCfg.scriptUrl || undefined,
    secretKey: payload.secretKey || localCfg.secretKey || undefined
  };

  const res = await fetch('/api/mailing', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });

  return await res.json();
}

function getLocalMailingConfig() {
  try {
    return JSON.parse(localStorage.getItem('unsam_mailing_config') || '{}');
  } catch {
    return {};
  }
}

function saveLocalMailingConfig(cfg) {
  localStorage.setItem('unsam_mailing_config', JSON.stringify(cfg));
}

export function initMailingModule(hooks) {
  mailingHooks = hooks;

  const btnOpenMailing = document.getElementById('btnOpenMailing');
  const modal = document.getElementById('mailingModal');
  const btnClose = document.getElementById('btnCloseMailingModal');

  if (!btnOpenMailing || !modal) return;

  // Tabs
  const tabBtns = modal.querySelectorAll('[data-mailing-tab]');
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      switchMailingTab(btn.dataset.mailingTab);
    });
  });

  // Abrir / Cerrar modal
  btnOpenMailing.addEventListener('click', openMailingModal);
  if (btnClose) btnClose.addEventListener('click', closeMailingModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeMailingModal();
  });

  // Fuente de plantilla
  const sourceRadios = modal.querySelectorAll('input[name="mailingSourceMode"]');
  sourceRadios.forEach(r => {
    r.addEventListener('change', () => {
      mailingState.sourceMode = r.value;
      updateSourceModeUI();
      updatePersonalizationStatus();
    });
  });

  const baseSelect = document.getElementById('mailingBaseSelect');
  if (baseSelect) {
    baseSelect.addEventListener('change', () => {
      mailingState.selectedBaseId = baseSelect.value;
      updatePersonalizationStatus();
    });
  }

  const historySelect = document.getElementById('mailingHistorySelect');
  if (historySelect) {
    historySelect.addEventListener('change', async () => {
      mailingState.selectedHistoryId = historySelect.value;
      await loadSelectedHistoryPayload(historySelect.value);
      updatePersonalizationStatus();
    });
  }

  const btnLoadSourceInEditor = document.getElementById('btnLoadSourceInEditor');
  if (btnLoadSourceInEditor) {
    btnLoadSourceInEditor.addEventListener('click', () => {
      if (mailingState.sourceMode === 'base' && mailingState.selectedBaseId) {
        mailingHooks.loadBaseTemplate(mailingState.selectedBaseId);
        closeMailingModal();
        mailingHooks.showToast('Plantilla cargada en el editor. Podés editarla y volver a "Enviar Mailing".', 'info');
      } else if (mailingState.sourceMode === 'history' && mailingState.selectedHistoryId) {
        mailingHooks.loadHistoryVersion(mailingState.selectedHistoryId);
        closeMailingModal();
        mailingHooks.showToast('Versión cargada en el editor.', 'info');
      }
    });
  }

  const btnCreateFromScratch = document.getElementById('btnMailingCreateScratch');
  if (btnCreateFromScratch) {
    btnCreateFromScratch.addEventListener('click', () => {
      if (confirm('¿Abrir una plantilla en blanco en el editor para diseñarla desde 0?')) {
        mailingHooks.loadBaseTemplate('plantilla_en_blanco');
        closeMailingModal();
        mailingHooks.showToast('Plantilla en blanco lista. Usá "+ Nombre" en cualquier texto para personalizar.', 'info');
      }
    });
  }

  // Botón + Nombre en el Asunto
  const btnInsertNameSubject = document.getElementById('btnInsertNameSubject');
  const subjectInput = document.getElementById('mailingSubjectInput');
  if (btnInsertNameSubject && subjectInput) {
    btnInsertNameSubject.addEventListener('click', () => {
      const start = subjectInput.selectionStart ?? subjectInput.value.length;
      const end = subjectInput.selectionEnd ?? subjectInput.value.length;
      const tag = '{{nombre}}';
      subjectInput.value = subjectInput.value.slice(0, start) + tag + subjectInput.value.slice(end);
      subjectInput.focus();
      subjectInput.setSelectionRange(start + tag.length, start + tag.length);
      updatePersonalizationStatus();
    });
    subjectInput.addEventListener('input', updatePersonalizationStatus);
  }

  const fallbackInput = document.getElementById('mailingFallbackName');
  if (fallbackInput) {
    fallbackInput.addEventListener('input', updatePersonalizationStatus);
  }

  // Destinatarios + importador CSV
  const recipientsInput = document.getElementById('mailingRecipientsInput');
  if (recipientsInput) {
    recipientsInput.addEventListener('input', () => {
      reparseRecipients();
    });
  }

  const csvFileInput = document.getElementById('mailingCsvInput');
  const btnImportCsv = document.getElementById('btnImportCsv');
  if (btnImportCsv && csvFileInput) {
    btnImportCsv.addEventListener('click', () => csvFileInput.click());
    csvFileInput.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const current = recipientsInput.value.trim();
        const imported = String(reader.result || '').trim();
        recipientsInput.value = current ? `${current}\n${imported}` : imported;
        reparseRecipients();
        mailingHooks.showToast(`Archivo "${file.name}" importado`, 'success');
      };
      reader.readAsText(file, 'UTF-8');
      csvFileInput.value = '';
    });
  }

  // Modo envío: Ahora vs Programar
  const sendModeRadios = modal.querySelectorAll('input[name="mailingSendMode"]');
  sendModeRadios.forEach(r => {
    r.addEventListener('change', () => {
      mailingState.sendMode = r.value;
      updateSendModeUI();
    });
  });

  // Botón enviar correo de prueba
  const btnSendTest = document.getElementById('btnSendTestEmail');
  if (btnSendTest) {
    btnSendTest.addEventListener('click', handleSendTestEmail);
  }

  // Botón principal enviar / programar
  const btnSubmitMailing = document.getElementById('btnSubmitMailing');
  if (btnSubmitMailing) {
    btnSubmitMailing.addEventListener('click', handleSubmitCampaign);
  }

  // Botón refrescar campañas programadas
  const btnRefreshCampaigns = document.getElementById('btnRefreshCampaigns');
  if (btnRefreshCampaigns) {
    btnRefreshCampaigns.addEventListener('click', loadCampaignsList);
  }

  // Pestaña configuración: guardar conexión y copiar script
  const btnSaveConfig = document.getElementById('btnSaveMailingConfig');
  if (btnSaveConfig) {
    btnSaveConfig.addEventListener('click', handleSaveConfig);
  }

  const btnCopyAppsScript = document.getElementById('btnCopyAppsScript');
  if (btnCopyAppsScript) {
    btnCopyAppsScript.addEventListener('click', handleCopyAppsScriptCode);
  }
}

async function openMailingModal() {
  const modal = document.getElementById('mailingModal');
  if (!modal) return;
  modal.classList.remove('hidden');

  // Pre-rellenar asunto si está vacío
  const subjectInput = document.getElementById('mailingSubjectInput');
  if (subjectInput && !subjectInput.value.trim()) {
    subjectInput.value = mailingHooks.getCurrentEmailTitle() || '';
  }

  // Pre-rellenar fecha por defecto del programador
  const schedInput = document.getElementById('mailingScheduleInput');
  if (schedInput && !schedInput.value) {
    schedInput.value = getDefaultScheduleValue();
  }

  populateTemplateSelectors();
  updateSourceModeUI();
  updateSendModeUI();
  reparseRecipients();
  updatePersonalizationStatus();

  await refreshConnectionStatus();
}

function closeMailingModal() {
  const modal = document.getElementById('mailingModal');
  if (modal) modal.classList.add('hidden');
}

function switchMailingTab(tabName) {
  mailingState.activeTab = tabName;
  const modal = document.getElementById('mailingModal');
  modal.querySelectorAll('[data-mailing-tab]').forEach(btn => {
    const isActive = btn.dataset.mailingTab === tabName;
    btn.className = isActive
      ? 'px-3.5 py-1.5 text-xs font-semibold rounded-md bg-unsamPurple text-white shadow-sm transition-all'
      : 'px-3.5 py-1.5 text-xs font-medium rounded-md text-slate-400 hover:text-slate-200 transition-all';
  });

  modal.querySelectorAll('[data-mailing-panel]').forEach(panel => {
    if (panel.dataset.mailingPanel === tabName) {
      panel.classList.remove('hidden');
    } else {
      panel.classList.add('hidden');
    }
  });

  if (tabName === 'campaigns') {
    loadCampaignsList();
  }
}

function populateTemplateSelectors() {
  const baseSelect = document.getElementById('mailingBaseSelect');
  if (baseSelect) {
    const currentId = mailingHooks.getCurrentTemplateId();
    baseSelect.innerHTML = '';
    Object.keys(DEFAULT_TEMPLATES).forEach(key => {
      const opt = document.createElement('option');
      opt.value = key;
      const hasCustom = !!localStorage.getItem(`custom_base_${key}`);
      opt.textContent = hasCustom ? `${DEFAULT_TEMPLATES[key].name} ⭐` : DEFAULT_TEMPLATES[key].name;
      baseSelect.appendChild(opt);
    });
    baseSelect.value = mailingState.selectedBaseId || currentId;
    mailingState.selectedBaseId = baseSelect.value;
  }

  const historySelect = document.getElementById('mailingHistorySelect');
  if (historySelect) {
    const historyItems = mailingHooks.getRecentHistory() || [];
    historySelect.innerHTML = '';
    if (historyItems.length === 0) {
      const opt = document.createElement('option');
      opt.value = '';
      opt.textContent = 'No hay versiones guardadas todavía';
      historySelect.appendChild(opt);
    } else {
      historyItems.forEach(item => {
        const opt = document.createElement('option');
        opt.value = item.id;
        opt.textContent = `${item.templateName} — ${item.timestamp} (${item.id})`;
        historySelect.appendChild(opt);
      });
      mailingState.selectedHistoryId = historySelect.value;
      loadSelectedHistoryPayload(historySelect.value);
    }
  }
}

async function loadSelectedHistoryPayload(id) {
  mailingState.selectedHistoryPayload = null;
  if (!id) return;
  try {
    if (id.startsWith('local_')) {
      const raw = localStorage.getItem(`template_${id}`);
      if (raw) mailingState.selectedHistoryPayload = JSON.parse(raw);
    } else {
      const res = await fetch(`/api/load?id=${encodeURIComponent(id)}`);
      if (res.ok) mailingState.selectedHistoryPayload = await res.json();
    }
  } catch (err) {
    console.warn('Error al precargar versión para mailing:', err);
  }
}

function updateSourceModeUI() {
  const baseWrap = document.getElementById('mailingBaseSelectWrap');
  const histWrap = document.getElementById('mailingHistorySelectWrap');
  const loadBtn = document.getElementById('btnLoadSourceInEditor');

  if (baseWrap) baseWrap.classList.toggle('hidden', mailingState.sourceMode !== 'base');
  if (histWrap) histWrap.classList.toggle('hidden', mailingState.sourceMode !== 'history');
  if (loadBtn) loadBtn.classList.toggle('hidden', mailingState.sourceMode === 'current');
}

function updateSendModeUI() {
  const schedWrap = document.getElementById('mailingScheduleWrap');
  if (schedWrap) schedWrap.classList.toggle('hidden', mailingState.sendMode !== 'schedule');
  updateSubmitButtonLabel();
}

function updateSubmitButtonLabel() {
  const btn = document.getElementById('btnSubmitMailing');
  if (!btn) return;
  const count = mailingState.parsedRecipients.length;
  if (mailingState.sendMode === 'schedule') {
    btn.textContent = count > 0 ? `Programar Envío (${count} correos 1 a 1)` : 'Programar Envío';
  } else {
    btn.textContent = count > 0 ? `Enviar Mailing Ahora (${count} correos 1 a 1)` : 'Enviar Mailing Ahora';
  }
}

function getActiveHtmlAndMeta() {
  if (mailingState.sourceMode === 'current') {
    return {
      html: mailingHooks.getCompiledHTML(),
      templateName: DEFAULT_TEMPLATES[mailingHooks.getCurrentTemplateId()]?.name || 'Diseño actual'
    };
  }
  if (mailingState.sourceMode === 'base') {
    const tpl = mailingHooks.getEffectiveBaseTemplate(mailingState.selectedBaseId);
    return {
      html: compilePayloadHtml(tpl),
      templateName: tpl?.name || mailingState.selectedBaseId
    };
  }
  if (mailingState.sourceMode === 'history' && mailingState.selectedHistoryPayload) {
    const p = mailingState.selectedHistoryPayload;
    return {
      html: compilePayloadHtml(p),
      templateName: `${DEFAULT_TEMPLATES[p.templateId]?.name || 'Versión'} (${mailingState.selectedHistoryId})`
    };
  }
  return { html: '', templateName: '' };
}

function reparseRecipients() {
  const input = document.getElementById('mailingRecipientsInput');
  const statsEl = document.getElementById('mailingRecipientsStats');
  if (!input) return;

  const { recipients, invalidCount, duplicateCount } = parseRecipientsText(input.value);
  mailingState.parsedRecipients = recipients;
  mailingState.invalidCount = invalidCount;
  mailingState.duplicateCount = duplicateCount;

  const withName = recipients.filter(r => r.name).length;
  const withoutName = recipients.length - withName;

  if (statsEl) {
    if (recipients.length === 0 && invalidCount === 0) {
      statsEl.innerHTML = `<span class="text-slate-500">Pegá 1 destinatario por línea (solo mail, o <code>mail, Nombre</code>) o importá un CSV.</span>`;
    } else {
      statsEl.innerHTML = `
        <span class="text-emerald-400 font-semibold">${recipients.length} válidos</span>
        <span class="text-slate-500">·</span>
        <span class="text-sky-300">${withName} con nombre</span>
        <span class="text-slate-500">·</span>
        <span class="text-slate-300">${withoutName} sin nombre</span>
        ${duplicateCount > 0 ? `<span class="text-slate-500">·</span><span class="text-amber-400">${duplicateCount} duplicados omitidos</span>` : ''}
        ${invalidCount > 0 ? `<span class="text-slate-500">·</span><span class="text-red-400">${invalidCount} inválidos</span>` : ''}
      `;
    }
  }

  updateSubmitButtonLabel();
  updatePersonalizationStatus();
}

function updatePersonalizationStatus() {
  const statusEl = document.getElementById('mailingPersonalizationStatus');
  if (!statusEl) return;

  const subject = document.getElementById('mailingSubjectInput')?.value || '';
  const fallback = document.getElementById('mailingFallbackName')?.value || '';
  const { html } = getActiveHtmlAndMeta();
  const hasTagInHtml = /\{\{\s*nombre\s*\}\}/i.test(html);
  const hasTagInSubject = /\{\{\s*nombre\s*\}\}/i.test(subject);

  if (hasTagInHtml || hasTagInSubject) {
    const sampleWith = applyPersonalizationPreview('Estimado/a {{nombre}},', 'María', fallback);
    const sampleWithout = applyPersonalizationPreview('Estimado/a {{nombre}},', '', fallback);
    const where = [hasTagInSubject ? 'asunto' : '', hasTagInHtml ? 'plantilla' : ''].filter(Boolean).join(' y ');
    statusEl.className = 'text-[11px] rounded-lg px-3 py-2 bg-emerald-950/50 border border-emerald-500/30 text-emerald-300';
    statusEl.innerHTML = `✅ Etiqueta <code>{{nombre}}</code> activa en <strong>${where}</strong>. Ejemplo con nombre: <em>"${sampleWith}"</em> · Sin nombre: <em>"${sampleWithout}"</em>`;
  } else {
    statusEl.className = 'text-[11px] rounded-lg px-3 py-2 bg-slate-800/70 border border-editorBorder text-slate-400';
    statusEl.innerHTML = `💡 Todavía no pusiste <code>{{nombre}}</code> en esta plantilla. Podés insertarla en cualquier texto del editor con el botón <strong class="text-slate-200">+ Nombre</strong> (o en el Asunto arriba).`;
  }
}

async function refreshConnectionStatus() {
  const badge = document.getElementById('mailingConnectionBadge');
  const quotaBadge = document.getElementById('mailingQuotaBadge');
  const urlInput = document.getElementById('mailingScriptUrlInput');
  const senderInput = document.getElementById('mailingSenderNameInput');
  const composeSenderInput = document.getElementById('mailingComposeSenderName');

  const localCfg = getLocalMailingConfig();
  let configured = !!(localCfg.scriptUrl && localCfg.secretKey);

  try {
    const res = await fetch('/api/mailing');
    if (res.ok) {
      const cfg = await res.json();
      if (cfg.configured) {
        configured = true;
        mailingState.scriptUrl = cfg.scriptUrl;
        mailingState.senderName = cfg.senderName || 'Posgrados EEyN - UNSAM';
      }
    }
  } catch {
    // Fallback local
  }

  if (urlInput && !urlInput.value) urlInput.value = mailingState.scriptUrl || localCfg.scriptUrl || '';
  if (senderInput && !senderInput.value) senderInput.value = mailingState.senderName || localCfg.senderName || 'Posgrados EEyN - UNSAM';
  if (composeSenderInput && !composeSenderInput.value) composeSenderInput.value = mailingState.senderName || localCfg.senderName || 'Posgrados EEyN - UNSAM';

  mailingState.configured = configured;

  if (!configured) {
    if (badge) {
      badge.className = 'text-[10px] px-2.5 py-1 rounded-full bg-amber-950/60 text-amber-300 border border-amber-500/40 font-semibold';
      badge.textContent = 'Sin conectar a Gmail (ir a pestaña Conexión)';
    }
    if (quotaBadge) quotaBadge.textContent = '';
    return;
  }

  try {
    const ping = await callMailingApi({ action: 'ping' });
    if (ping.success) {
      mailingState.senderEmail = ping.senderEmail || '';
      mailingState.remainingQuota = ping.remainingDailyQuota;
      if (badge) {
        badge.className = 'text-[10px] px-2.5 py-1 rounded-full bg-emerald-950/60 text-emerald-300 border border-emerald-500/40 font-semibold';
        badge.textContent = `Conectado: ${ping.senderEmail || 'Gmail OK'}`;
      }
      if (quotaBadge && ping.remainingDailyQuota !== undefined) {
        quotaBadge.textContent = `Cuota restante hoy: ${ping.remainingDailyQuota} envíos`;
      }
    } else if (badge) {
      badge.className = 'text-[10px] px-2.5 py-1 rounded-full bg-red-950/60 text-red-300 border border-red-500/40 font-semibold';
      badge.textContent = 'Error de conexión (revisar Conexión Gmail)';
    }
  } catch {
    if (badge) {
      badge.className = 'text-[10px] px-2.5 py-1 rounded-full bg-amber-950/60 text-amber-300 border border-amber-500/40 font-semibold';
      badge.textContent = 'Modo local sin servidor Cloudflare';
    }
  }
}

async function handleSendTestEmail() {
  const testEmail = document.getElementById('mailingTestEmailInput')?.value.trim();
  const testName = document.getElementById('mailingTestNameInput')?.value.trim() || 'Prueba';
  const subject = document.getElementById('mailingSubjectInput')?.value.trim() || 'Prueba de Mailing - UNSAM';
  const fallbackName = document.getElementById('mailingFallbackName')?.value || '';
  const senderName = document.getElementById('mailingComposeSenderName')?.value.trim() || mailingState.senderName;

  if (!testEmail || !testEmail.includes('@')) {
    mailingHooks.showToast('Ingresá un correo válido para la prueba', 'warning');
    return;
  }

  const { html } = getActiveHtmlAndMeta();
  if (!html) {
    mailingHooks.showToast('No hay contenido HTML en la plantilla seleccionada', 'danger');
    return;
  }

  const btn = document.getElementById('btnSendTestEmail');
  const orig = btn.textContent;
  btn.disabled = true;
  btn.textContent = 'Enviando...';

  try {
    const res = await callMailingApi({
      action: 'send_test',
      testEmail,
      testName,
      subject,
      html,
      fallbackName,
      senderName
    });

    if (res.success) {
      mailingHooks.showToast(`Correo de prueba enviado a ${testEmail}`, 'success');
      refreshConnectionStatus();
    } else {
      mailingHooks.showToast(res.error || 'No se pudo enviar la prueba', 'danger');
      if (res.needsConfig) switchMailingTab('config');
    }
  } catch (err) {
    mailingHooks.showToast('Error al conectar con /api/mailing', 'danger');
  } finally {
    btn.disabled = false;
    btn.textContent = orig;
  }
}

async function handleSubmitCampaign() {
  const subject = document.getElementById('mailingSubjectInput')?.value.trim();
  const fallbackName = document.getElementById('mailingFallbackName')?.value || '';
  const senderName = document.getElementById('mailingComposeSenderName')?.value.trim() || mailingState.senderName;
  const recipients = mailingState.parsedRecipients;

  if (!subject) {
    mailingHooks.showToast('Ingresá un asunto para el correo', 'warning');
    return;
  }
  if (recipients.length === 0) {
    mailingHooks.showToast('Agregá al menos un destinatario válido', 'warning');
    return;
  }

  const { html, templateName } = getActiveHtmlAndMeta();
  if (!html) {
    mailingHooks.showToast('No se pudo compilar la plantilla seleccionada', 'danger');
    return;
  }

  const isSchedule = mailingState.sendMode === 'schedule';
  let scheduledAtIso = null;

  if (isSchedule) {
    const rawDt = document.getElementById('mailingScheduleInput')?.value;
    if (!rawDt) {
      mailingHooks.showToast('Seleccioná fecha y hora para programar el envío', 'warning');
      return;
    }
    const dt = new Date(rawDt);
    if (isNaN(dt.getTime()) || dt.getTime() <= Date.now()) {
      mailingHooks.showToast('La fecha programada debe ser futura', 'warning');
      return;
    }
    scheduledAtIso = dt.toISOString();
  }

  const confirmMsg = isSchedule
    ? `¿Programar el envío individual (1 a 1) de ${recipients.length} correos para el ${formatDateAR(scheduledAtIso)}?`
    : `¿Enviar ahora ${recipients.length} correos individuales (1 a 1) desde tu Gmail?`;

  if (!confirm(confirmMsg)) return;

  const btn = document.getElementById('btnSubmitMailing');
  const orig = btn.textContent;
  btn.disabled = true;
  btn.textContent = isSchedule ? 'Programando...' : 'Enviando tandas...';

  try {
    const res = await callMailingApi({
      action: isSchedule ? 'schedule' : 'send_now',
      subject,
      html,
      fallbackName,
      senderName,
      templateName,
      recipients,
      scheduledAt: scheduledAtIso
    });

    if (res.success) {
      if (isSchedule) {
        mailingHooks.showToast(`✅ Envío programado (${recipients.length} contactos) para ${formatDateAR(res.scheduledAt)}`, 'success');
      } else if (res.remainingPending > 0) {
        mailingHooks.showToast(`✅ Enviados ${res.sent}/${res.total}. Los ${res.remainingPending} restantes seguirán automáticamente en tandas.`, 'success');
      } else {
        mailingHooks.showToast(`✅ Mailing completado: ${res.sent} enviados, ${res.failed || 0} errores.`, 'success');
      }
      switchMailingTab('campaigns');
      refreshConnectionStatus();
    } else {
      mailingHooks.showToast(res.error || 'Error al procesar el mailing', 'danger');
      if (res.needsConfig) switchMailingTab('config');
    }
  } catch (err) {
    mailingHooks.showToast('Error al comunicarse con el servicio de mailing', 'danger');
  } finally {
    btn.disabled = false;
    btn.textContent = orig;
    updateSubmitButtonLabel();
  }
}

async function loadCampaignsList() {
  const container = document.getElementById('mailingCampaignsList');
  if (!container) return;

  container.innerHTML = '<p class="text-xs text-slate-400 italic text-center py-6 animate-pulse">Consultando envíos en Google Apps Script...</p>';

  try {
    const res = await callMailingApi({ action: 'list_campaigns' });
    if (!res.success) {
      container.innerHTML = `<p class="text-xs text-amber-300 text-center py-6">${res.error || 'Conectá tu Google Apps Script para ver tus envíos.'}</p>`;
      return;
    }

    const campaigns = res.campaigns || [];
    if (campaigns.length === 0) {
      container.innerHTML = '<p class="text-xs text-slate-500 italic text-center py-6">Todavía no tenés campañas enviadas ni programadas.</p>';
      return;
    }

    container.innerHTML = '';
    campaigns.forEach(c => {
      const pct = c.total > 0 ? Math.min(100, Math.round(((c.sent + c.failed) / c.total) * 100)) : 0;
      const statusBadgeClass =
        c.status === 'COMPLETADO' ? 'bg-emerald-950 text-emerald-300 border-emerald-500/40' :
        c.status === 'PROGRAMADO' ? 'bg-sky-950 text-sky-300 border-sky-500/40' :
        c.status === 'ENVIANDO' ? 'bg-amber-950 text-amber-300 border-amber-500/40' :
        'bg-red-950 text-red-300 border-red-500/40';

      const canCancel = c.status === 'PROGRAMADO' || c.status === 'ENVIANDO';
      const card = document.createElement('div');
      card.className = 'bg-editorDarkLighter border border-editorBorder rounded-lg p-3.5 space-y-2';
      card.innerHTML = `
        <div class="flex items-start justify-between gap-2">
          <div class="min-w-0">
            <div class="text-xs font-semibold text-white truncate">${c.subject || '(Sin asunto)'}</div>
            <div class="text-[10px] text-slate-400 truncate">${c.templateName || ''} · Programado: ${formatDateAR(c.scheduledAt)}</div>
          </div>
          <span class="text-[10px] font-bold px-2 py-0.5 rounded border shrink-0 ${statusBadgeClass}">${c.status}</span>
        </div>
        <div class="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
          <div class="h-full bg-gradient-to-r from-unsamBlue to-unsamPink transition-all" style="width: ${pct}%;"></div>
        </div>
        <div class="flex items-center justify-between text-[10px] text-slate-400">
          <span>Enviados: <strong class="text-emerald-400">${c.sent}</strong> / ${c.total}${c.failed > 0 ? ` · Errores: <strong class="text-red-400">${c.failed}</strong>` : ''}</span>
          ${canCancel ? `<button type="button" data-cancel-camp="${c.id}" class="text-red-400 hover:text-red-300 font-semibold cursor-pointer">Cancelar envío</button>` : `<span class="font-mono text-slate-500">${c.id}</span>`}
        </div>
      `;

      const cancelBtn = card.querySelector('[data-cancel-camp]');
      if (cancelBtn) {
        cancelBtn.addEventListener('click', async () => {
          if (!confirm(`¿Cancelar el envío "${c.subject}"?`)) return;
          const r = await callMailingApi({ action: 'cancel_campaign', campaignId: c.id });
          if (r.success) {
            mailingHooks.showToast('Envío cancelado', 'info');
            loadCampaignsList();
          } else {
            mailingHooks.showToast(r.error || 'No se pudo cancelar', 'danger');
          }
        });
      }

      container.appendChild(card);
    });
  } catch {
    container.innerHTML = '<p class="text-xs text-red-400 text-center py-6">No se pudo cargar la lista de campañas.</p>';
  }
}

async function handleSaveConfig() {
  const scriptUrl = document.getElementById('mailingScriptUrlInput')?.value.trim() || '';
  const secretKey = document.getElementById('mailingSecretKeyInput')?.value.trim() || '';
  const senderName = document.getElementById('mailingSenderNameInput')?.value.trim() || 'Posgrados EEyN - UNSAM';

  if (!scriptUrl) {
    mailingHooks.showToast('Pegá la URL de tu Google Apps Script (termina en /exec)', 'warning');
    return;
  }

  const btn = document.getElementById('btnSaveMailingConfig');
  const orig = btn.textContent;
  btn.disabled = true;
  btn.textContent = 'Probando conexión...';

  try {
    const res = await callMailingApi({
      action: 'save_config',
      scriptUrl,
      secretKey,
      senderName
    });

    if (res.success) {
      const localPrev = getLocalMailingConfig();
      saveLocalMailingConfig({
        scriptUrl,
        secretKey: secretKey || localPrev.secretKey || '',
        senderName
      });
      mailingState.configured = true;
      mailingState.scriptUrl = scriptUrl;
      mailingState.senderName = senderName;
      mailingHooks.showToast(`✅ Conectado a Gmail (${res.senderEmail || 'OK'}) · Cuota hoy: ${res.remainingDailyQuota}`, 'success');
      await refreshConnectionStatus();
    } else {
      mailingHooks.showToast(res.error || 'No se pudo conectar con Google Apps Script', 'danger');
    }
  } catch {
    mailingHooks.showToast('Error al verificar la conexión con /api/mailing', 'danger');
  } finally {
    btn.disabled = false;
    btn.textContent = orig;
  }
}

async function handleCopyAppsScriptCode() {
  try {
    const res = await fetch('./google-apps-script/mailing-bridge.gs');
    if (!res.ok) throw new Error('No se pudo leer el archivo del script');
    const code = await res.text();
    await navigator.clipboard.writeText(code);
    mailingHooks.showToast('Código de Google Apps Script copiado al portapapeles', 'success');
  } catch (err) {
    console.error(err);
    mailingHooks.showToast('No se pudo copiar el código automáticamente', 'danger');
  }
}

// Lógica del editor interactivo UNSAM Email Builder
import {
  BASE_LAYOUT,
  BLOCK_TEMPLATES,
  DEFAULT_TEMPLATES,
  DEFAULT_CURRICULUM_COLUMNS,
  DEFAULT_LAYOUT_OPTIONS,
  BLOCK_DEFAULT_SPACING,
  SUBBOX_SUPPORTED_BLOCKS,
  renderBaseHeader,
  getGeneralInfoBullets
} from './templates.js';
import { initMailingModule } from './mailing.js';

// Paleta de Colores Institucionales (Organizada por columnas en grilla de 4)
const INSTITUTIONAL_COLORS = [
  '#974594', '#6a3189', '#575ea7', '#254194', // Fila 1
  '#b04b96', '#854091', '#6674b6', '#385da8', // Fila 2
  '#c56aa7', '#9277b4', '#788dc6', '#647bbc', // Fila 3
  '#c78ebe', '#afa2ce', '#96a8d5', '#8ca2d3', // Fila 4
  '#dfcce3', '#d3d1e8', '#c6d5ed', '#c6d5ed'  // Fila 5
];

// ESTADO GLOBAL DE LA APLICACIÓN
let state = {
  currentTemplateId: 'finanzas_abiertas',
  blocks: [],
  selectedBlockId: null,
  viewMode: 'design', // 'design' | 'preview'
  emailTitle: '',
  layout: { ...DEFAULT_LAYOUT_OPTIONS }
};

// Referencias a elementos del DOM
const templateBaseSelector = document.getElementById('templateBaseSelector');
const addBlocksContainer = document.getElementById('addBlocksContainer');
const sortableBlocksContainer = document.getElementById('sortableBlocksContainer');
const designCanvasWrapper = document.getElementById('designCanvasWrapper');
const designCanvasTable = document.getElementById('designCanvasTable');
const previewCanvasWrapper = document.getElementById('previewCanvasWrapper');
const previewIframe = document.getElementById('previewIframe');
const layoutEmailWidth = document.getElementById('layoutEmailWidth');
const layoutOuterPaddingY = document.getElementById('layoutOuterPaddingY');
const layoutOuterPaddingX = document.getElementById('layoutOuterPaddingX');
const tabDesign = document.getElementById('tabDesign');
const tabPreview = document.getElementById('tabPreview');
const dynamicBlockForm = document.getElementById('dynamicBlockForm');
const emptyEditorState = document.getElementById('emptyEditorState');
const selectedBlockBadge = document.getElementById('selectedBlockBadge');
const loadIdInput = document.getElementById('loadIdInput');
const loadBtn = document.getElementById('loadBtn');
const btnCopyHtml = document.getElementById('btnCopyHtml');
const btnDownloadHtml = document.getElementById('btnDownloadHtml');
const btnSaveKV = document.getElementById('btnSaveKV');
const saveStatusDetail = document.getElementById('saveStatusDetail');
const toastContainer = document.getElementById('toastContainer');
const historyListContainer = document.getElementById('historyListContainer');
const refreshHistoryBtn = document.getElementById('refreshHistoryBtn');
const btnSetCurrentAsBase = document.getElementById('btnSetCurrentAsBase');
const btnResetBase = document.getElementById('btnResetBase');

// Valores por defecto para la creación de nuevos bloques individuales
const BLOCK_DEFAULTS = {
  header: {
    headerImageUrl: "https://res.cloudinary.com/dinnx4lo9/image/upload/v1782495483/unnamed_sc5anc.jpg",
    headerImageAlt: "Encabezado UNSAM"
  },
  subheader: {
    subHeaderImageUrl: "https://res.cloudinary.com/dinnx4lo9/image/upload/v1772817421/Sin_t%C3%ADtulo_7_u9qfqt.png",
    subHeaderImageAlt: "Subencabezado"
  },
  intro: {
    saludo: "Estimado/a,",
    introText: "Nos complace ponernos en contacto para compartirte novedades del posgrado..."
  },
  alert: {
    alertType: "success",
    alertColor: "",
    alertTitle: "Novedades Abiertas",
    alertContent: "El período de inscripciones se encuentra habilitado."
  },
  generalInfo: {
    sectionTitle: "Información General y Cursada",
    card1Label: "Duración",
    card1Value: "2 Años",
    card1Text: "Cursada híbrida con presencialidad programada.",
    card2Label: "Sede",
    card2Value: "Edificio Volta (UNSAM)",
    card2Text: "Av. Presidente Roque Sáenz Peña 832, CABA.",
    card3Label: "Esquema Horario",
    card3Bullet1: "Clases virtuales semanales.",
    card3Bullet2: "Clases presenciales mensuales intensivas.",
    card3Footer: "* Los horarios definitivos serán informados oportunamente."
  },
  targetAudience: {
    sectionTitle: "¿A quién está dirigido?",
    introText: "El programa está orientado a los siguientes perfiles:",
    item1Title: "Profesionales de grado:",
    item1Text: "En áreas afines.",
    item2Title: "Gente del sector privado:",
    item2Text: "Que busque herramientas de gestión.",
    item3Title: "Funcionarios públicos:",
    item3Text: "De áreas de planeamiento y tecnología.",
    item4Title: "Investigadores:",
    item4Text: "Ligados al desarrollo y vinculación.",
    item5Title: "Emprendedores:",
    item5Text: "Que impulsen proyectos innovadores."
  },
  about: {
    sectionTitle: "Sobre la Carrera",
    descriptionText: "Este posgrado tiene como objetivo brindar herramientas analíticas y prácticas para potenciar tus competencias profesionales y académicas."
  },
  admission: {
    sectionTitle: "Admisión y Requisitos",
    admissionCondition: "Graduados universitarios con título de grado de 4 años mínimo.",
    requirementsTitle: "Lista de Documentación Obligatoria a Presentar:",
    doc1: "<strong>CV académico y profesional</strong> actualizado.",
    doc2: "<strong>Ficha de preinscripción</strong> de SIU-Guaraní.",
    doc3: "<strong>DNI</strong> escaneado legible.",
    doc4: "<strong>Título de grado</strong> escaneado frente y dorso.",
    doc5: "<strong>Certificado analítico de grado</strong> detallado.",
    doc6: "<strong>Partida de Nacimiento</strong> completa.",
    doc7: "<strong>Acreditación de inglés</strong> o carta declaratoria.",
    doc8: "<strong>Dos cartas de recomendación</strong> académicas y/o profesionales.",
    extraInfoTitle: "Títulos obtenidos en el extranjero:",
    extraInfoText: "Deben contar con Apostilla de La Haya o legalizaciones correspondientes del país emisor."
  },
  curriculum: {
    sectionTitle: "Plan de Estudio y Carga Horaria",
    totalHoursText: "CARGA HORARIA TOTAL DE CURSADA:",
    totalHoursValue: "540 hs",
    totalCreditsValue: "32,40",
    areas: [
      {
        name: "Área Formativa Principal",
        totalLabel: "Total Área Formativa:",
        totalHours: "100 hs",
        totalCredits: "6,00",
        subjects: [
          { name: "Asignatura de Prueba 1", duration: "Cuatrimestral", weekly: "2 hs", total: "40 hs", credits: "2,5" },
          { name: "Asignatura de Prueba 2", duration: "Cuatrimestral", weekly: "3 hs", total: "60 hs", credits: "3,5" }
        ]
      }
    ]
  },
  tuition: {
    sectionTitle: "Aranceles y Medios de Pago",
    residentTitle: "Postulantes Residentes",
    residentCuotas: "20 Cuotas Mensuales",
    residentMonto: "$500.000",
    residentObs: "* Arancel vigente sujeto a modificación.",
    nonResidentTitle: "Extranjeros No Residentes",
    nonResidentCuotas: "20 Cuotas Mensuales",
    nonResidentMonto: "400 USD",
    nonResidentObs: "* Arancel vigente sujeto a modificación.",
    discountText: "<strong>Descuento Comunidad UNSAM:</strong> 50% de beneficio para egresados, docentes y nodocentes.",
    paymentText: "<strong>Medios de Pago:</strong> Cobros electrónicos habilitados por sistema SIRO."
  },
  bannerImage: {
    bannerImageUrl: "https://res.cloudinary.com/dinnx4lo9/image/upload/v1781018644/mariela_b6smiw.png",
    bannerImageAlt: "Banner Intermedio"
  },
  cta: {
    sectionTitle: "¿Deseás recibir asesoramiento o asistir a charlas?",
    charlaLabel: "Notificaciones de la próxima charla:",
    charlaUrl: "https://docs.google.com/forms/d/e/1FAIpQLSeOFIgYiN4uoG3lNVX-ObqbHlOPtWrGgsz6AgwL90KUc5QftA/viewform",
    charlaBtnText: "INSCRIBIRME AQUÍ",
    whatsappLabel: "Contacto directo por WhatsApp:",
    whatsappUrl: "https://wa.me/541168083537",
    whatsappBtnText: "WHATSAPP INFORMATIVO",
    videoLabel: "Te compartimos la grabación de nuestra última Charla Informativa:",
    videoUrl: "https://example.com/grabacion-charla",
    videoBtnText: "Ver Grabación de la Charla Informativa →"
  },
  closing: {
    closingText: "Quedamos a tu entera disposición ante cualquier consulta.<br><br>Atentamente,"
  },
  signature: {
    signatureImageUrl: "https://res.cloudinary.com/dinnx4lo9/image/upload/v1789657920/PIE_DE_PAGINA_lavzbp.jpg",
    signatureImageAlt: "Secretaría de Posgrados - Escuela de Economía y Negocios - UNSAM"
  },
  footer: {
    linkedinUrl: "https://www.linkedin.com/school/unsam/",
    instagramUrl: "https://www.instagram.com/unsamoficial/",
    twitterUrl: "https://twitter.com/unsamoficial",
    webUrl: "https://unsam.edu.ar",
    copyright: "&copy; 2026 Escuela de Economía y Negocios - UNSAM. Todos los derechos reservados."
  },
  customBox: {
    boxStyle: "soft",
    boxColor: "",
    title: "",
    titleColor: "#6a3189",
    content: "",
    footerNote: "",
    bullets: [],
    subBoxes: []
  },
  lineBreak: {
    height: "20px"
  }
};

// Caché en memoria de plantillas base personalizadas sincronizadas con Cloudflare KV
let cloudCustomBases = {};
let recentHistoryCache = [];

// Generador de UUID corto para instancias de bloques
function generateId() {
  return 'block_' + Math.random().toString(36).substr(2, 9);
}

// INICIALIZACIÓN
document.addEventListener('DOMContentLoaded', async () => {
  setupBaseTemplatesSelector();
  setupAddBlockPanel();
  setupSortable();
  setupEventListeners();
  loadTemplate(state.currentTemplateId);
  checkKVStatus();
  loadHistory();
  if (refreshHistoryBtn) {
    refreshHistoryBtn.addEventListener('click', loadHistory);
  }
  initMailingModule({
    getCompiledHTML: () => compileFinalHTML(),
    getCurrentEmailTitle: () => state.emailTitle,
    getCurrentTemplateId: () => state.currentTemplateId,
    getEffectiveBaseTemplate: (id) => getEffectiveBaseTemplate(id),
    getRecentHistory: () => recentHistoryCache,
    loadBaseTemplate: (templateId) => {
      state.currentTemplateId = templateId;
      templateBaseSelector.value = templateId;
      loadTemplate(templateId);
    },
    loadHistoryVersion: (id) => {
      loadIdInput.value = id;
      loadFromCloudflareKV();
    },
    showToast: (msg, type) => showToast(msg, type)
  });
  await syncCustomBasesFromCloud();
});

// Sincronizar plantillas base personalizadas desde Cloudflare KV para respetar imágenes/cambios guardados
async function syncCustomBasesFromCloud() {
  try {
    const res = await fetch('/api/base');
    if (!res.ok) return;
    const data = await res.json();
    if (data && data.success && data.bases && typeof data.bases === 'object') {
      cloudCustomBases = data.bases;
      let updatedCurrent = false;
      Object.keys(cloudCustomBases).forEach(tplId => {
        const cloudBase = cloudCustomBases[tplId];
        const localRaw = localStorage.getItem(`custom_base_${tplId}`);
        let localUpdated = 0;
        if (localRaw) {
          try { localUpdated = new Date(JSON.parse(localRaw).updatedAt || 0).getTime() || 0; } catch {}
        }
        const cloudUpdated = new Date(cloudBase.updatedAt || 0).getTime() || 0;
        if (!localRaw || cloudUpdated >= localUpdated) {
          localStorage.setItem(`custom_base_${tplId}`, JSON.stringify(cloudBase));
          if (tplId === state.currentTemplateId) updatedCurrent = true;
        }
      });
      setupBaseTemplatesSelector();
      if (updatedCurrent) {
        loadTemplate(state.currentTemplateId);
      }
    }
  } catch (err) {
    console.warn('No se pudieron sincronizar las plantillas base desde la nube:', err);
  }
}

// Guardar plantilla base personalizada tanto en localStorage como en Cloudflare KV
async function persistCustomBase(templateId, payload) {
  localStorage.setItem(`custom_base_${templateId}`, JSON.stringify(payload));
  cloudCustomBases[templateId] = payload;
  try {
    await fetch('/api/base', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
  } catch (err) {
    console.warn('Plantilla base guardada solo en localStorage (nube no disponible):', err);
  }
}

// Eliminar plantilla base personalizada de localStorage y de Cloudflare KV
async function removeCustomBase(templateId) {
  localStorage.removeItem(`custom_base_${templateId}`);
  delete cloudCustomBases[templateId];
  try {
    await fetch(`/api/base?templateId=${encodeURIComponent(templateId)}`, {
      method: 'DELETE'
    });
  } catch (err) {
    console.warn('No se pudo eliminar plantilla base en la nube:', err);
  }
}

// Obtener plantilla base efectiva (predeterminada o personalizada por el usuario)
function getEffectiveBaseTemplate(templateId) {
  const customKey = `custom_base_${templateId}`;
  const customData = localStorage.getItem(customKey);
  const defaultTpl = DEFAULT_TEMPLATES[templateId];

  let parsed = null;
  if (customData) {
    try {
      parsed = JSON.parse(customData);
    } catch (e) {
      console.error('Error al parsear plantilla base personalizada:', e);
    }
  } else if (cloudCustomBases[templateId]) {
    parsed = cloudCustomBases[templateId];
  }

  if (parsed) {
    return {
      name: (defaultTpl ? defaultTpl.name : templateId),
      isCustomBase: true,
      emailTitle: parsed.emailTitle || (defaultTpl ? defaultTpl.emailTitle : ''),
      layout: parsed.layout || null,
      blocks: parsed.blocks || []
    };
  }

  return defaultTpl;
}

// Sincronizar controles globales de ancho y margen con el estado y el canvas de diseño
function applyCanvasLayoutStyles() {
  const widthCss = state.layout.emailWidth || DEFAULT_LAYOUT_OPTIONS.emailWidth;
  if (designCanvasWrapper && designCanvasTable) {
    if (widthCss === '100%') {
      designCanvasWrapper.style.width = '100%';
      designCanvasWrapper.style.maxWidth = '920px';
      designCanvasTable.style.width = '100%';
      designCanvasTable.setAttribute('width', '100%');
    } else {
      const px = parseInt(widthCss, 10) || 650;
      designCanvasWrapper.style.width = `${px + 20}px`;
      designCanvasWrapper.style.maxWidth = '100%';
      designCanvasTable.style.width = `${px}px`;
      designCanvasTable.setAttribute('width', String(px));
    }
  }
}

function syncLayoutControlsToUI() {
  if (layoutEmailWidth) {
    const w = state.layout.emailWidth || DEFAULT_LAYOUT_OPTIONS.emailWidth;
    if ([...layoutEmailWidth.options].some(o => o.value === w)) {
      layoutEmailWidth.value = w;
    } else {
      layoutEmailWidth.value = DEFAULT_LAYOUT_OPTIONS.emailWidth;
    }
  }
  if (layoutOuterPaddingY) {
    layoutOuterPaddingY.value = state.layout.outerPaddingY ?? DEFAULT_LAYOUT_OPTIONS.outerPaddingY;
  }
  if (layoutOuterPaddingX) {
    layoutOuterPaddingX.value = state.layout.outerPaddingX ?? DEFAULT_LAYOUT_OPTIONS.outerPaddingX;
  }
  applyCanvasLayoutStyles();
}

// Mostrar u ocultar el botón de restablecer base
function updateResetBaseButtonVisibility() {
  if (!btnResetBase) return;
  const hasCustomBase = !!localStorage.getItem(`custom_base_${state.currentTemplateId}`);
  if (hasCustomBase) {
    btnResetBase.classList.remove('hidden');
  } else {
    btnResetBase.classList.add('hidden');
  }
}

// 1. Cargar el selector de plantillas base en el panel izquierdo
function setupBaseTemplatesSelector() {
  templateBaseSelector.innerHTML = '';
  Object.keys(DEFAULT_TEMPLATES).forEach(key => {
    const option = document.createElement('option');
    option.value = key;
    const hasCustomBase = !!localStorage.getItem(`custom_base_${key}`);
    const baseName = DEFAULT_TEMPLATES[key].name;
    option.textContent = hasCustomBase ? `${baseName} ⭐ (Base Personalizada)` : baseName;
    templateBaseSelector.appendChild(option);
  });

  templateBaseSelector.value = state.currentTemplateId;
  updateResetBaseButtonVisibility();

  if (!templateBaseSelector.dataset.hasListener) {
    templateBaseSelector.dataset.hasListener = "true";
    templateBaseSelector.addEventListener('change', (e) => {
      if (confirm('¿Estás seguro de cambiar de plantilla base? Perderás los cambios no guardados en el canvas.')) {
        state.currentTemplateId = e.target.value;
        loadTemplate(state.currentTemplateId);
      } else {
        templateBaseSelector.value = state.currentTemplateId;
      }
    });
  }
}

// 2. Cargar botones en el panel de añadir bloques del panel izquierdo
function setupAddBlockPanel() {
  addBlocksContainer.innerHTML = '';
  Object.keys(BLOCK_TEMPLATES).forEach(type => {
    const button = document.createElement('button');
    button.className = "w-full text-left bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs px-4 py-3 rounded-lg border border-editorBorder hover:border-slate-500 flex items-center justify-between transition-all group active:scale-[0.98]";
    button.innerHTML = `
      <span class="font-medium">${BLOCK_TEMPLATES[type].name}</span>
      <span class="text-[10px] text-slate-500 font-bold group-hover:text-unsamPink">+ Añadir</span>
    `;
    button.addEventListener('click', () => {
      addBlockToCanvas(type);
    });
    addBlocksContainer.appendChild(button);
  });
}

// 3. Inicializar SortableJS para drag & drop vertical en el Canvas
function setupSortable() {
  Sortable.create(sortableBlocksContainer, {
    animation: 200,
    handle: '.drag-handle',
    ghostClass: 'sortable-ghost',
    chosenClass: 'sortable-chosen',
    dragClass: 'sortable-drag',
    onEnd: (evt) => {
      // Reordenar el arreglo en memoria segun el nuevo orden del DOM
      const domChildren = Array.from(sortableBlocksContainer.children);
      const newBlocksOrder = domChildren.map(child => {
        const id = child.dataset.id;
        return state.blocks.find(b => b.id === id);
      }).filter(Boolean);
      
      state.blocks = newBlocksOrder;
      
      // Si estamos en vista previa, regenerar el iframe
      if (state.viewMode === 'preview') {
        updatePreview();
      }
      
      showToast('Bloques reordenados', 'info');
    }
  });
}

// 4. Configurar escuchadores de eventos para los botones de acción globales y tabs
function setupEventListeners() {
  // Pestañas (Design vs Preview)
  tabDesign.addEventListener('click', () => {
    switchViewMode('design');
  });

  tabPreview.addEventListener('click', () => {
    switchViewMode('preview');
  });

  // Acciones globales
  btnCopyHtml.addEventListener('click', copyCompiledHTML);
  btnDownloadHtml.addEventListener('click', downloadCompiledHTML);
  btnSaveKV.addEventListener('click', saveToCloudflareKV);
  loadBtn.addEventListener('click', loadFromCloudflareKV);

  if (btnSetCurrentAsBase) {
    btnSetCurrentAsBase.addEventListener('click', setCurrentDesignAsBase);
  }
  if (btnResetBase) {
    btnResetBase.addEventListener('click', resetCurrentBaseTemplate);
  }

  // Controles globales de ancho y márgenes exteriores
  if (layoutEmailWidth) {
    layoutEmailWidth.addEventListener('change', (e) => {
      state.layout.emailWidth = e.target.value;
      applyCanvasLayoutStyles();
      if (state.viewMode === 'preview') updatePreview();
    });
  }
  if (layoutOuterPaddingY) {
    layoutOuterPaddingY.addEventListener('input', (e) => {
      const val = Math.max(0, parseInt(e.target.value, 10) || 0);
      state.layout.outerPaddingY = val;
      if (state.viewMode === 'preview') updatePreview();
    });
  }
  if (layoutOuterPaddingX) {
    layoutOuterPaddingX.addEventListener('input', (e) => {
      const val = Math.max(0, parseInt(e.target.value, 10) || 0);
      state.layout.outerPaddingX = val;
      if (state.viewMode === 'preview') updatePreview();
    });
  }
}

// Fijar el diseño actual del canvas como plantilla base
async function setCurrentDesignAsBase() {
  const templateId = state.currentTemplateId;
  const templateName = DEFAULT_TEMPLATES[templateId]?.name || templateId;

  if (confirm(`¿Deseas fijar el diseño actual del canvas como la nueva Plantilla Base para "${templateName}"?`)) {
    const payload = {
      templateId: templateId,
      emailTitle: state.emailTitle,
      layout: { ...state.layout },
      blocks: JSON.parse(JSON.stringify(state.blocks)),
      updatedAt: new Date().toISOString()
    };

    await persistCustomBase(templateId, payload);
    setupBaseTemplatesSelector();
    templateBaseSelector.value = templateId;
    updateResetBaseButtonVisibility();
    showToast(`⭐ "${templateName}" fijada como Plantilla Base (local + nube)`, 'success');
  }
}

// Restablecer la plantilla base original por defecto
async function resetCurrentBaseTemplate() {
  const templateId = state.currentTemplateId;
  const templateName = DEFAULT_TEMPLATES[templateId]?.name || templateId;

  if (confirm(`¿Estás seguro de restablecer la plantilla base original por defecto para "${templateName}"?`)) {
    await removeCustomBase(templateId);
    setupBaseTemplatesSelector();
    templateBaseSelector.value = templateId;
    loadTemplate(templateId);
    showToast(`Plantilla base de "${templateName}" restablecida a la de fábrica`, 'info');
  }
}

// 5. Cargar plantilla base seleccionada en el estado
function loadTemplate(templateId) {
  const baseTpl = getEffectiveBaseTemplate(templateId);
  if (!baseTpl) return;

  state.emailTitle = baseTpl.emailTitle;
  state.layout = baseTpl.layout
    ? { ...DEFAULT_LAYOUT_OPTIONS, ...baseTpl.layout }
    : { ...DEFAULT_LAYOUT_OPTIONS };
  syncLayoutControlsToUI();
  
  // Clonar en profundidad los bloques por defecto para evitar mutaciones directas
  state.blocks = baseTpl.blocks.map(b => ({
    id: generateId(),
    type: b.type,
    data: JSON.parse(JSON.stringify(b.data))
  }));

  state.selectedBlockId = null;
  renderCanvas();
  renderEditor();
  updateResetBaseButtonVisibility();
  
  if (state.viewMode === 'preview') {
    updatePreview();
  }
}

// 6. Añadir un nuevo bloque de forma dinámica al final del canvas
function addBlockToCanvas(type) {
  const defaultData = JSON.parse(JSON.stringify(BLOCK_DEFAULTS[type] || {}));
  
  const newBlock = {
    id: generateId(),
    type: type,
    data: defaultData
  };

  state.blocks.push(newBlock);
  renderCanvas();
  
  // Seleccionar y hacer scroll al nuevo bloque
  selectBlock(newBlock.id);
  
  const blockElement = sortableBlocksContainer.querySelector(`[data-id="${newBlock.id}"]`);
  if (blockElement) {
    blockElement.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  showToast(`Bloque "${BLOCK_TEMPLATES[type].name}" añadido`, 'success');
}

// 7. Renderizar la lista de bloques en el Canvas de Diseño
function renderCanvas() {
  sortableBlocksContainer.innerHTML = '';

  if (state.blocks.length === 0) {
    sortableBlocksContainer.innerHTML = `
      <div class="p-12 text-center text-slate-400 select-none block w-full bg-white">
        <p class="font-medium text-slate-500">El canvas está vacío</p>
        <p class="text-[11px] text-slate-400 mt-1">Hacé clic en los bloques de la izquierda para comenzar a construir el correo.</p>
      </div>
    `;
    return;
  }

  state.blocks.forEach(block => {
    const tplConfig = BLOCK_TEMPLATES[block.type];
    if (!tplConfig) return;

    // Crear wrapper del bloque
    const blockWrapper = document.createElement('tr');
    blockWrapper.className = `canvas-block block w-full ${state.selectedBlockId === block.id ? 'is-selected' : ''}`;
    blockWrapper.dataset.id = block.id;

    // Renderizar el contenido HTML del bloque con sus datos actuales
    let blockContentHtml = '';
    try {
      blockContentHtml = tplConfig.render(block.data);
    } catch (e) {
      blockContentHtml = `<tr><td style="color:red; padding:20px;">Error al renderizar bloque: ${e.message}</td></tr>`;
    }

    // Agregar badges y botones de edición rápidos
    blockWrapper.innerHTML = `
      <td class="block w-full relative">
        <!-- Badge de Tipo de Bloque -->
        <div class="block-badge-type">
          ${tplConfig.name}
        </div>

        <!-- Botones de Acción Flotantes -->
        <div class="block-actions-overlay">
          <!-- Botón de Mover -->
          <button class="block-action-btn drag-handle" title="Reordenar Bloque">
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M4 8h16M4 16h16"></path>
            </svg>
          </button>
          <!-- Botón de Duplicar -->
          <button class="block-action-btn btn-duplicate" title="Duplicar Bloque">
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2M8 7H6a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2v-2"></path>
            </svg>
          </button>
          <!-- Botón de Eliminar -->
          <button class="block-action-btn btn-delete" title="Eliminar Bloque">
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
            </svg>
          </button>
        </div>

        <!-- HTML Real del Email en Tablas -->
        <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse: collapse; width: 100%;">
          <tbody>
            ${blockContentHtml}
          </tbody>
        </table>
      </td>
    `;

    // Asignar eventos interactivos en el bloque
    blockWrapper.addEventListener('click', (e) => {
      // Si el click fue en un botón de acción, no seleccionar el bloque
      if (e.target.closest('.block-actions-overlay')) return;
      selectBlock(block.id);
    });

    // Evento Duplicar
    blockWrapper.querySelector('.btn-duplicate').addEventListener('click', (e) => {
      e.stopPropagation();
      duplicateBlock(block.id);
    });

    // Evento Eliminar
    blockWrapper.querySelector('.btn-delete').addEventListener('click', (e) => {
      e.stopPropagation();
      deleteBlock(block.id);
    });

    sortableBlocksContainer.appendChild(blockWrapper);
  });
}

// 8. Seleccionar un bloque específico y cargar sus campos en el editor derecho
function selectBlock(blockId) {
  state.selectedBlockId = blockId;
  
  // Actualizar clases de seleccion visual en los bloques del DOM
  const blockElements = sortableBlocksContainer.querySelectorAll('.canvas-block');
  blockElements.forEach(el => {
    if (el.dataset.id === blockId) {
      el.classList.add('is-selected');
    } else {
      el.classList.remove('is-selected');
    }
  });

  renderEditor();
}

// 9. Duplicar un bloque
function duplicateBlock(blockId) {
  const blockIndex = state.blocks.findIndex(b => b.id === blockId);
  if (blockIndex === -1) return;

  const originalBlock = state.blocks[blockIndex];
  const duplicatedBlock = {
    id: generateId(),
    type: originalBlock.type,
    data: JSON.parse(JSON.stringify(originalBlock.data))
  };

  state.blocks.splice(blockIndex + 1, 0, duplicatedBlock);
  renderCanvas();
  selectBlock(duplicatedBlock.id);
  
  if (state.viewMode === 'preview') {
    updatePreview();
  }

  showToast('Bloque duplicado', 'success');
}

// 10. Eliminar un bloque
function deleteBlock(blockId) {
  const blockIndex = state.blocks.findIndex(b => b.id === blockId);
  if (blockIndex === -1) return;

  const type = state.blocks[blockIndex].type;
  state.blocks.splice(blockIndex, 1);

  if (state.selectedBlockId === blockId) {
    state.selectedBlockId = null;
  }

  renderCanvas();
  renderEditor();
  
  if (state.viewMode === 'preview') {
    updatePreview();
  }

  showToast(`Bloque "${BLOCK_TEMPLATES[type].name}" eliminado`, 'info');
}

// Etiquetas amigables para los tipos de alerta
const ALERT_TYPE_LABELS = {
  success: 'ÉXITO (VERDE)',
  danger: 'ALERTA / CERRADA (ROJO)',
  warning: 'IMPORTANTE (AMARILLO)',
  info: 'INFORMATIVO (AZUL)',
  custom: 'PERSONALIZADO (PALETA EEyN)'
};

// Etiquetas amigables para los estilos de Caja Vacía / Libre
const BOX_STYLE_LABELS = {
  soft: 'FONDO SUAVE CON BORDE',
  white: 'FONDO BLANCO CON BORDE',
  transparent: 'SIN FONDO NI BORDE (LIBRE)',
  custom: 'COLOR PERSONALIZADO (PALETA EEyN)'
};

// Verifica si una cadena está completamente envuelta en un único <div style="text-align: ...">...</div>
function getSingleAlignWrapper(str) {
  const trimmed = (str || '').trim();
  const openMatch = trimmed.match(/^<div\s+style="text-align:\s*(left|center|right|justify);?">/i);
  if (!openMatch || !/<\/div>$/i.test(trimmed)) return null;

  const tagRegex = /<\/?div\b[^>]*>/gi;
  let depth = 0;
  let match;
  while ((match = tagRegex.exec(trimmed)) !== null) {
    if (match[0].toLowerCase().startsWith('</div')) {
      depth--;
    } else {
      depth++;
    }
    if (depth === 0 && match.index + match[0].length < trimmed.length) {
      return null;
    }
  }
  if (depth !== 0) return null;

  return {
    align: openMatch[1].toLowerCase(),
    inner: trimmed.slice(openMatch[0].length, trimmed.length - '</div>'.length)
  };
}

// Actualiza el resaltado visual de los botones de alineación en la barra de formato
function updateAlignmentButtonsState(wrapper, value) {
  const wrapped = getSingleAlignWrapper(value);
  const activeAlign = wrapped ? wrapped.align : null;
  const alignButtons = wrapper.querySelectorAll('[data-format-btn^="align-"]');
  alignButtons.forEach(btn => {
    const btnAlign = btn.dataset.formatBtn.replace('align-', '');
    if (activeAlign && btnAlign === activeAlign) {
      btn.classList.add('bg-unsamPurple', 'text-white', 'border-unsamPink');
      btn.classList.remove('bg-slate-800', 'text-slate-300', 'border-slate-700');
    } else {
      btn.classList.remove('bg-unsamPurple', 'text-white', 'border-unsamPink');
      btn.classList.add('bg-slate-800', 'text-slate-300', 'border-slate-700');
    }
  });
}

// Helper para aplicar formato a la selección de texto en un input o textarea
function applyFormatting(inputEl, formatType) {
  const start = inputEl.selectionStart;
  const end = inputEl.selectionEnd;
  const text = inputEl.value;
  const selectedText = text.substring(start, end);

  const alignMap = {
    'align-left': 'left',
    'align-center': 'center',
    'align-right': 'right',
    'align-justify': 'justify'
  };

  if (alignMap[formatType]) {
    const align = alignMap[formatType];
    if (start === end) {
      // Sin texto seleccionado: aplicar o cambiar la alineación de todo el campo
      if (!text.trim()) {
        const placeholder = 'texto';
        const openTag = `<div style="text-align: ${align};">`;
        inputEl.value = `${openTag}${placeholder}</div>`;
        inputEl.focus();
        inputEl.setSelectionRange(openTag.length, openTag.length + placeholder.length);
      } else {
        const wrapped = getSingleAlignWrapper(text);
        const innerContent = wrapped ? wrapped.inner : text;
        const newVal = `<div style="text-align: ${align};">${innerContent}</div>`;
        inputEl.value = newVal;
        inputEl.focus();
        inputEl.setSelectionRange(0, newVal.length);
      }
    } else {
      // Con texto seleccionado: aplicar o cambiar la alineación solo a la selección
      const wrapped = getSingleAlignWrapper(selectedText);
      const innerContent = wrapped ? wrapped.inner : selectedText;
      const replacement = `<div style="text-align: ${align};">${innerContent}</div>`;
      inputEl.value = text.substring(0, start) + replacement + text.substring(end);
      inputEl.focus();
      inputEl.setSelectionRange(start, start + replacement.length);
    }

    const event = new Event('input', { bubbles: true });
    inputEl.dispatchEvent(event);
    return;
  }
  
  let prefix = '';
  let suffix = '';
  let replacement = '';
  
  if (formatType === 'strong') {
    prefix = '<strong>';
    suffix = '</strong>';
    replacement = prefix + (selectedText || 'texto en negrita') + suffix;
  } else if (formatType === 'br') {
    replacement = '<br>';
  } else if (formatType === 'nameTag') {
    replacement = '{{nombre}}';
  } else if (formatType === 'italic') {
    prefix = '<em>';
    suffix = '</em>';
    replacement = prefix + (selectedText || 'texto en cursiva') + suffix;
  } else if (formatType === 'link') {
    const url = prompt("Ingrese la URL del enlace (ej: https://unsam.edu.ar):", "https://");
    if (url === null) return; // Cancelado
    const cleanUrl = url.trim() || 'https://';
    prefix = `<a href="${cleanUrl}" target="_blank" rel="noopener noreferrer" style="color: #254194; font-weight: bold; text-decoration: underline;">`;
    suffix = '</a>';
    replacement = prefix + (selectedText || 'enlace') + suffix;
  } else if (formatType === 'list') {
    prefix = '\n<ul>\n  <li>';
    suffix = '</li>\n</ul>\n';
    if (selectedText) {
      const lines = selectedText.replace(/\r/g, '').split('\n').map(line => line.trim()).filter(line => line.length > 0);
      if (lines.length > 1) {
        replacement = '\n<ul>\n' + lines.map(line => `  <li>${line}</li>`).join('\n') + '\n</ul>\n';
      } else if (lines.length === 1) {
        replacement = prefix + lines[0] + suffix;
      } else {
        replacement = prefix + 'elemento' + suffix;
      }
    } else {
      replacement = prefix + 'elemento' + suffix;
    }
  }
  
  inputEl.value = text.substring(0, start) + replacement + text.substring(end);
  
  // Devolver el foco y seleccionar el texto insertado
  inputEl.focus();
  inputEl.setSelectionRange(start, start + replacement.length);
  
  // Disparar evento de input para actualizar el estado reactivo y previsualización
  const event = new Event('input', { bubbles: true });
  inputEl.dispatchEvent(event);
}

// 11. Renderizar el editor del panel derecho según el bloque seleccionado
function renderEditor() {
  if (!state.selectedBlockId) {
    emptyEditorState.classList.remove('hidden');
    dynamicBlockForm.classList.add('hidden');
    selectedBlockBadge.classList.add('hidden');
    return;
  }

  const block = state.blocks.find(b => b.id === state.selectedBlockId);
  if (!block) return;

  const tplConfig = BLOCK_TEMPLATES[block.type];
  if (!tplConfig) return;

  emptyEditorState.classList.add('hidden');
  dynamicBlockForm.classList.remove('hidden');
  selectedBlockBadge.textContent = tplConfig.name;
  selectedBlockBadge.classList.remove('hidden');

  dynamicBlockForm.innerHTML = '';

  // Helper para renderizar la paleta de colores institucional
  function renderColorPalette(key, currentValue) {
    const normalizedCurrent = (currentValue || '').toLowerCase();
    
    let gridHtml = '<div class="grid grid-cols-4 gap-1.5 mb-2 mt-1">';
    INSTITUTIONAL_COLORS.forEach(color => {
      const isSelected = normalizedCurrent === color.toLowerCase();
      gridHtml += `
        <button type="button" 
                data-color-btn="${color}" 
                data-key="${key}" 
                style="background-color: ${color};" 
                class="w-full aspect-square rounded border ${isSelected ? 'border-unsamPink scale-105 shadow shadow-unsamPink/50 ring-2 ring-unsamPink' : 'border-editorBorder hover:border-slate-400'} transition-all active:scale-95"
                title="${color}">
        </button>
      `;
    });
    gridHtml += '</div>';

    gridHtml += `
      <div class="flex items-center space-x-2">
        <input type="text" data-key="${key}" value="${escapeHtml(currentValue)}" placeholder="#ffffff" class="w-full bg-editorDark border border-editorBorder hover:border-slate-500 focus:border-unsamPink text-slate-200 text-[11px] rounded px-2.5 py-1 outline-none transition-colors">
        <input type="color" data-color-picker="${key}" value="${normalizedCurrent.startsWith('#') && normalizedCurrent.length === 7 ? normalizedCurrent : '#ffffff'}" class="w-8 h-7 rounded border border-editorBorder bg-transparent cursor-pointer p-0">
      </div>
    `;
    
    return gridHtml;
  }

  // 11.A Renderizar los inputs comunes definidos en el schema
  Object.keys(tplConfig.schema).forEach(key => {
    const field = tplConfig.schema[key];
    const value = (block.type === 'alert' && key === 'alertType' && block.data.alertColor)
      ? 'custom'
      : (block.type === 'customBox' && key === 'boxStyle' && block.data.boxColor)
        ? 'custom'
        : (block.data[key] || '');
    const wrapper = document.createElement('div');
    wrapper.className = "space-y-1.5";

    let inputHtml = '';
    if (field.type === 'text') {
      inputHtml = `<input type="text" data-key="${key}" value="${escapeHtml(value)}" class="w-full bg-editorDarkLighter border border-editorBorder hover:border-slate-500 focus:border-unsamPink text-slate-200 text-xs rounded-lg px-3 py-2 outline-none transition-colors">`;
    } else if (field.type === 'textarea') {
      inputHtml = `<textarea data-key="${key}" rows="4" class="w-full bg-editorDarkLighter border border-editorBorder hover:border-slate-500 focus:border-unsamPink text-slate-200 text-xs rounded-lg px-3 py-2 outline-none transition-colors resize-y">${escapeHtml(value)}</textarea>`;
    } else if (field.type === 'select') {
      const optionsHtml = field.options.map(opt => {
        let optLabel = opt.toUpperCase();
        if (block.type === 'alert' && key === 'alertType' && ALERT_TYPE_LABELS[opt]) {
          optLabel = ALERT_TYPE_LABELS[opt];
        } else if (block.type === 'customBox' && key === 'boxStyle' && BOX_STYLE_LABELS[opt]) {
          optLabel = BOX_STYLE_LABELS[opt];
        }
        return `<option value="${opt}" ${value === opt ? 'selected' : ''}>${optLabel}</option>`;
      }).join('');
      inputHtml = `<select data-key="${key}" class="w-full bg-editorDarkLighter border border-editorBorder text-slate-200 text-xs rounded-lg px-3 py-2 outline-none cursor-pointer">${optionsHtml}</select>`;
    } else if (field.type === 'color') {
      inputHtml = renderColorPalette(key, value);
    }

    const supportsFormatting = (field.type === 'textarea' || (field.type === 'text' && !key.toLowerCase().endsWith('url') && !key.toLowerCase().endsWith('alt') && !key.toLowerCase().endsWith('color') && key !== 'height'));
    
    let labelHtml = '';
    if (supportsFormatting) {
      labelHtml = `
        <div class="space-y-1">
          <label class="block text-[11px] font-semibold text-slate-400">${field.label}</label>
          <div class="flex flex-wrap items-center gap-1">
            <button type="button" data-format-btn="strong" data-target-key="${key}" class="px-1.5 py-0.5 text-[9px] font-bold bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-700 hover:text-white transition-colors cursor-pointer" title="Negrita">B</button>
            <button type="button" data-format-btn="br" data-target-key="${key}" class="px-1.5 py-0.5 text-[9px] bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-700 hover:text-white transition-colors cursor-pointer font-semibold" title="Salto de línea (br)">Salto</button>
            <button type="button" data-format-btn="italic" data-target-key="${key}" class="px-1.5 py-0.5 text-[9px] italic bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-700 hover:text-white transition-colors cursor-pointer" title="Cursiva">I</button>
            <button type="button" data-format-btn="link" data-target-key="${key}" class="px-1.5 py-0.5 text-[9px] bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-700 hover:text-white transition-colors cursor-pointer" title="Enlace (Nueva ventana)">🔗</button>
            <button type="button" data-format-btn="list" data-target-key="${key}" class="px-1.5 py-0.5 text-[9px] bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-700 hover:text-white transition-colors cursor-pointer" title="Lista">• Lista</button>
            <button type="button" data-format-btn="nameTag" data-target-key="${key}" class="px-1.5 py-0.5 text-[9px] bg-unsamPurple/40 hover:bg-unsamPurple text-pink-200 rounded border border-unsamPink/40 hover:text-white transition-colors cursor-pointer font-semibold" title="Insertar etiqueta de nombre del destinatario ({{nombre}})">+ Nombre</button>
            <span class="w-px h-3.5 bg-slate-700 mx-0.5"></span>
            <button type="button" data-format-btn="align-left" data-target-key="${key}" class="p-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-700 hover:text-white transition-colors cursor-pointer" title="Alinear a la izquierda">
              <svg class="w-3 h-3" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><rect x="1" y="2" width="14" height="1.8" rx="0.5"/><rect x="1" y="5.5" width="9" height="1.8" rx="0.5"/><rect x="1" y="9" width="12" height="1.8" rx="0.5"/><rect x="1" y="12.5" width="7" height="1.8" rx="0.5"/></svg>
            </button>
            <button type="button" data-format-btn="align-center" data-target-key="${key}" class="p-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-700 hover:text-white transition-colors cursor-pointer" title="Centrar">
              <svg class="w-3 h-3" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><rect x="1" y="2" width="14" height="1.8" rx="0.5"/><rect x="3.5" y="5.5" width="9" height="1.8" rx="0.5"/><rect x="2" y="9" width="12" height="1.8" rx="0.5"/><rect x="4.5" y="12.5" width="7" height="1.8" rx="0.5"/></svg>
            </button>
            <button type="button" data-format-btn="align-right" data-target-key="${key}" class="p-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-700 hover:text-white transition-colors cursor-pointer" title="Alinear a la derecha">
              <svg class="w-3 h-3" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><rect x="1" y="2" width="14" height="1.8" rx="0.5"/><rect x="6" y="5.5" width="9" height="1.8" rx="0.5"/><rect x="3" y="9" width="12" height="1.8" rx="0.5"/><rect x="8" y="12.5" width="7" height="1.8" rx="0.5"/></svg>
            </button>
            <button type="button" data-format-btn="align-justify" data-target-key="${key}" class="p-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-700 hover:text-white transition-colors cursor-pointer" title="Justificar">
              <svg class="w-3 h-3" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><rect x="1" y="2" width="14" height="1.8" rx="0.5"/><rect x="1" y="5.5" width="14" height="1.8" rx="0.5"/><rect x="1" y="9" width="14" height="1.8" rx="0.5"/><rect x="1" y="12.5" width="14" height="1.8" rx="0.5"/></svg>
            </button>
          </div>
        </div>
      `;
    } else {
      labelHtml = `<label class="block text-[11px] font-semibold text-slate-400">${field.label}</label>`;
    }

    wrapper.innerHTML = `
      ${labelHtml}
      ${inputHtml}
    `;

    // Vincular eventos de actualización
    if (field.type === 'color') {
      // Registrar evento para los botones de la paleta
      const buttons = wrapper.querySelectorAll('[data-color-btn]');
      buttons.forEach(btn => {
        btn.addEventListener('click', (e) => {
          const selectedColor = e.currentTarget.dataset.colorBtn;
          block.data[key] = selectedColor;
          if (block.type === 'alert' && key === 'alertColor') {
            block.data.alertType = 'custom';
          }
          if (block.type === 'customBox' && key === 'boxColor') {
            block.data.boxStyle = 'custom';
          }
          debounceRender();
          renderEditor(); // Volver a pintar para reflejar selección
        });
      });

      // Registrar evento para el input de texto manual
      const textInput = wrapper.querySelector(`input[data-key="${key}"]`);
      textInput.addEventListener('input', (e) => {
        block.data[key] = e.target.value;
        const picker = wrapper.querySelector(`[data-color-picker="${key}"]`);
        if (e.target.value.startsWith('#') && e.target.value.length === 7) {
          picker.value = e.target.value;
          if (block.type === 'alert' && key === 'alertColor') {
            block.data.alertType = 'custom';
            const alertSelect = dynamicBlockForm.querySelector('select[data-key="alertType"]');
            if (alertSelect) alertSelect.value = 'custom';
          }
          if (block.type === 'customBox' && key === 'boxColor') {
            block.data.boxStyle = 'custom';
            const boxSelect = dynamicBlockForm.querySelector('select[data-key="boxStyle"]');
            if (boxSelect) boxSelect.value = 'custom';
          }
        }
        debounceRender();
      });

      // Registrar evento para el picker nativo
      const colorPicker = wrapper.querySelector(`[data-color-picker="${key}"]`);
      colorPicker.addEventListener('input', (e) => {
        block.data[key] = e.target.value;
        textInput.value = e.target.value;
        if (block.type === 'alert' && key === 'alertColor') {
          block.data.alertType = 'custom';
          const alertSelect = dynamicBlockForm.querySelector('select[data-key="alertType"]');
          if (alertSelect) alertSelect.value = 'custom';
        }
        if (block.type === 'customBox' && key === 'boxColor') {
          block.data.boxStyle = 'custom';
          const boxSelect = dynamicBlockForm.querySelector('select[data-key="boxStyle"]');
          if (boxSelect) boxSelect.value = 'custom';
        }
        debounceRender();
      });
    } else {
      // Vincular evento de actualización estándar para otros tipos
      const inputElement = wrapper.querySelector('input, textarea, select');
      inputElement.addEventListener('input', (e) => {
        block.data[key] = e.target.value;
        
        // Si es la cabecera o cambia el title, sincronizar el title
        if (block.type === 'header' && key === 'headerImageAlt') {
          state.emailTitle = e.target.value;
        }

        // Sincronizar tipo de alerta con paleta de colores EEyN
        if (block.type === 'alert' && key === 'alertType') {
          if (e.target.value === 'custom') {
            if (!block.data.alertColor) {
              block.data.alertColor = '#6a3189';
            }
          } else {
            block.data.alertColor = '';
          }
          debounceRender();
          renderEditor();
          return;
        }

        // Sincronizar estilo de caja vacía con paleta de colores EEyN
        if (block.type === 'customBox' && key === 'boxStyle') {
          if (e.target.value === 'custom') {
            if (!block.data.boxColor) {
              block.data.boxColor = '#dfcce3';
            }
          } else {
            block.data.boxColor = '';
          }
          debounceRender();
          renderEditor();
          return;
        }

        if (supportsFormatting) {
          updateAlignmentButtonsState(wrapper, e.target.value);
        }
        
        debounceRender();
      });
    }

    if (supportsFormatting) {
      updateAlignmentButtonsState(wrapper, value);
      const formatButtons = wrapper.querySelectorAll('[data-format-btn]');
      formatButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          const targetKey = e.currentTarget.dataset.targetKey;
          const formatType = e.currentTarget.dataset.formatBtn;
          const inputEl = wrapper.querySelector(`[data-key="${targetKey}"]`);
          if (inputEl) {
            applyFormatting(inputEl, formatType);
          }
        });
      });
    }

    dynamicBlockForm.appendChild(wrapper);
  });

  // 11.B Formulario especial para el Plan de Estudios (Tabla interactiva con columnas y filas dinámicas)
  if (block.type === 'curriculum') {
    if (!Array.isArray(block.data.columns) || block.data.columns.length === 0) {
      block.data.columns = DEFAULT_CURRICULUM_COLUMNS.map(c => ({ ...c }));
    }
    if (!Array.isArray(block.data.areas)) {
      block.data.areas = [];
    }

    const cols = block.data.columns;

    // --- SECCIÓN DE COLUMNAS ---
    const columnsWrapper = document.createElement('div');
    columnsWrapper.className = "mt-5 border-t border-editorBorder pt-4 space-y-2.5";

    const colsListHtml = cols.map((col, colIdx) => `
      <div class="flex items-center space-x-1.5" data-col-idx="${colIdx}">
        <input type="text" value="${escapeHtml(col.label)}" data-col-label="${colIdx}" placeholder="Título de columna" class="flex-1 bg-editorDark border border-editorBorder hover:border-slate-500 focus:border-unsamPink text-slate-200 text-[11px] rounded px-2 py-1.5 outline-none min-w-0">
        <button type="button" data-delete-col="${colIdx}" ${cols.length <= 1 ? 'disabled' : ''} class="px-2 py-1.5 rounded border text-[10px] font-bold transition-colors shrink-0 ${cols.length <= 1 ? 'bg-slate-900/40 border-slate-800 text-slate-600 cursor-not-allowed' : 'bg-slate-800/60 hover:bg-red-950 border-editorBorder hover:border-red-500/50 text-slate-400 hover:text-red-400 cursor-pointer'}" title="${cols.length <= 1 ? 'Debe quedar al menos 1 columna' : 'Eliminar columna'}">✕</button>
      </div>
    `).join('');

    columnsWrapper.innerHTML = `
      <div class="flex items-center justify-between">
        <h3 class="text-xs font-bold text-slate-300 uppercase tracking-wider">Columnas de la tabla</h3>
        <button type="button" id="btnAddCurriculumCol" class="px-2 py-1 bg-unsamPurple/40 hover:bg-unsamPurple border border-unsamPink/40 text-slate-100 text-[10px] font-semibold rounded transition-colors cursor-pointer">+ Columna</button>
      </div>
      <div class="space-y-1.5">
        ${colsListHtml}
      </div>
    `;

    // Evento agregar columna
    columnsWrapper.querySelector('#btnAddCurriculumCol').addEventListener('click', () => {
      const newKey = 'col_' + Date.now().toString(36);
      block.data.columns.push({ key: newKey, label: 'Nueva columna', align: 'center' });
      block.data.areas.forEach(area => {
        (area.subjects || []).forEach(sub => {
          if (sub[newKey] === undefined) sub[newKey] = '';
        });
      });
      debounceRender();
      renderEditor();
      showToast('Columna agregada', 'success');
    });

    // Evento renombrar columna
    columnsWrapper.querySelectorAll('[data-col-label]').forEach(input => {
      input.addEventListener('input', (e) => {
        const idx = parseInt(e.target.dataset.colLabel);
        const newLabel = e.target.value;
        block.data.columns[idx].label = newLabel;
        const colKey = block.data.columns[idx].key;
        dynamicBlockForm.querySelectorAll(`[data-col-header="${colKey}"]`).forEach(span => {
          span.textContent = newLabel || 'Columna';
        });
        debounceRender();
      });
    });

    // Evento eliminar columna
    columnsWrapper.querySelectorAll('[data-delete-col]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        if (block.data.columns.length <= 1) return;
        const idx = parseInt(e.currentTarget.dataset.deleteCol);
        const col = block.data.columns[idx];
        if (!confirm(`¿Eliminar la columna "${col.label || col.key}" de toda la tabla?`)) return;

        block.data.columns.splice(idx, 1);
        block.data.areas.forEach(area => {
          (area.subjects || []).forEach(sub => {
            delete sub[col.key];
          });
        });
        debounceRender();
        renderEditor();
        showToast(`Columna "${col.label || col.key}" eliminada`, 'info');
      });
    });

    dynamicBlockForm.appendChild(columnsWrapper);

    // --- SECCIÓN DE ÁREAS Y ASIGNATURAS ---
    const tableEditorWrapper = document.createElement('div');
    tableEditorWrapper.className = "mt-5 border-t border-editorBorder pt-4 space-y-4";
    tableEditorWrapper.innerHTML = `
      <div class="flex items-center justify-between">
        <h3 class="text-xs font-bold text-slate-300 uppercase tracking-wider">Asignaturas por Áreas</h3>
        <button type="button" id="btnAddCurriculumArea" class="px-2 py-1 bg-slate-800 hover:bg-slate-700 border border-editorBorder hover:border-slate-500 text-slate-200 text-[10px] font-semibold rounded transition-colors cursor-pointer">+ Área</button>
      </div>
    `;

    tableEditorWrapper.querySelector('#btnAddCurriculumArea').addEventListener('click', () => {
      const emptySub = {};
      block.data.columns.forEach(c => { emptySub[c.key] = ''; });
      block.data.areas.push({
        name: `Nueva Área ${block.data.areas.length + 1}`,
        totalLabel: 'Subtotal:',
        totalHours: '',
        totalCredits: '',
        subjects: [emptySub]
      });
      debounceRender();
      renderEditor();
      showToast('Área agregada', 'success');
    });

    // Plantilla de grid dinámico para las columnas activas + botón borrar fila
    const gridTemplateCols = cols.map((_, idx) => idx === 0 ? 'minmax(95px, 2fr)' : 'minmax(55px, 1fr)').join(' ') + ' 22px';
    const minGridWidth = 95 + Math.max(0, cols.length - 1) * 61 + 28;
    const hasTotalCol = cols.some(c => c.key === 'total');
    const hasCreditsCol = cols.some(c => c.key === 'credits');
    const showTotalHoursInput = hasTotalCol || (!hasTotalCol && !hasCreditsCol);
    const showTotalCreditsInput = hasCreditsCol;
    const totalsColCount = 1 + (showTotalHoursInput ? 1 : 0) + (showTotalCreditsInput ? 1 : 0);

    // Por cada área de asignaturas, renderizar su panel de campos editables
    block.data.areas.forEach((area, areaIdx) => {
      const areaPanel = document.createElement('div');
      areaPanel.className = "bg-editorDarkLighter border border-editorBorder rounded-lg p-3 space-y-3";

      const headersHtml = cols.map((col, idx) => `
        <span data-col-header="${col.key}" class="${idx === 0 ? 'text-left' : 'text-center'} truncate" title="${escapeHtml(col.label)}">${escapeHtml(col.label || 'Col')}</span>
      `).join('') + '<span></span>';

      const subjectsInputsHtml = (area.subjects || []).map((sub, subIdx) => {
        const inputsHtml = cols.map((col, idx) => `
          <input type="text" value="${escapeHtml(sub[col.key] !== undefined ? sub[col.key] : '')}" placeholder="${escapeHtml(col.label)}" data-field="${col.key}" class="bg-editorDark border border-editorBorder text-slate-200 text-[10px] p-1.5 rounded outline-none w-full ${idx === 0 ? '' : 'text-center'}">
        `).join('');

        return `
          <div class="items-center" style="display: grid; grid-template-columns: ${gridTemplateCols}; gap: 6px; min-width: ${minGridWidth}px;" data-area="${areaIdx}" data-sub="${subIdx}">
            ${inputsHtml}
            <button type="button" data-delete-sub="${subIdx}" class="w-[22px] h-[24px] rounded bg-slate-800/60 hover:bg-red-950 border border-editorBorder hover:border-red-500/50 text-slate-500 hover:text-red-400 text-[10px] flex items-center justify-center transition-colors cursor-pointer" title="Eliminar fila">✕</button>
          </div>
        `;
      }).join('');

      areaPanel.innerHTML = `
        <div class="space-y-1.5">
          <div class="flex items-center justify-between">
            <label class="block text-[10px] font-bold text-unsamPink uppercase">Área ${areaIdx + 1}</label>
            ${block.data.areas.length > 1 ? `<button type="button" data-delete-area="${areaIdx}" class="text-[10px] text-slate-500 hover:text-red-400 transition-colors cursor-pointer" title="Eliminar área">Eliminar área</button>` : ''}
          </div>
          <input type="text" value="${escapeHtml(area.name)}" data-area-field="name" placeholder="Título del Área" class="w-full bg-editorDark border border-editorBorder hover:border-slate-500 focus:border-unsamPink text-slate-200 text-xs rounded-lg px-2.5 py-1.5 outline-none font-semibold">
        </div>

        <div class="overflow-x-auto pb-1 mt-2">
          <div class="space-y-1.5">
            <div class="text-[10px] font-bold text-slate-400 uppercase pb-1 border-b border-editorBorder/60" style="display: grid; grid-template-columns: ${gridTemplateCols}; gap: 6px; min-width: ${minGridWidth}px;">
              ${headersHtml}
            </div>
            <div class="space-y-1.5">
              ${subjectsInputsHtml}
            </div>
          </div>
        </div>

        <button type="button" data-add-sub="${areaIdx}" class="w-full py-1 bg-slate-800/70 hover:bg-slate-700 border border-dashed border-editorBorder hover:border-slate-500 text-slate-300 hover:text-white text-[10px] font-medium rounded transition-colors cursor-pointer">+ Agregar materia</button>

        <div class="gap-2 mt-2 pt-2 border-t border-editorBorder/50" style="display: grid; grid-template-columns: repeat(${totalsColCount}, minmax(0, 1fr));">
          <div>
            <label class="block text-[9px] text-slate-400 font-semibold">Etiqueta Total</label>
            <input type="text" value="${escapeHtml(area.totalLabel)}" data-area-field="totalLabel" class="w-full bg-editorDark border border-editorBorder text-slate-200 text-[10px] p-1 rounded outline-none">
          </div>
          ${showTotalHoursInput ? `
          <div>
            <label class="block text-[9px] text-slate-400 font-semibold">Total Horas</label>
            <input type="text" value="${escapeHtml(area.totalHours)}" data-area-field="totalHours" class="w-full bg-editorDark border border-editorBorder text-slate-200 text-[10px] p-1 rounded outline-none text-center">
          </div>` : ''}
          ${showTotalCreditsInput ? `
          <div>
            <label class="block text-[9px] text-slate-400 font-semibold">Total Créditos</label>
            <input type="text" value="${escapeHtml(area.totalCredits)}" data-area-field="totalCredits" class="w-full bg-editorDark border border-editorBorder text-slate-200 text-[10px] p-1 rounded outline-none text-center">
          </div>` : ''}
        </div>
      `;

      // 1. Cambios en campos principales del área
      areaPanel.querySelectorAll('[data-area-field]').forEach(input => {
        input.addEventListener('input', (e) => {
          const field = e.target.dataset.areaField;
          block.data.areas[areaIdx][field] = e.target.value;
          debounceRender();
        });
      });

      // 2. Cambios en las celdas de las asignaturas
      areaPanel.querySelectorAll('[data-field]').forEach(input => {
        input.addEventListener('input', (e) => {
          const rowEl = e.target.closest('[data-sub]');
          const subIdx = parseInt(rowEl.dataset.sub);
          const field = e.target.dataset.field;
          block.data.areas[areaIdx].subjects[subIdx][field] = e.target.value;
          debounceRender();
        });
      });

      // 3. Agregar materia al área
      areaPanel.querySelector('[data-add-sub]').addEventListener('click', () => {
        const emptySub = {};
        block.data.columns.forEach(c => { emptySub[c.key] = ''; });
        block.data.areas[areaIdx].subjects.push(emptySub);
        debounceRender();
        renderEditor();
      });

      // 4. Eliminar materia del área
      areaPanel.querySelectorAll('[data-delete-sub]').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const subIdx = parseInt(e.currentTarget.dataset.deleteSub);
          block.data.areas[areaIdx].subjects.splice(subIdx, 1);
          debounceRender();
          renderEditor();
        });
      });

      // 5. Eliminar área
      const deleteAreaBtn = areaPanel.querySelector('[data-delete-area]');
      if (deleteAreaBtn) {
        deleteAreaBtn.addEventListener('click', () => {
          if (!confirm(`¿Eliminar el área "${area.name || 'Área ' + (areaIdx + 1)}"?`)) return;
          block.data.areas.splice(areaIdx, 1);
          debounceRender();
          renderEditor();
          showToast('Área eliminada', 'info');
        });
      }

      tableEditorWrapper.appendChild(areaPanel);
    });

    dynamicBlockForm.appendChild(tableEditorWrapper);
  }

  // Helper reutilizable de barra de formato compacta (para viñetas y sub-cajas)
  const buildMiniToolbar = (targetId) => `
    <div class="flex flex-wrap items-center gap-1">
      <button type="button" data-format-btn="strong" data-sb-target="${targetId}" class="px-1.5 py-0.5 text-[9px] font-bold bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-700 hover:text-white transition-colors cursor-pointer" title="Negrita">B</button>
      <button type="button" data-format-btn="br" data-sb-target="${targetId}" class="px-1.5 py-0.5 text-[9px] bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-700 hover:text-white transition-colors cursor-pointer font-semibold" title="Salto de línea (br)">Salto</button>
      <button type="button" data-format-btn="italic" data-sb-target="${targetId}" class="px-1.5 py-0.5 text-[9px] italic bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-700 hover:text-white transition-colors cursor-pointer" title="Cursiva">I</button>
      <button type="button" data-format-btn="link" data-sb-target="${targetId}" class="px-1.5 py-0.5 text-[9px] bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-700 hover:text-white transition-colors cursor-pointer" title="Enlace">🔗</button>
      <button type="button" data-format-btn="list" data-sb-target="${targetId}" class="px-1.5 py-0.5 text-[9px] bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-700 hover:text-white transition-colors cursor-pointer" title="Lista">• Lista</button>
      <button type="button" data-format-btn="nameTag" data-sb-target="${targetId}" class="px-1.5 py-0.5 text-[9px] bg-unsamPurple/40 hover:bg-unsamPurple text-pink-200 rounded border border-unsamPink/40 hover:text-white transition-colors cursor-pointer font-semibold" title="Insertar etiqueta de nombre del destinatario ({{nombre}})">+ Nombre</button>
      <span class="w-px h-3.5 bg-slate-700 mx-0.5"></span>
      <button type="button" data-format-btn="align-left" data-sb-target="${targetId}" class="p-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-700 hover:text-white transition-colors cursor-pointer" title="Alinear a la izquierda">
        <svg class="w-3 h-3" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><rect x="1" y="2" width="14" height="1.8" rx="0.5"/><rect x="1" y="5.5" width="9" height="1.8" rx="0.5"/><rect x="1" y="9" width="12" height="1.8" rx="0.5"/><rect x="1" y="12.5" width="7" height="1.8" rx="0.5"/></svg>
      </button>
      <button type="button" data-format-btn="align-center" data-sb-target="${targetId}" class="p-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-700 hover:text-white transition-colors cursor-pointer" title="Centrar">
        <svg class="w-3 h-3" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><rect x="1" y="2" width="14" height="1.8" rx="0.5"/><rect x="3.5" y="5.5" width="9" height="1.8" rx="0.5"/><rect x="2" y="9" width="12" height="1.8" rx="0.5"/><rect x="4.5" y="12.5" width="7" height="1.8" rx="0.5"/></svg>
      </button>
      <button type="button" data-format-btn="align-right" data-sb-target="${targetId}" class="p-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-700 hover:text-white transition-colors cursor-pointer" title="Alinear a la derecha">
        <svg class="w-3 h-3" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><rect x="1" y="2" width="14" height="1.8" rx="0.5"/><rect x="6" y="5.5" width="9" height="1.8" rx="0.5"/><rect x="3" y="9" width="12" height="1.8" rx="0.5"/><rect x="8" y="12.5" width="7" height="1.8" rx="0.5"/></svg>
      </button>
      <button type="button" data-format-btn="align-justify" data-sb-target="${targetId}" class="p-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-700 hover:text-white transition-colors cursor-pointer" title="Justificar">
        <svg class="w-3 h-3" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><rect x="1" y="2" width="14" height="1.8" rx="0.5"/><rect x="1" y="5.5" width="14" height="1.8" rx="0.5"/><rect x="1" y="9" width="14" height="1.8" rx="0.5"/><rect x="1" y="12.5" width="14" height="1.8" rx="0.5"/></svg>
      </button>
    </div>
  `;

  // 11.B2 Gestor dinámico de viñetas (para Información General y Caja Vacía / Libre)
  if (block.type === 'generalInfo' || block.type === 'customBox') {
    const bulletKey = block.type === 'generalInfo' ? 'card3Bullets' : 'bullets';
    if (!Array.isArray(block.data[bulletKey])) {
      block.data[bulletKey] = block.type === 'generalInfo'
        ? getGeneralInfoBullets(block.data).map(b => String(b))
        : [];
    }

    const bulletsWrapper = document.createElement('div');
    bulletsWrapper.className = "mt-5 border-t border-editorBorder pt-4 space-y-2.5";
    bulletsWrapper.innerHTML = `
      <div class="flex items-center justify-between">
        <h3 class="text-xs font-bold text-slate-300 uppercase tracking-wider">${block.type === 'generalInfo' ? 'Viñetas (Horarios)' : 'Viñetas (opcional)'}</h3>
        <button type="button" id="btnAddBoxBullet" class="px-2 py-1 bg-slate-800 hover:bg-slate-700 border border-editorBorder hover:border-slate-500 text-slate-200 text-[10px] font-semibold rounded transition-colors cursor-pointer">+ Viñeta</button>
      </div>
    `;

    bulletsWrapper.querySelector('#btnAddBoxBullet').addEventListener('click', () => {
      block.data[bulletKey].push('');
      debounceRender();
      renderEditor();
    });

    if (block.data[bulletKey].length === 0) {
      const emptyMsg = document.createElement('p');
      emptyMsg.className = "text-[11px] text-slate-500 italic";
      emptyMsg.textContent = "Sin viñetas en esta caja. Usá «+ Viñeta» si deseás agregar una.";
      bulletsWrapper.appendChild(emptyMsg);
    }

    block.data[bulletKey].forEach((bText, bIdx) => {
      const bItem = document.createElement('div');
      bItem.className = "bg-editorDarkLighter border border-editorBorder rounded-lg p-2.5 space-y-1.5";
      bItem.innerHTML = `
        <div class="flex items-center justify-between">
          <span class="text-[10px] font-semibold text-slate-400">Viñeta ${bIdx + 1}</span>
          <button type="button" data-delete-bullet="${bIdx}" class="text-[10px] text-slate-500 hover:text-red-400 font-semibold transition-colors cursor-pointer" title="Eliminar esta viñeta">✕ Eliminar</button>
        </div>
        ${buildMiniToolbar('bullet_' + bIdx)}
        <input type="text" data-bullet-idx="${bIdx}" value="${escapeHtml(bText || '')}" placeholder="Texto de la viñeta (HTML permitido)" class="w-full bg-editorDark border border-editorBorder focus:border-unsamPink text-slate-200 text-xs rounded px-2.5 py-1.5 outline-none">
      `;

      const bInput = bItem.querySelector(`[data-bullet-idx="${bIdx}"]`);
      updateAlignmentButtonsState(bItem, bInput.value);

      bInput.addEventListener('input', (e) => {
        block.data[bulletKey][bIdx] = e.target.value;
        updateAlignmentButtonsState(bItem, e.target.value);
        debounceRender();
      });

      bItem.querySelectorAll('[data-format-btn]').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          applyFormatting(bInput, e.currentTarget.dataset.formatBtn);
        });
      });

      bItem.querySelector('[data-delete-bullet]').addEventListener('click', () => {
        block.data[bulletKey].splice(bIdx, 1);
        debounceRender();
        renderEditor();
        showToast('Viñeta eliminada', 'info');
      });

      bulletsWrapper.appendChild(bItem);
    });

    dynamicBlockForm.appendChild(bulletsWrapper);
  }

  // 11.C Sub-cajas internas para bloques con cajas/tarjetas
  if (SUBBOX_SUPPORTED_BLOCKS.includes(block.type)) {
    if (!Array.isArray(block.data.subBoxes)) {
      block.data.subBoxes = [];
    }

    const subBoxesWrapper = document.createElement('div');
    subBoxesWrapper.className = "mt-5 border-t border-editorBorder pt-4 space-y-3";
    subBoxesWrapper.innerHTML = `
      <div class="flex items-center justify-between">
        <h3 class="text-xs font-bold text-slate-300 uppercase tracking-wider">Sub-cajas internas</h3>
        <button type="button" id="btnAddSubBox" class="px-2 py-1 bg-unsamPurple/40 hover:bg-unsamPurple border border-unsamPink/40 text-slate-100 text-[10px] font-semibold rounded transition-colors cursor-pointer">+ Sub-caja</button>
      </div>
    `;

    subBoxesWrapper.querySelector('#btnAddSubBox').addEventListener('click', () => {
      block.data.subBoxes.push({
        id: 'subbox_' + Math.random().toString(36).substr(2, 7),
        target: block.type === 'generalInfo' ? 'card3' : 'main',
        style: 'border-left',
        accentColor: '#6a3189',
        title: '',
        content: ''
      });
      debounceRender();
      renderEditor();
      showToast('Sub-caja agregada', 'success');
    });

    if (block.data.subBoxes.length === 0) {
      const emptyNote = document.createElement('p');
      emptyNote.className = "text-[11px] text-slate-500 italic";
      emptyNote.textContent = "Sin sub-cajas. Usá «+ Sub-caja» para agregar un recuadro o línea de aclaración dentro de esta caja.";
      subBoxesWrapper.appendChild(emptyNote);
    }

    block.data.subBoxes.forEach((sb, sbIdx) => {
      const sbCard = document.createElement('div');
      sbCard.className = "bg-editorDarkLighter border border-editorBorder rounded-lg p-3 space-y-2.5";

      const currentStyle = sb.style || 'border-left';
      const usesColor = currentStyle === 'border-left' || currentStyle === 'boxed';
      const currentAccent = (sb.accentColor || '#6a3189').toLowerCase();
      const swatchesHtml = INSTITUTIONAL_COLORS.map(color => {
        const isSel = currentAccent === color.toLowerCase();
        return `<button type="button" data-sb-color="${color}" style="background-color: ${color};" class="w-full h-5 rounded border ${isSel ? 'border-unsamPink ring-1 ring-unsamPink scale-105' : 'border-editorBorder hover:border-slate-400'} transition-all cursor-pointer" title="${color}"></button>`;
      }).join('');

      const targetSelectHtml = block.type === 'generalInfo' ? `
        <div>
          <label class="block text-[10px] font-semibold text-slate-400 mb-1">Ubicación</label>
          <select data-sb-field="target" class="w-full bg-editorDark border border-editorBorder text-slate-200 text-[11px] rounded px-2 py-1.5 outline-none cursor-pointer">
            <option value="card3" ${(sb.target || 'card3') === 'card3' ? 'selected' : ''}>Ficha de Horarios (Inferior)</option>
            <option value="card1" ${sb.target === 'card1' ? 'selected' : ''}>Ficha 1 (Izquierda)</option>
            <option value="card2" ${sb.target === 'card2' ? 'selected' : ''}>Ficha 2 (Derecha)</option>
          </select>
        </div>
      ` : '';

      const colorSectionHtml = usesColor ? `
        <div>
          <label class="block text-[10px] font-semibold text-slate-400 mb-1">Color (Paleta EEyN)</label>
          <div class="grid grid-cols-5 gap-1 mb-1.5">
            ${swatchesHtml}
          </div>
          <div class="flex items-center space-x-1.5">
            <input type="text" data-sb-field="accentColor" value="${escapeHtml(sb.accentColor || '#6a3189')}" placeholder="#6a3189" class="w-full bg-editorDark border border-editorBorder text-slate-200 text-[10px] rounded px-2 py-1 outline-none">
            <input type="color" data-sb-picker="accentColor" value="${/^#[0-9a-f]{6}$/i.test(sb.accentColor || '') ? sb.accentColor : '#6a3189'}" class="w-7 h-6 rounded border border-editorBorder bg-transparent cursor-pointer p-0">
          </div>
        </div>
      ` : '';

      sbCard.innerHTML = `
        <div class="flex items-center justify-between">
          <span class="text-[10px] font-bold text-unsamPink uppercase">Sub-caja ${sbIdx + 1}</span>
          <button type="button" data-delete-sb="${sbIdx}" class="text-[10px] text-slate-500 hover:text-red-400 font-semibold transition-colors cursor-pointer" title="Eliminar sub-caja">✕ Eliminar</button>
        </div>

        ${targetSelectHtml}

        <div>
          <label class="block text-[10px] font-semibold text-slate-400 mb-1">Estilo visual</label>
          <select data-sb-field="style" class="w-full bg-editorDark border border-editorBorder text-slate-200 text-[11px] rounded px-2 py-1.5 outline-none cursor-pointer">
            <option value="border-left" ${currentStyle === 'border-left' ? 'selected' : ''}>Borde izquierdo destacado</option>
            <option value="boxed" ${currentStyle === 'boxed' ? 'selected' : ''}>Recuadro con fondo suave</option>
            <option value="neutral" ${currentStyle === 'neutral' ? 'selected' : ''}>Sin color (recuadro neutro)</option>
            <option value="span" ${currentStyle === 'span' ? 'selected' : ''}>Línea de aclaración (span / texto simple)</option>
          </select>
        </div>

        ${colorSectionHtml}

        <div class="space-y-1" data-sb-format-group="title">
          <label class="block text-[10px] font-semibold text-slate-400">Título (opcional)</label>
          ${buildMiniToolbar('title')}
          <input type="text" data-sb-field="title" value="${escapeHtml(sb.title || '')}" placeholder="Ej. Aclaración o título opcional" class="w-full bg-editorDark border border-editorBorder focus:border-unsamPink text-slate-200 text-xs rounded px-2.5 py-1.5 outline-none">
        </div>

        <div class="space-y-1" data-sb-format-group="content">
          <label class="block text-[10px] font-semibold text-slate-400">Contenido (HTML permitido)</label>
          ${buildMiniToolbar('content')}
          <textarea data-sb-field="content" rows="3" placeholder="Escribí el contenido..." class="w-full bg-editorDark border border-editorBorder focus:border-unsamPink text-slate-200 text-xs rounded px-2.5 py-1.5 outline-none resize-y">${escapeHtml(sb.content || '')}</textarea>
        </div>
      `;

      // Eliminar sub-caja
      sbCard.querySelector('[data-delete-sb]').addEventListener('click', () => {
        if (!confirm(`¿Eliminar la Sub-caja ${sbIdx + 1}?`)) return;
        block.data.subBoxes.splice(sbIdx, 1);
        debounceRender();
        renderEditor();
        showToast('Sub-caja eliminada', 'info');
      });

      // Paleta de colores de sub-caja
      sbCard.querySelectorAll('[data-sb-color]').forEach(btn => {
        btn.addEventListener('click', (e) => {
          block.data.subBoxes[sbIdx].accentColor = e.currentTarget.dataset.sbColor;
          debounceRender();
          renderEditor();
        });
      });

      const sbColorPicker = sbCard.querySelector('[data-sb-picker="accentColor"]');
      const sbColorInput = sbCard.querySelector('input[data-sb-field="accentColor"]');
      if (sbColorPicker && sbColorInput) {
        sbColorPicker.addEventListener('input', (e) => {
          block.data.subBoxes[sbIdx].accentColor = e.target.value;
          sbColorInput.value = e.target.value;
          debounceRender();
        });
      }

      // Campos de la sub-caja
      sbCard.querySelectorAll('[data-sb-field]').forEach(el => {
        el.addEventListener('input', (e) => {
          const fieldName = e.target.dataset.sbField;
          block.data.subBoxes[sbIdx][fieldName] = e.target.value;
          if (fieldName === 'style') {
            debounceRender();
            renderEditor();
            return;
          }
          if (fieldName === 'accentColor' && /^#[0-9a-f]{6}$/i.test(e.target.value) && sbColorPicker) {
            sbColorPicker.value = e.target.value;
          }
          const fmtGroup = e.target.closest('[data-sb-format-group]');
          if (fmtGroup) updateAlignmentButtonsState(fmtGroup, e.target.value);
          debounceRender();
        });
      });

      // Barra de formato para título y contenido de la sub-caja
      sbCard.querySelectorAll('[data-sb-format-group]').forEach(group => {
        const fieldName = group.dataset.sbFormatGroup;
        const inputEl = group.querySelector(`[data-sb-field="${fieldName}"]`);
        if (inputEl) updateAlignmentButtonsState(group, inputEl.value);
        group.querySelectorAll('[data-format-btn]').forEach(btn => {
          btn.addEventListener('click', (e) => {
            e.preventDefault();
            if (inputEl) applyFormatting(inputEl, e.currentTarget.dataset.formatBtn);
          });
        });
      });

      subBoxesWrapper.appendChild(sbCard);
    });

    dynamicBlockForm.appendChild(subBoxesWrapper);
  }

  // 11.D Controles de Espaciado (Margen / Padding por bloque)
  if (block.type !== 'lineBreak') {
    const defSpacing = BLOCK_DEFAULT_SPACING[block.type] || { paddingTop: 0, paddingRight: 0, paddingBottom: 0, paddingLeft: 0 };
    const hasCardPadding = defSpacing.cardPadding !== undefined;

    const getValOrDefault = (k) => (block.data[k] !== undefined && block.data[k] !== null && block.data[k] !== '') ? block.data[k] : defSpacing[k];

    const spacingWrapper = document.createElement('div');
    spacingWrapper.className = "mt-5 border-t border-editorBorder pt-4 space-y-2.5";
    spacingWrapper.innerHTML = `
      <div class="flex items-center justify-between">
        <h3 class="text-xs font-bold text-slate-300 uppercase tracking-wider">Espaciado (Margen / Padding)</h3>
        <button type="button" id="btnResetBlockSpacing" class="text-[10px] text-slate-400 hover:text-unsamPink font-medium transition-colors cursor-pointer" title="Restablecer espaciado original de este bloque">Restablecer</button>
      </div>
      <div class="grid grid-cols-2 gap-2">
        <div>
          <label class="block text-[10px] text-slate-400 mb-0.5">Arriba (px)</label>
          <input type="number" min="0" max="120" step="5" data-spacing-key="paddingTop" value="${getValOrDefault('paddingTop')}" class="w-full bg-editorDarkLighter border border-editorBorder focus:border-unsamPink text-slate-200 text-xs rounded px-2.5 py-1.5 outline-none text-center">
        </div>
        <div>
          <label class="block text-[10px] text-slate-400 mb-0.5">Abajo (px)</label>
          <input type="number" min="0" max="120" step="5" data-spacing-key="paddingBottom" value="${getValOrDefault('paddingBottom')}" class="w-full bg-editorDarkLighter border border-editorBorder focus:border-unsamPink text-slate-200 text-xs rounded px-2.5 py-1.5 outline-none text-center">
        </div>
        <div>
          <label class="block text-[10px] text-slate-400 mb-0.5">Izquierda (px)</label>
          <input type="number" min="0" max="120" step="5" data-spacing-key="paddingLeft" value="${getValOrDefault('paddingLeft')}" class="w-full bg-editorDarkLighter border border-editorBorder focus:border-unsamPink text-slate-200 text-xs rounded px-2.5 py-1.5 outline-none text-center">
        </div>
        <div>
          <label class="block text-[10px] text-slate-400 mb-0.5">Derecha (px)</label>
          <input type="number" min="0" max="120" step="5" data-spacing-key="paddingRight" value="${getValOrDefault('paddingRight')}" class="w-full bg-editorDarkLighter border border-editorBorder focus:border-unsamPink text-slate-200 text-xs rounded px-2.5 py-1.5 outline-none text-center">
        </div>
      </div>
      ${hasCardPadding ? `
      <div>
        <label class="block text-[10px] text-slate-400 mb-0.5">Padding interno de la caja (px)</label>
        <input type="number" min="0" max="60" step="2" data-spacing-key="cardPadding" value="${getValOrDefault('cardPadding')}" class="w-full bg-editorDarkLighter border border-editorBorder focus:border-unsamPink text-slate-200 text-xs rounded px-2.5 py-1.5 outline-none text-center">
      </div>` : ''}
    `;

    spacingWrapper.querySelectorAll('[data-spacing-key]').forEach(input => {
      input.addEventListener('input', (e) => {
        const sKey = e.target.dataset.spacingKey;
        const raw = e.target.value;
        block.data[sKey] = raw === '' ? '' : Math.max(0, parseInt(raw, 10) || 0);
        debounceRender();
      });
    });

    spacingWrapper.querySelector('#btnResetBlockSpacing').addEventListener('click', () => {
      delete block.data.paddingTop;
      delete block.data.paddingRight;
      delete block.data.paddingBottom;
      delete block.data.paddingLeft;
      delete block.data.cardPadding;
      debounceRender();
      renderEditor();
      showToast('Espaciado del bloque restablecido', 'info');
    });

    dynamicBlockForm.appendChild(spacingWrapper);
  }
}

// 12. Debounce para evitar renderizados excesivos en tiempo real mientras el usuario escribe
let renderTimeout;
function debounceRender() {
  clearTimeout(renderTimeout);
  renderTimeout = setTimeout(() => {
    // Buscar la posicion de scroll actual del Canvas para mantenerla y evitar saltos molestos de pantalla
    const currentScroll = designCanvasWrapper.parentElement.scrollTop;
    
    renderCanvas();
    
    if (state.viewMode === 'preview') {
      updatePreview();
    }
    
    // Restaurar el scroll
    designCanvasWrapper.parentElement.scrollTop = currentScroll;
  }, 100);
}

// 13. Alternar pestañas de visualización (Diseño vs Vista Previa)
function switchViewMode(mode) {
  state.viewMode = mode;
  
  if (mode === 'design') {
    tabDesign.className = "px-4 py-1 text-xs font-medium rounded-md transition-all bg-unsamPurple text-white shadow-sm";
    tabPreview.className = "px-4 py-1 text-xs font-medium rounded-md transition-all text-slate-400 hover:text-slate-200";
    designCanvasWrapper.classList.remove('hidden');
    previewCanvasWrapper.classList.add('hidden');
  } else {
    tabPreview.className = "px-4 py-1 text-xs font-medium rounded-md transition-all bg-unsamPurple text-white shadow-sm";
    tabDesign.className = "px-4 py-1 text-xs font-medium rounded-md transition-all text-slate-400 hover:text-slate-200";
    designCanvasWrapper.classList.add('hidden');
    previewCanvasWrapper.classList.remove('hidden');
    updatePreview();
  }
}

// 14. Compilar y actualizar la Vista Previa (Iframe)
function updatePreview() {
  const finalHtml = compileFinalHTML();
  previewIframe.srcdoc = finalHtml;
}

// 15. Compilar la estructura completa del email
function compileFinalHTML() {
  // Unir los fragmentos HTML de todos los bloques
  const blocksCompiledHtml = state.blocks.map(block => {
    const config = BLOCK_TEMPLATES[block.type];
    if (!config) return '';
    return config.render(block.data);
  }).join('\n');

  // Construir cabecera con el título y las opciones globales de ancho/márgenes
  const headerHtml = renderBaseHeader(state.emailTitle || 'Template UNSAM', state.layout);
  
  return `${headerHtml}\n${blocksCompiledHtml}\n${BASE_LAYOUT.footer}`;
}

// 16. Copiar el HTML compilado al portapapeles
function copyCompiledHTML() {
  const compiledHtml = compileFinalHTML();
  navigator.clipboard.writeText(compiledHtml)
    .then(() => {
      showToast('HTML unificado copiado al portapapeles', 'success');
    })
    .catch(err => {
      console.error(err);
      showToast('Error al copiar el HTML', 'danger');
    });
}

// 17. Descargar el archivo HTML compilado directamente en el cliente
function downloadCompiledHTML() {
  const compiledHtml = compileFinalHTML();
  const blob = new Blob([compiledHtml], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  
  const a = document.createElement('a');
  a.href = url;
  a.download = `${state.currentTemplateId}_editado.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  
  showToast('Archivo HTML descargado', 'success');
}

// 18. Guardar configuración JSON en Cloudflare KV
async function saveToCloudflareKV() {
  const originalContent = btnSaveKV.innerHTML;
  btnSaveKV.disabled = true;
  btnSaveKV.innerHTML = `
    <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
    <span>Guardando...</span>
  `;

  const payload = {
    templateId: state.currentTemplateId,
    emailTitle: state.emailTitle,
    layout: { ...state.layout },
    blocks: state.blocks
  };

  try {
    const response = await fetch('/api/save', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    
    if (result.success) {
      loadIdInput.value = result.id;
      showToast(`Guardado con éxito. ID: ${result.id}`, 'success');
      loadHistory();
      
      if (result.kvSaved) {
        saveStatusDetail.textContent = 'Guardado en Cloudflare KV';
        saveStatusDetail.className = 'text-[10px] text-emerald-400';
      } else {
        saveStatusDetail.textContent = 'Guardado en memoria (Fallback Local)';
        saveStatusDetail.className = 'text-[10px] text-amber-400';
      }
    } else {
      throw new Error(result.error || 'Respuesta fallida del servidor');
    }
  } catch (error) {
    console.error('Error al guardar en Cloudflare:', error);
    showToast('Guardado fallido, usando fallback en cliente...', 'warning');
    
    // Fallback: Guardar en localStorage
    const localId = 'local_' + Date.now();
    localStorage.setItem(`template_${localId}`, JSON.stringify(payload));
    loadIdInput.value = localId;
    saveStatusDetail.textContent = 'Guardado local (localStorage)';
    saveStatusDetail.className = 'text-[10px] text-amber-500';
    showToast(`Guardado en localStorage. ID: ${localId}`, 'info');
    loadHistory();
  } finally {
    btnSaveKV.disabled = false;
    btnSaveKV.innerHTML = originalContent;
  }
}

// 19. Cargar configuración JSON por ID desde Cloudflare KV
async function loadFromCloudflareKV() {
  const id = loadIdInput.value.trim();
  if (!id) {
    showToast('Ingresá un ID válido para cargar', 'warning');
    return;
  }

  // Si es un ID local de fallback
  if (id.startsWith('local_')) {
    const localData = localStorage.getItem(`template_${id}`);
    if (localData) {
      const config = JSON.parse(localData);
      state.currentTemplateId = config.templateId || 'finanzas_abiertas';
      templateBaseSelector.value = state.currentTemplateId;
      state.emailTitle = config.emailTitle || '';
      state.layout = config.layout
        ? { ...DEFAULT_LAYOUT_OPTIONS, ...config.layout }
        : { ...DEFAULT_LAYOUT_OPTIONS };
      syncLayoutControlsToUI();
      state.blocks = config.blocks || [];
      state.selectedBlockId = null;
      renderCanvas();
      renderEditor();
      if (state.viewMode === 'preview') {
        updatePreview();
      }
      showToast('Configuración local cargada con éxito', 'success');
      saveStatusDetail.textContent = 'Trabajando en modo local';
      saveStatusDetail.className = 'text-[10px] text-amber-500';
      return;
    } else {
      showToast('ID local no encontrado', 'danger');
      return;
    }
  }

  const originalText = loadBtn.textContent;
  loadBtn.disabled = true;
  loadBtn.textContent = 'Cargando...';

  try {
    const response = await fetch(`/api/load?id=${id}`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const config = await response.json();
    
    if (config.blocks) {
      state.currentTemplateId = config.templateId || 'finanzas_abiertas';
      templateBaseSelector.value = state.currentTemplateId;
      state.emailTitle = config.emailTitle || '';
      state.layout = config.layout
        ? { ...DEFAULT_LAYOUT_OPTIONS, ...config.layout }
        : { ...DEFAULT_LAYOUT_OPTIONS };
      syncLayoutControlsToUI();
      state.blocks = config.blocks.map(b => ({
        id: b.id || generateId(),
        type: b.type,
        data: b.data
      }));
      state.selectedBlockId = null;
      renderCanvas();
      renderEditor();
      
      if (state.viewMode === 'preview') {
        updatePreview();
      }
      
      showToast(`Configuración ${id} cargada con éxito`, 'success');
      saveStatusDetail.textContent = 'Cargado desde Cloudflare KV';
      saveStatusDetail.className = 'text-[10px] text-emerald-400';
    } else {
      throw new Error('Formato de datos devuelto incorrecto');
    }
  } catch (error) {
    console.error('Error al cargar de Cloudflare:', error);
    showToast('Error al cargar la plantilla desde la nube', 'danger');
  } finally {
    loadBtn.disabled = false;
    loadBtn.textContent = originalText;
  }
}

// 20. Comprobar si Wrangler/Cloudflare Pages está corriendo en local
async function checkKVStatus() {
  try {
    const res = await fetch('/api/load?id=check_env_status');
    if (res.ok) {
      document.getElementById('statusIndicator').className = 'w-2.5 h-2.5 rounded-full bg-emerald-500';
      saveStatusDetail.textContent = 'Conectado a Cloudflare';
    }
  } catch (e) {
    // Si falla, el backend no está corriendo (el usuario abrió el index.html directamente como archivo local)
    document.getElementById('statusIndicator').className = 'w-2.5 h-2.5 rounded-full bg-amber-500';
    saveStatusDetail.textContent = 'Servidor local desconectado';
  }
}

// 21. Cargar el historial de versiones recientes (Híbrido: Local + Cloud)
async function loadHistory() {
  if (!historyListContainer) return;
  historyListContainer.innerHTML = '<p class="text-[11px] text-slate-500 italic text-center py-2 select-none animate-pulse">Cargando versiones...</p>';

  let cloudHistory = [];
  try {
    const response = await fetch('/api/history');
    if (response.ok) {
      cloudHistory = await response.json();
    }
  } catch (error) {
    console.warn("No se pudo obtener el historial de Cloudflare:", error);
  }

  // Obtener historial local de localStorage
  let localHistory = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith('template_local_')) {
      try {
        const data = JSON.parse(localStorage.getItem(key));
        const localId = key.replace('template_', '');
        const timestampMs = parseInt(localId.replace('local_', ''));
        const dateObj = new Date(timestampMs);
        const timestamp = isNaN(dateObj.getTime()) 
          ? "Fecha desconocida" 
          : dateObj.toLocaleString("es-AR", {
              timeZone: "America/Argentina/Buenos_Aires",
              day: "2-digit",
              month: "2-digit",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit"
            });
        const templateName = DEFAULT_TEMPLATES[data.templateId]?.name || data.templateId || "Plantilla Local";
        localHistory.push({
          id: localId,
          templateId: data.templateId,
          templateName: templateName + " (Local)",
          timestamp: timestamp,
          sortTime: timestampMs
        });
      } catch (e) {
        console.error("Error al parsear item local del historial:", e);
      }
    }
  }

  // Ordenar local por fecha descendente
  localHistory.sort((a, b) => b.sortTime - a.sortTime);

  // Combinar y limitar a 30 elementos en total
  const combinedHistory = [...localHistory, ...cloudHistory].slice(0, 30);
  recentHistoryCache = combinedHistory;

  historyListContainer.innerHTML = '';

  if (combinedHistory.length === 0) {
    historyListContainer.innerHTML = '<p class="text-[11px] text-slate-500 italic text-center py-2 select-none">No hay versiones recientes.</p>';
    return;
  }

  combinedHistory.forEach(item => {
    // Crear contenedor div
    const itemContainer = document.createElement('div');
    itemContainer.className = "w-full flex items-stretch space-x-1 group/item";

    // Botón principal
    const itemBtn = document.createElement('button');
    itemBtn.className = "flex-1 text-left bg-slate-800/40 hover:bg-slate-700/60 border border-editorBorder hover:border-slate-500/80 rounded p-2 transition-all text-[11px] flex flex-col space-y-0.5 active:scale-[0.98] min-w-0";
    itemBtn.innerHTML = `
      <div class="font-semibold text-slate-200 group-hover/item:text-unsamPink truncate">${item.templateName}</div>
      <div class="flex justify-between items-center text-[9px] text-slate-500">
        <span>${item.timestamp}</span>
        <span class="bg-slate-900 text-slate-400 font-mono px-1.5 py-0.5 rounded border border-editorBorder text-[9px]">${item.id}</span>
      </div>
    `;
    itemBtn.addEventListener('click', () => {
      loadIdInput.value = item.id;
      loadFromCloudflareKV();
    });

    // Botón designar como plantilla base (Estrella)
    const makeBaseBtn = document.createElement('button');
    makeBaseBtn.className = "px-2 bg-slate-800/40 hover:bg-amber-950/60 border border-editorBorder hover:border-amber-500/50 rounded flex items-center justify-center text-slate-500 hover:text-amber-400 transition-all active:scale-[0.95] shrink-0";
    makeBaseBtn.title = "Fijar esta versión como la Plantilla Base para esta carrera";
    makeBaseBtn.innerHTML = `
      <svg class="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path>
      </svg>
    `;
    makeBaseBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      setHistoryItemAsBase(item);
    });

    // Botón borrar (tacho de basura)
    const deleteBtn = document.createElement('button');
    deleteBtn.className = "px-2 bg-slate-800/40 hover:bg-red-950 border border-editorBorder hover:border-red-500/50 rounded flex items-center justify-center text-slate-500 hover:text-red-400 transition-all active:scale-[0.95] shrink-0";
    deleteBtn.title = "Eliminar de historial";
    deleteBtn.innerHTML = `
      <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
      </svg>
    `;
    deleteBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      deleteHistoryItem(item.id, item.templateName);
    });

    itemContainer.appendChild(itemBtn);
    itemContainer.appendChild(makeBaseBtn);
    itemContainer.appendChild(deleteBtn);
    historyListContainer.appendChild(itemContainer);
  });
}

// 22. Designar una versión del historial como la plantilla base de la carrera
async function setHistoryItemAsBase(item) {
  try {
    let payload = null;
    if (item.id.startsWith('local_')) {
      const raw = localStorage.getItem(`template_${item.id}`);
      if (raw) payload = JSON.parse(raw);
    } else {
      const res = await fetch(`/api/load?id=${item.id}`);
      if (res.ok) {
        payload = await res.json();
      }
    }

    if (!payload || !payload.blocks) {
      showToast('No se pudieron recuperar los bloques de esta versión', 'danger');
      return;
    }

    const targetTemplateId = payload.templateId || item.templateId || state.currentTemplateId;
    const templateName = DEFAULT_TEMPLATES[targetTemplateId]?.name || targetTemplateId;

    if (confirm(`¿Deseas designar la versión "${item.id}" como la Plantilla Base para "${templateName}"?`)) {
      const basePayload = {
        templateId: targetTemplateId,
        emailTitle: payload.emailTitle || '',
        layout: payload.layout || null,
        blocks: payload.blocks,
        updatedAt: new Date().toISOString()
      };

      await persistCustomBase(targetTemplateId, basePayload);
      setupBaseTemplatesSelector();

      if (state.currentTemplateId === targetTemplateId) {
        loadTemplate(targetTemplateId);
      }

      showToast(`⭐ Versión ${item.id} designada como Plantilla Base de "${templateName}"`, 'success');
    }
  } catch (err) {
    console.error('Error al designar versión como plantilla base:', err);
    showToast('Error al procesar la versión como plantilla base', 'danger');
  }
}

// 22. Eliminar una versión del historial (Local o Cloudflare KV)
async function deleteHistoryItem(id, name) {
  if (!confirm(`¿Estás seguro de que deseas eliminar la versión "${name}" (ID: ${id})?`)) {
    return;
  }

  if (id.startsWith('local_')) {
    // Eliminar de localStorage
    localStorage.removeItem(`template_${id}`);
    showToast('Versión local eliminada', 'success');
    loadHistory();
    return;
  }

  // Eliminar de Cloudflare KV
  try {
    const response = await fetch('/api/delete', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ id: id })
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    if (result.success) {
      showToast(`Versión ${id} eliminada con éxito`, 'success');
      loadHistory();
    } else {
      throw new Error(result.error || 'Respuesta fallida del servidor');
    }
  } catch (error) {
    console.error('Error al eliminar de Cloudflare:', error);
    showToast('No se pudo eliminar la versión de la nube', 'danger');
  }
}

// FUNCIONES AUXILIARES
function escapeHtml(string) {
  if (!string) return '';
  return String(string)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function showToast(message, type = 'success') {
  const toast = document.createElement('div');
  toast.className = `toast-animate flex items-center w-full max-w-xs p-4 text-slate-100 rounded-lg shadow pointer-events-auto border transition-all ${
    type === 'success' ? 'bg-emerald-950 border-emerald-500' :
    type === 'danger' ? 'bg-red-950 border-red-500' :
    type === 'warning' ? 'bg-amber-950 border-amber-500' :
    'bg-slate-900 border-slate-700'
  }`;

  const iconColor = type === 'success' ? 'text-emerald-400' : type === 'danger' ? 'text-red-400' : 'text-slate-400';

  toast.innerHTML = `
    <div class="inline-flex items-center justify-center shrink-0 w-8 h-8 rounded-lg ${iconColor}">
      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
      </svg>
    </div>
    <div class="ml-3 text-xs font-semibold">${message}</div>
  `;

  toastContainer.appendChild(toast);

  // Eliminar el toast después de 4 segundos
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px) scale(0.95)';
    setTimeout(() => {
      if (toast.parentElement) {
        toast.parentElement.removeChild(toast);
      }
    }, 300);
  }, 4000);
}

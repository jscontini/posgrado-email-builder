/**
 * ============================================================================
 * POSGRADO EMAIL BUILDER - PUENTE DE MAILING 1 A 1 CON GMAIL + PROGRAMADOR
 * ============================================================================
 * INSTRUCCIONES DE INSTALACIÓN (1 sola vez, toma 3 minutos):
 * 1. Ingresá a https://script.google.com con la cuenta de Gmail desde la cual
 *    querés enviar los correos (ej: posgrado.eeyn@unsam.edu.ar).
 * 2. Creá un "Nuevo proyecto" y pegá TODO este código reemplazando lo que haya.
 * 3. Cambiá el valor de SECRET_KEY abajo por una clave secreta tuya.
 * 4. Hacé clic en "Implementar" -> "Nueva implementación":
 *    - Tipo: "Aplicación web"
 *    - Ejecutar como: "Yo" (tu cuenta de Gmail)
 *    - Quién tiene acceso: "Cualquier usuario" (está protegido por SECRET_KEY)
 * 5. Autorizá los permisos solicitados (Gmail, Hojas de cálculo y Activadores).
 * 6. Copiá la "URL de la aplicación web" (termina en /exec) y pegala junto con
 *    tu SECRET_KEY en la pestaña "Conexión Gmail" del Editor de Plantillas.
 * ============================================================================
 */

const SECRET_KEY = "CAMBIAR_POR_TU_CLAVE_SECRETA_UNSAM";
const DEFAULT_SENDER_NAME = "Posgrados EEyN - UNSAM";
const SHEET_FILE_NAME = "Posgrado UNSAM - Cola de Mailing";
const BATCH_SIZE_PER_RUN = 40;   // Máximo por tanda (evita límite de 6 min de Google)
const DELAY_MS_BETWEEN_EMAILS = 1200; // Pausa de 1.2s entre envíos para cuidar reputación

function doGet(e) {
  try {
    const key = (e && e.parameter && e.parameter.key) || "";
    if (!isAuthorized(key)) {
      return jsonResponse({ success: false, error: "Clave secreta inválida" });
    }
    const action = (e && e.parameter && e.parameter.action) || "ping";
    if (action === "ping") {
      return jsonResponse(handlePing());
    }
    if (action === "list_campaigns") {
      return jsonResponse(handleListCampaigns());
    }
    return jsonResponse({ success: false, error: "Acción GET no reconocida" });
  } catch (err) {
    return jsonResponse({ success: false, error: err.message });
  }
}

function doPost(e) {
  try {
    const bodyText = e && e.postData && e.postData.contents ? e.postData.contents : "{}";
    const payload = JSON.parse(bodyText);

    if (!isAuthorized(payload.key)) {
      return jsonResponse({ success: false, error: "Clave secreta inválida" });
    }

    const action = payload.action || "";
    switch (action) {
      case "ping":
        return jsonResponse(handlePing());
      case "send_test":
        return jsonResponse(handleSendTest(payload));
      case "send_now":
        return jsonResponse(handleCreateCampaign(payload, false));
      case "schedule":
        return jsonResponse(handleCreateCampaign(payload, true));
      case "list_campaigns":
        return jsonResponse(handleListCampaigns());
      case "cancel_campaign":
        return jsonResponse(handleCancelCampaign(payload.campaignId));
      default:
        return jsonResponse({ success: false, error: "Acción POST no reconocida: " + action });
    }
  } catch (err) {
    return jsonResponse({ success: false, error: err.message });
  }
}

function isAuthorized(key) {
  return typeof key === "string" && key.length > 0 && key === SECRET_KEY;
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

// ============================================================================
// PERSONALIZACIÓN DE {{nombre}} (EN ASUNTO Y HTML)
// ============================================================================
function escapeHtmlText(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function applyPersonalization(templateStr, rawName, fallbackName, isHtml) {
  const str = String(templateStr || "");
  const cleanName = String(rawName || "").trim();
  const cleanFallback = String(fallbackName || "").trim();
  const effectiveName = cleanName || cleanFallback;

  if (effectiveName) {
    const safeVal = isHtml ? escapeHtmlText(effectiveName) : effectiveName;
    return str.replace(/\{\{\s*nombre\s*\}\}/gi, safeVal);
  }

  // Si no hay nombre ni fallback: eliminar {{nombre}} y limpiar espacios sobrantes antes de puntuación
  return str
    .replace(/\s+\{\{\s*nombre\s*\}\}(\s*[,.:;!?])/gi, "$1")
    .replace(/\{\{\s*nombre\s*\}\}\s*([,.:;!?])/gi, "$1")
    .replace(/\s+\{\{\s*nombre\s*\}\}\s+/gi, " ")
    .replace(/\{\{\s*nombre\s*\}\}/gi, "");
}

function htmlToPlainFallback(html) {
  return String(html || "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|tr|li|h[1-6])>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

// ============================================================================
// ACCIONES PRINCIPALES
// ============================================================================
function handlePing() {
  const email = Session.getActiveUser().getEmail() || Session.getEffectiveUser().getEmail() || "";
  const remainingQuota = MailApp.getRemainingDailyQuota();
  return {
    success: true,
    senderEmail: email,
    remainingDailyQuota: remainingQuota,
    timestamp: new Date().toISOString()
  };
}

function handleSendTest(payload) {
  const testEmail = String(payload.testEmail || "").trim();
  const testName = String(payload.testName || "").trim();
  const subject = String(payload.subject || "Prueba de Mailing - UNSAM");
  const html = String(payload.html || "");
  const fallbackName = String(payload.fallbackName || "");
  const senderName = String(payload.senderName || DEFAULT_SENDER_NAME).trim() || DEFAULT_SENDER_NAME;

  if (!testEmail || testEmail.indexOf("@") === -1) {
    return { success: false, error: "Ingresá un correo de prueba válido" };
  }

  const finalSubject = applyPersonalization(subject, testName, fallbackName, false);
  const finalHtml = applyPersonalization(html, testName, fallbackName, true);
  const plainBody = htmlToPlainFallback(finalHtml);

  GmailApp.sendEmail(testEmail, finalSubject, plainBody, {
    htmlBody: finalHtml,
    name: senderName
  });

  return {
    success: true,
    sentTo: testEmail,
    remainingDailyQuota: MailApp.getRemainingDailyQuota()
  };
}

function handleCreateCampaign(payload, isScheduled) {
  const recipients = Array.isArray(payload.recipients) ? payload.recipients : [];
  if (recipients.length === 0) {
    return { success: false, error: "La lista de destinatarios está vacía" };
  }

  const subject = String(payload.subject || "").trim();
  if (!subject) {
    return { success: false, error: "El asunto del correo es obligatorio" };
  }

  const html = String(payload.html || "");
  if (!html) {
    return { success: false, error: "El contenido HTML está vacío" };
  }

  const scheduledAtIso = isScheduled && payload.scheduledAt ? String(payload.scheduledAt) : new Date().toISOString();
  const scheduledDate = new Date(scheduledAtIso);
  if (isNaN(scheduledDate.getTime())) {
    return { success: false, error: "Fecha y hora de programación inválida" };
  }

  const campaignId = "camp_" + Utilities.getUuid().slice(0, 8);
  const senderName = String(payload.senderName || DEFAULT_SENDER_NAME).trim() || DEFAULT_SENDER_NAME;
  const fallbackName = String(payload.fallbackName || "");
  const templateName = String(payload.templateName || "Plantilla personalizada");

  // Guardar HTML en archivo o Drive si supera límite de celda (50.000 chars), si no directo en Sheet
  const ss = getOrCreateSpreadsheet();
  const campSheet = ss.getSheetByName("Campanas");
  const recSheet = ss.getSheetByName("Destinatarios");

  let htmlStorage = html;
  if (html.length > 45000) {
    const file = DriveApp.createFile("mailing_html_" + campaignId + ".html", html, MimeType.HTML);
    htmlStorage = "DRIVE_FILE:" + file.getId();
  }

  const initialStatus = isScheduled ? "PROGRAMADO" : "ENVIANDO";
  campSheet.appendRow([
    campaignId,
    new Date().toISOString(),
    scheduledDate.toISOString(),
    initialStatus,
    subject,
    senderName,
    fallbackName,
    templateName,
    recipients.length,
    0, // sent
    0, // failed
    htmlStorage
  ]);

  const rowsToInsert = recipients.map(r => [
    campaignId,
    String(r.email || "").trim(),
    String(r.name || "").trim(),
    "PENDIENTE",
    "",
    ""
  ]);

  if (rowsToInsert.length > 0) {
    recSheet.getRange(recSheet.getLastRow() + 1, 1, rowsToInsert.length, 6).setValues(rowsToInsert);
  }

  if (isScheduled) {
    const triggerDate = scheduledDate.getTime() > Date.now() + 15000
      ? scheduledDate
      : new Date(Date.now() + 30000);
    ScriptApp.newTrigger("processScheduledCampaigns")
      .timeBased()
      .at(triggerDate)
      .create();

    return {
      success: true,
      campaignId: campaignId,
      status: "PROGRAMADO",
      scheduledAt: scheduledDate.toISOString(),
      total: recipients.length,
      remainingDailyQuota: MailApp.getRemainingDailyQuota()
    };
  }

  // Envío inmediato: procesar primera tanda ahora mismo
  const runSummary = processCampaignBatch(campaignId);
  return {
    success: true,
    campaignId: campaignId,
    status: runSummary.status,
    total: recipients.length,
    sent: runSummary.sent,
    failed: runSummary.failed,
    remainingPending: runSummary.pending,
    remainingDailyQuota: MailApp.getRemainingDailyQuota()
  };
}

function handleListCampaigns() {
  const ss = getOrCreateSpreadsheet();
  const campSheet = ss.getSheetByName("Campanas");
  const lastRow = campSheet.getLastRow();
  if (lastRow <= 1) {
    return {
      success: true,
      campaigns: [],
      remainingDailyQuota: MailApp.getRemainingDailyQuota()
    };
  }

  const values = campSheet.getRange(2, 1, lastRow - 1, 11).getValues();
  const campaigns = values.map(row => ({
    id: row[0],
    createdAt: row[1],
    scheduledAt: row[2],
    status: row[3],
    subject: row[4],
    senderName: row[5],
    templateName: row[7],
    total: Number(row[8]) || 0,
    sent: Number(row[9]) || 0,
    failed: Number(row[10]) || 0
  })).reverse().slice(0, 40);

  return {
    success: true,
    campaigns: campaigns,
    remainingDailyQuota: MailApp.getRemainingDailyQuota()
  };
}

function handleCancelCampaign(campaignId) {
  if (!campaignId) return { success: false, error: "Falta campaignId" };
  const ss = getOrCreateSpreadsheet();
  const campSheet = ss.getSheetByName("Campanas");
  const lastRow = campSheet.getLastRow();
  if (lastRow <= 1) return { success: false, error: "Campaña no encontrada" };

  const ids = campSheet.getRange(2, 1, lastRow - 1, 1).getValues();
  for (let i = 0; i < ids.length; i++) {
    if (ids[i][0] === campaignId) {
      const statusCell = campSheet.getRange(i + 2, 4);
      const currentStatus = statusCell.getValue();
      if (currentStatus === "COMPLETADO") {
        return { success: false, error: "La campaña ya fue completada" };
      }
      statusCell.setValue("CANCELADO");
      return { success: true, campaignId: campaignId, status: "CANCELADO" };
    }
  }
  return { success: false, error: "Campaña no encontrada" };
}

// ============================================================================
// MOTOR DE ENVÍO POR TANDAS Y ACTIVADOR PROGRAMADO
// ============================================================================
function processScheduledCampaigns() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return;

  try {
    const ss = getOrCreateSpreadsheet();
    const campSheet = ss.getSheetByName("Campanas");
    const lastRow = campSheet.getLastRow();
    if (lastRow <= 1) return;

    const nowMs = Date.now();
    const rows = campSheet.getRange(2, 1, lastRow - 1, 4).getValues();

    for (let i = 0; i < rows.length; i++) {
      const campId = rows[i][0];
      const scheduledMs = new Date(rows[i][2]).getTime();
      const status = rows[i][3];

      if (status === "ENVIANDO" || (status === "PROGRAMADO" && scheduledMs <= nowMs + 60000)) {
        processCampaignBatch(campId);
        // Procesar una campaña por ejecución del trigger para no agotar 6 min
        break;
      }
    }
  } finally {
    lock.releaseLock();
  }
}

function processCampaignBatch(campaignId) {
  const ss = getOrCreateSpreadsheet();
  const campSheet = ss.getSheetByName("Campanas");
  const recSheet = ss.getSheetByName("Destinatarios");

  const campLastRow = campSheet.getLastRow();
  let campRowIdx = -1;
  let campData = null;

  const campRows = campSheet.getRange(2, 1, campLastRow - 1, 12).getValues();
  for (let i = 0; i < campRows.length; i++) {
    if (campRows[i][0] === campaignId) {
      campRowIdx = i + 2;
      campData = campRows[i];
      break;
    }
  }

  if (campRowIdx === -1) return { status: "NO_ENCONTRADO", sent: 0, failed: 0, pending: 0 };
  if (campData[3] === "CANCELADO" || campData[3] === "COMPLETADO") {
    return { status: campData[3], sent: campData[9], failed: campData[10], pending: 0 };
  }

  campSheet.getRange(campRowIdx, 4).setValue("ENVIANDO");

  const subject = String(campData[4] || "");
  const senderName = String(campData[5] || DEFAULT_SENDER_NAME);
  const fallbackName = String(campData[6] || "");
  let htmlTemplate = String(campData[11] || "");

  if (htmlTemplate.indexOf("DRIVE_FILE:") === 0) {
    const fileId = htmlTemplate.replace("DRIVE_FILE:", "").trim();
    htmlTemplate = DriveApp.getFileById(fileId).getBlob().getDataAsString("UTF-8");
  }

  let sentCount = Number(campData[9]) || 0;
  let failedCount = Number(campData[10]) || 0;

  const recLastRow = recSheet.getLastRow();
  const recValues = recLastRow > 1 ? recSheet.getRange(2, 1, recLastRow - 1, 6).getValues() : [];

  let processedThisRun = 0;
  let remainingPending = 0;

  for (let i = 0; i < recValues.length; i++) {
    if (recValues[i][0] !== campaignId) continue;
    if (recValues[i][3] !== "PENDIENTE") continue;

    if (processedThisRun >= BATCH_SIZE_PER_RUN || MailApp.getRemainingDailyQuota() <= 1) {
      remainingPending++;
      continue;
    }

    const email = String(recValues[i][1] || "").trim();
    const name = String(recValues[i][2] || "").trim();
    const sheetRow = i + 2;

    try {
      const finalSubject = applyPersonalization(subject, name, fallbackName, false);
      const finalHtml = applyPersonalization(htmlTemplate, name, fallbackName, true);
      const plainBody = htmlToPlainFallback(finalHtml);

      // Envío 1 a 1 estrictamente individual (Para: email, sin CC ni CCO)
      GmailApp.sendEmail(email, finalSubject, plainBody, {
        htmlBody: finalHtml,
        name: senderName
      });

      recSheet.getRange(sheetRow, 4, 1, 3).setValues([["ENVIADO", new Date().toISOString(), ""]]);
      sentCount++;
    } catch (sendErr) {
      recSheet.getRange(sheetRow, 4, 1, 3).setValues([["ERROR", new Date().toISOString(), String(sendErr.message).slice(0, 200)]]);
      failedCount++;
    }

    processedThisRun++;
    if (DELAY_MS_BETWEEN_EMAILS > 0) {
      Utilities.sleep(DELAY_MS_BETWEEN_EMAILS);
    }
  }

  const finalStatus = remainingPending > 0 ? "ENVIANDO" : "COMPLETADO";
  campSheet.getRange(campRowIdx, 4).setValue(finalStatus);
  campSheet.getRange(campRowIdx, 10).setValue(sentCount);
  campSheet.getRange(campRowIdx, 11).setValue(failedCount);

  if (remainingPending > 0 && MailApp.getRemainingDailyQuota() > 1) {
    // Reprogramar automáticamente la siguiente tanda en 1 minuto
    ScriptApp.newTrigger("processScheduledCampaigns")
      .timeBased()
      .after(60 * 1000)
      .create();
  }

  return {
    status: finalStatus,
    sent: sentCount,
    failed: failedCount,
    pending: remainingPending
  };
}

// ============================================================================
// GOOGLE SHEETS: COLA E HISTORIAL AUTOMÁTICO EN TU GOOGLE DRIVE
// ============================================================================
function getOrCreateSpreadsheet() {
  const props = PropertiesService.getScriptProperties();
  const savedId = props.getProperty("MAILING_SHEET_ID");
  if (savedId) {
    try {
      return SpreadsheetApp.openById(savedId);
    } catch (e) {
      // Si fue borrado, se vuelve a crear abajo
    }
  }

  const ss = SpreadsheetApp.create(SHEET_FILE_NAME);
  props.setProperty("MAILING_SHEET_ID", ss.getId());

  const campSheet = ss.getSheets()[0];
  campSheet.setName("Campanas");
  campSheet.appendRow([
    "campaignId", "createdAt", "scheduledAt", "status", "subject",
    "senderName", "fallbackName", "templateName", "total", "sent", "failed", "html"
  ]);

  const recSheet = ss.insertSheet("Destinatarios");
  recSheet.appendRow(["campaignId", "email", "name", "status", "sentAt", "error"]);

  return ss;
}

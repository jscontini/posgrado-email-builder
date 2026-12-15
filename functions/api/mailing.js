// Cloudflare Pages Function: Proxy y configuración para el módulo de Mailing vía Google Apps Script
import { localMemoryCache } from './save.js';

const MAILING_CONFIG_KEY = 'mailing_bridge_config';

const JSON_HEADERS = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*"
};

async function readConfig(kvNamespace) {
  if (kvNamespace) {
    const raw = await kvNamespace.get(MAILING_CONFIG_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }
  return localMemoryCache.get(MAILING_CONFIG_KEY) || null;
}

async function writeConfig(kvNamespace, config) {
  if (kvNamespace) {
    await kvNamespace.put(MAILING_CONFIG_KEY, JSON.stringify(config));
    return true;
  }
  localMemoryCache.set(MAILING_CONFIG_KEY, config);
  return false;
}

async function callAppsScript(scriptUrl, payload) {
  const res = await fetch(scriptUrl, {
    method: "POST",
    redirect: "follow",
    headers: {
      "Content-Type": "text/plain;charset=utf-8"
    },
    body: JSON.stringify(payload)
  });

  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch {
    return {
      success: false,
      error: "Google Apps Script no devolvió JSON válido. Verificá que la URL termine en /exec y que el acceso esté en 'Cualquier usuario'.",
      rawStatus: res.status
    };
  }
}

export async function onRequestGet(context) {
  try {
    const config = await readConfig(context.env.TEMPLATE_KV);
    return new Response(
      JSON.stringify({
        success: true,
        configured: !!(config && config.scriptUrl && config.secretKey),
        scriptUrl: config?.scriptUrl || "",
        senderName: config?.senderName || "Posgrados EEyN - UNSAM",
        hasSecretKey: !!(config && config.secretKey)
      }),
      { status: 200, headers: JSON_HEADERS }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      { status: 500, headers: JSON_HEADERS }
    );
  }
}

export async function onRequestPost(context) {
  try {
    const body = await context.request.json();
    const action = body?.action || "";
    const kvNamespace = context.env.TEMPLATE_KV;

    // 1. Guardar configuración de conexión y probar ping
    if (action === "save_config") {
      const existing = await readConfig(kvNamespace);
      const scriptUrl = String(body.scriptUrl || existing?.scriptUrl || "").trim();
      const secretKey = String(body.secretKey || existing?.secretKey || "").trim();
      const senderName = String(body.senderName || existing?.senderName || "Posgrados EEyN - UNSAM").trim();

      if (!scriptUrl || !scriptUrl.startsWith("https://script.google.com/")) {
        return new Response(
          JSON.stringify({ success: false, error: "Ingresá una URL válida de Google Apps Script (https://script.google.com/.../exec)" }),
          { status: 400, headers: JSON_HEADERS }
        );
      }
      if (!secretKey) {
        return new Response(
          JSON.stringify({ success: false, error: "Ingresá la clave secreta (SECRET_KEY) configurada en tu Apps Script" }),
          { status: 400, headers: JSON_HEADERS }
        );
      }

      const pingResult = await callAppsScript(scriptUrl, { action: "ping", key: secretKey });
      if (!pingResult.success) {
        return new Response(
          JSON.stringify({ success: false, error: pingResult.error || "No se pudo conectar con Google Apps Script" }),
          { status: 400, headers: JSON_HEADERS }
        );
      }

      const kvSaved = await writeConfig(kvNamespace, {
        scriptUrl,
        secretKey,
        senderName,
        updatedAt: new Date().toISOString()
      });

      return new Response(
        JSON.stringify({
          success: true,
          kvSaved,
          senderEmail: pingResult.senderEmail || "",
          remainingDailyQuota: pingResult.remainingDailyQuota
        }),
        { status: 200, headers: JSON_HEADERS }
      );
    }

    // 2. Acciones operativas delegadas al Apps Script configurado
    const savedConfig = await readConfig(kvNamespace);
    const scriptUrl = String(body.scriptUrl || savedConfig?.scriptUrl || "").trim();
    const secretKey = String(body.secretKey || savedConfig?.secretKey || "").trim();

    if (!scriptUrl || !secretKey) {
      return new Response(
        JSON.stringify({
          success: false,
          needsConfig: true,
          error: "Primero conectá tu Google Apps Script en la pestaña 'Conexión Gmail'."
        }),
        { status: 400, headers: JSON_HEADERS }
      );
    }

    const forwardPayload = {
      ...body,
      key: secretKey,
      senderName: body.senderName || savedConfig?.senderName || "Posgrados EEyN - UNSAM"
    };
    delete forwardPayload.scriptUrl;
    delete forwardPayload.secretKey;

    const result = await callAppsScript(scriptUrl, forwardPayload);
    return new Response(
      JSON.stringify(result),
      { status: result.success ? 200 : 400, headers: JSON_HEADERS }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      { status: 500, headers: JSON_HEADERS }
    );
  }
}

export async function onRequestOptions() {
  return new Response(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    }
  });
}

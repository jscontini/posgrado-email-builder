// Cloudflare Pages Function: Gestionar Plantillas Base Personalizadas en KV
import { localMemoryCache } from './save.js';

const BASES_KV_KEY = 'custom_bases_map';

const JSON_HEADERS = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*"
};

async function readBasesMap(kvNamespace) {
  if (kvNamespace) {
    const raw = await kvNamespace.get(BASES_KV_KEY);
    if (!raw) return {};
    try {
      const parsed = JSON.parse(raw);
      return (parsed && typeof parsed === 'object') ? parsed : {};
    } catch {
      return {};
    }
  }
  return localMemoryCache.get(BASES_KV_KEY) || {};
}

async function writeBasesMap(kvNamespace, map) {
  if (kvNamespace) {
    // Sin expirationTtl para que las plantillas base fijadas no venzan nunca
    await kvNamespace.put(BASES_KV_KEY, JSON.stringify(map));
    return true;
  }
  localMemoryCache.set(BASES_KV_KEY, map);
  return false;
}

export async function onRequestGet(context) {
  try {
    const url = new URL(context.request.url);
    const templateId = url.searchParams.get('templateId');
    const map = await readBasesMap(context.env.TEMPLATE_KV);

    if (templateId) {
      return new Response(
        JSON.stringify({ success: true, base: map[templateId] || null }),
        { status: 200, headers: JSON_HEADERS }
      );
    }

    return new Response(
      JSON.stringify({ success: true, bases: map }),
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
    const { templateId, emailTitle, layout, blocks } = body || {};

    if (!templateId || !Array.isArray(blocks)) {
      return new Response(
        JSON.stringify({ success: false, error: "Faltan templateId o blocks válidos" }),
        { status: 400, headers: JSON_HEADERS }
      );
    }

    const kvNamespace = context.env.TEMPLATE_KV;
    const map = await readBasesMap(kvNamespace);

    map[templateId] = {
      templateId,
      emailTitle: emailTitle || '',
      layout: layout || null,
      blocks,
      updatedAt: new Date().toISOString()
    };

    const kvSaved = await writeBasesMap(kvNamespace, map);

    return new Response(
      JSON.stringify({ success: true, kvSaved, templateId }),
      { status: 200, headers: JSON_HEADERS }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      { status: 500, headers: JSON_HEADERS }
    );
  }
}

export async function onRequestDelete(context) {
  try {
    const url = new URL(context.request.url);
    let templateId = url.searchParams.get('templateId');

    if (!templateId) {
      try {
        const body = await context.request.json();
        templateId = body?.templateId;
      } catch {
        // Sin body JSON
      }
    }

    if (!templateId) {
      return new Response(
        JSON.stringify({ success: false, error: "Falta templateId" }),
        { status: 400, headers: JSON_HEADERS }
      );
    }

    const kvNamespace = context.env.TEMPLATE_KV;
    const map = await readBasesMap(kvNamespace);
    delete map[templateId];
    const kvSaved = await writeBasesMap(kvNamespace, map);

    return new Response(
      JSON.stringify({ success: true, kvSaved, templateId }),
      { status: 200, headers: JSON_HEADERS }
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
      "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    }
  });
}

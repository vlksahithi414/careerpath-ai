'use strict';
// Thin Google Gemini REST client. Uses Node's built-in fetch (Node 18+). No dependencies.
// The API key is read ONLY from the environment on the server and is never sent to the browser.

const BASE = () => process.env.GEMINI_API_BASE || 'https://generativelanguage.googleapis.com/v1beta';
const MODEL = () => process.env.GEMINI_MODEL || 'gemini-2.5-flash';

function isLive() {
  const key = (process.env.GEMINI_API_KEY || '').trim();
  const placeholder = !key || /^your_gemini_api_key/i.test(key);
  return !placeholder && process.env.FORCE_DEMO !== 'true';
}

function extractJson(text) {
  let t = String(text || '').trim();
  const fence = t.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence) t = fence[1].trim();
  try {
    return JSON.parse(t);
  } catch (_) {
    const start = t.indexOf('{');
    const end = t.lastIndexOf('}');
    if (start !== -1 && end > start) return JSON.parse(t.slice(start, end + 1));
    throw new Error('Model did not return valid JSON');
  }
}

async function generate({ system, contents, json = true, maxOutputTokens = 8192, temperature = 0.7 }) {
  const key = (process.env.GEMINI_API_KEY || '').trim();
  if (!key) throw new Error('GEMINI_API_KEY is not set');
  const url = `${BASE()}/models/${MODEL()}:generateContent`;
  const body = {
    systemInstruction: { parts: [{ text: system }] },
    contents,
    generationConfig: {
      temperature,
      maxOutputTokens,
      ...(json ? { responseMimeType: 'application/json' } : {}),
    },
  };

  let lastErr;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(90000),
      });
      if (res.status === 429 || res.status >= 500) {
        lastErr = new Error(`Gemini API busy (HTTP ${res.status})`);
        await new Promise((r) => setTimeout(r, 1200 * (attempt + 1)));
        continue;
      }
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = payload?.error?.message || `HTTP ${res.status}`;
        const err = new Error(`Gemini API error: ${msg}`);
        err.status = res.status === 400 || res.status === 403 ? 401 : 502;
        throw err;
      }
      const text = (payload?.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('');
      if (!text) throw new Error('Gemini returned an empty response (possibly blocked by safety filters)');
      return text;
    } catch (e) {
      if (e.status) throw e; // non-retryable API error
      lastErr = e;
      await new Promise((r) => setTimeout(r, 800 * (attempt + 1)));
    }
  }
  throw lastErr || new Error('Gemini request failed');
}

async function generateJson(opts) {
  const text = await generate({ ...opts, json: true });
  return extractJson(text);
}

module.exports = { isLive, generate, generateJson, extractJson, MODEL };

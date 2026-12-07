// WhoseMyTG Cloud: forwards the extension's AI requests to NVIDIA using a key kept as a
// Cloudflare secret, so the extension ships without a key.
//
// Secrets / vars (set in Cloudflare, never in code):
//   NVIDIA_API_KEY   secret: your nvapi-... key
//   ALLOWED_ORIGINS  var: comma-separated extension origins, e.g. chrome-extension://abcdefghijklmnopabcdefghijklmnop

const NVIDIA_URL = "https://integrate.api.nvidia.com/v1/chat/completions";
const MODELS = [
  "mistralai/mistral-large-4-1t-a52b",
  "moonshotai/kimi-k3.1-pro",
  "nvidia/nemotron-3.5-lightning-30b-a3b",
  "z-ai/glm-5.3-flash",
];
const MAX_BODY_BYTES = 120000; // the extension's biggest prompt is ~60 KB
const MAX_TOKENS = 12000;

function allowedOrigin(request, env) {
  const origin = request.headers.get("Origin") || "";
  const list = String(env.ALLOWED_ORIGINS || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  return list.includes(origin) ? origin : null;
}

function reply(status, body, origin) {
  const headers = { "Content-Type": "application/json" };
  if (origin) {
    headers["Access-Control-Allow-Origin"] = origin;
    headers["Vary"] = "Origin";
  }
  return new Response(typeof body === "string" ? body : JSON.stringify(body), { status, headers });
}

const err = (status, message, origin) => reply(status, { error: { message } }, origin);

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = allowedOrigin(request, env);

    if (request.method === "OPTIONS") {
      if (!origin) return new Response(null, { status: 403 });
      return new Response(null, {
        status: 204,
        headers: {
          "Access-Control-Allow-Origin": origin,
          "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type",
          "Access-Control-Max-Age": "86400",
        },
      });
    }
    if (!origin) return err(403, "This service only answers the WhoseMyTG extension.", null);
    if (!env.NVIDIA_API_KEY) return err(500, "The service is missing its NVIDIA key.", origin);

    if (request.method === "GET" && url.pathname === "/v1/models") {
      return reply(200, { data: MODELS.map((id) => ({ id })) }, origin);
    }
    if (request.method !== "POST" || url.pathname !== "/v1/chat/completions") {
      return err(404, "Not found.", origin);
    }

    const raw = await request.text();
    if (raw.length > MAX_BODY_BYTES) return err(413, "Request too large.", origin);
    let body;
    try {
      body = JSON.parse(raw);
    } catch (e) {
      return err(400, "Invalid JSON.", origin);
    }
    if (!MODELS.includes(body.model)) return err(404, `Model not available: ${body.model}`, origin);
    if (!Array.isArray(body.messages) || !body.messages.length) return err(400, "No messages.", origin);

    // Only pass through the fields the extension uses.
    const out = { model: body.model, messages: body.messages, stream: false };
    const cap = Number(body.max_tokens || body.max_completion_tokens || 4000);
    out.max_tokens = Math.min(Math.max(1, cap), MAX_TOKENS);
    if (typeof body.temperature === "number") out.temperature = body.temperature;
    if (body.response_format) out.response_format = body.response_format;
    if (body.reasoning_effort) out.reasoning_effort = body.reasoning_effort;

    const upstream = await fetch(NVIDIA_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.NVIDIA_API_KEY}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(out),
    });
    const text = await upstream.text();
    const res = reply(upstream.status, text, origin);
    const retry = upstream.headers.get("retry-after");
    if (retry) res.headers.set("Retry-After", retry);
    return res;
  },
};

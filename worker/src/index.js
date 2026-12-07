// WhoseMyTG Cloud: relays the extension's AI requests using keys kept as Cloudflare secrets,
// so the extension ships without a key. Tries Groq first (fast), then NVIDIA if Groq is busy or fails.
//
// Settings in Cloudflare (Workers > whosemytg-cloud > Settings > Variables and Secrets):
//   GROQ_API_KEY     secret  your gsk_... key           (optional, but recommended: fastest)
//   NVIDIA_API_KEY   secret  your nvapi-... key         (optional backup)
//   ALLOWED_ORIGINS  text    chrome-extension://ID1,chrome-extension://ID2
//   GROQ_MODEL       text    optional, default openai/gpt-oss-120b
//   NVIDIA_MODEL     text    optional, default nvidia/nemotron-3.5-lightning-30b-a3b

const UPSTREAMS = [
  {
    name: "Groq",
    url: "https://api.groq.com/openai/v1/chat/completions",
    key: (env) => env.GROQ_API_KEY,
    model: (env) => env.GROQ_MODEL || "openai/gpt-oss-120b",
    timeoutMs: 45000,
    extra: (model) => (/gpt-oss/.test(model) ? { reasoning_effort: "low" } : {}),
  },
  {
    name: "NVIDIA",
    url: "https://integrate.api.nvidia.com/v1/chat/completions",
    key: (env) => env.NVIDIA_API_KEY,
    model: (env) => env.NVIDIA_MODEL || "nvidia/nemotron-3.5-lightning-30b-a3b",
    timeoutMs: 70000, // Groq 45s + NVIDIA 70s stays inside the extension's 2-minute wait
    extra: () => ({}),
  },
];
const MAX_BODY_BYTES = 120000;
const MAX_TOKENS = 8000;

function allowedOrigin(request, env) {
  const origin = request.headers.get("Origin") || "";
  const list = String(env.ALLOWED_ORIGINS || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  return list.includes(origin) ? origin : null;
}

function reply(status, body, origin, extraHeaders) {
  const headers = { "Content-Type": "application/json", ...(extraHeaders || {}) };
  if (origin) {
    headers["Access-Control-Allow-Origin"] = origin;
    headers["Vary"] = "Origin";
  }
  return new Response(typeof body === "string" ? body : JSON.stringify(body), { status, headers });
}

const err = (status, message, origin) => reply(status, { error: { message } }, origin);

async function callUpstream(up, env, body) {
  const model = up.model(env);
  const out = { model, messages: body.messages, stream: false, ...up.extra(model) };
  out.max_tokens = Math.min(Math.max(1, Number(body.max_tokens || body.max_completion_tokens || 4000)), MAX_TOKENS);
  if (typeof body.temperature === "number") out.temperature = body.temperature;
  if (body.response_format) out.response_format = body.response_format;
  try {
    const res = await fetch(up.url, {
      method: "POST",
      headers: { Authorization: `Bearer ${up.key(env)}`, "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(out),
      signal: AbortSignal.timeout(up.timeoutMs),
    });
    const text = await res.text();
    if (res.ok) {
      // A 200 with no content is a failure too: try the next upstream.
      try {
        const c = JSON.parse(text).choices[0];
        if (!c.message || !c.message.content) return { ok: false, status: 502, text: `{"error":{"message":"${up.name} returned an empty reply."}}` };
      } catch (e) {
        return { ok: false, status: 502, text: `{"error":{"message":"${up.name} returned an unreadable reply."}}` };
      }
    }
    return { ok: res.ok, status: res.status, text, retry: res.headers.get("retry-after"), model };
  } catch (e) {
    const timedOut = e && (e.name === "TimeoutError" || e.name === "AbortError");
    return { ok: false, status: 504, text: `{"error":{"message":"${up.name} ${timedOut ? "took too long" : "could not be reached"}."}}` };
  }
}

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

    const ups = UPSTREAMS.filter((u) => u.key(env));
    if (!ups.length) return err(500, "The service has no AI key set up.", origin);

    if (request.method === "GET" && url.pathname === "/v1/models") {
      return reply(200, { data: [{ id: "auto" }] }, origin);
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
    if (!Array.isArray(body.messages) || !body.messages.length) return err(400, "No messages.", origin);

    // The extension's model choice is ignored: the worker decides, so models can change without a release.
    let last = null;
    for (const up of ups) {
      const r = await callUpstream(up, env, body);
      if (r.ok) return reply(200, r.text, origin, { "X-WhoseMyTG-Upstream": `${up.name} ${r.model}` });
      last = r;
      // A broken request (bad JSON etc.) won't fix itself on another provider, except Groq's JSON validation hiccups.
      if (r.status === 400 && !/json_validate_failed|response_format|context|too large|tokens/i.test(r.text)) break;
    }
    const res = reply(last.status === 401 || last.status === 403 ? 502 : last.status, last.text, origin);
    if (last.retry) res.headers.set("Retry-After", last.retry);
    return res;
  },
};

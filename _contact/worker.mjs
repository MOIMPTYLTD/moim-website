const origin = 'https://www.moim.com.au';
const subjects = {
  general: 'General Enquiry', support: 'App Support',
  business: 'Business Listing Enquiry', partnership: 'Association and Partnership Enquiry'
};
const headers = {
  'Access-Control-Allow-Origin': origin,
  'Access-Control-Allow-Methods': 'POST',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Cache-Control': 'no-store',
  'Vary': 'Origin'
};
const reply = status => Response.json({ accepted: status === 202 }, { status, headers });
const diagnostic = (stage, fields = {}) => {
  try { console.log(JSON.stringify({ event: 'contact_delivery', stage, ...fields })); } catch (_) {}
};
const providerCode = error => {
  const code = error && typeof error.code === 'string' ? error.code : '';
  if (/^[A-Z0-9_.-]{1,80}$/.test(code)) return code;
  const name = error && typeof error.name === 'string' ? error.name : '';
  return /^[A-Za-z0-9_.-]{1,40}$/.test(name) ? name : 'unknown';
};
async function fetchWithTimeout(input, init, milliseconds = 8000) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error('turnstile_timeout')), milliseconds);
  });
  try {
    return await Promise.race([fetch(input, init), timeout]);
  } finally {
    clearTimeout(timer);
  }
}

async function readForm(request) {
  if (!request.body || Number(request.headers.get('Content-Length')) > 12288) return;
  const reader = request.body.getReader();
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let size = 0, raw = '';
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > 12288) {
      await reader.cancel();
      return;
    }
    raw += decoder.decode(value, { stream: true });
  }
  const data = JSON.parse(raw + decoder.decode());
  const limits = { topic: 20, name: 80, email: 150, message: 1000, token: 2048 };
  if (!data || Object.keys(data).length !== 5) return;
  for (const [field, max] of Object.entries(limits)) {
    if (typeof data[field] !== 'string' || data[field].length > max) return;
  }
  if (!Object.hasOwn(subjects, data.topic) || !data.message.trim() ||
      /[\x00-\x1f\x7f]/.test(data.name) || !/^\S+$/.test(data.token) ||
      !/^[a-zA-Z0-9_+.-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/.test(data.email)) return;
  return data;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const host = /^moim-website-contact\.([a-z0-9-]+\.workers\.dev)$/.exec(url.hostname);
    if (!host || url.protocol !== 'https:' || url.pathname !== '/contact' || url.search) return reply(404);
    if (request.headers.get('Origin') !== origin) return reply(403);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    if (request.method !== 'POST') return reply(405);
    if (request.headers.get('Content-Type')?.split(';')[0] !== 'application/json') return reply(415);
    const ip = request.headers.get('CF-Connecting-IP');
    if (!ip || !env.TURNSTILE_SECRET) {
      diagnostic('configuration_missing');
      return reply(503);
    }
    let currentStage = 'source_rate_limit';
    try {
      if (!(await env.SOURCE.limit({ key: ip })).success) {
        diagnostic('source_rate_limited');
        return reply(429);
      }
      currentStage = 'parse_request';
      const data = await readForm(request).catch(() => null);
      if (!data) return reply(400);
      currentStage = 'turnstile_fetch';
      const result = await fetchWithTimeout('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
        method: 'POST', redirect: 'manual',
        body: new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: data.token, remoteip: ip })
      }, 8000);
      if (!result.ok) {
        diagnostic('turnstile_http_error', { status: result.status });
        return reply(503);
      }
      currentStage = 'turnstile_response';
      const check = await result.json();
      const errorCodes = Array.isArray(check['error-codes'])
        ? check['error-codes'].filter(code => typeof code === 'string' && /^[A-Za-z0-9_.-]{1,80}$/.test(code)).slice(0, 8)
        : [];
      diagnostic('turnstile_result', {
        success: check.success === true,
        hostname: typeof check.hostname === 'string' ? check.hostname : '',
        action: typeof check.action === 'string' ? check.action : '',
        errorCodes
      });
      if (check.success !== true || check.hostname !== 'www.moim.com.au' ||
          check.action !== 'moim_contact') return reply(403);
      // Edge limits are per location. Siteverify also rejects reused challenges.
      currentStage = 'replay_limit';
      const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(data.token));
      const key = Array.from(new Uint8Array(digest), n => n.toString(16).padStart(2, '0')).join('');
      if (!(await env.REPLAY.limit({ key })).success ||
          !(await env.BURST.limit({ key: 'moim-contact' })).success) {
        diagnostic('delivery_rate_limited');
        return reply(429);
      }
      currentStage = 'email_send';
      let receipt;
      try {
        receipt = await env.EMAIL.send({
          from: 'contact@' + host[1], to: 'office@moim.com.au', replyTo: data.email,
          subject: 'MOIM ' + subjects[data.topic],
          text: [data.message.trim(), '', 'Name: ' + (data.name.trim() || '—'), 'Reply email: ' + data.email].join('\n')
        });
      } catch (error) {
        diagnostic('email_provider_error', { code: providerCode(error) });
        return reply(503);
      }
      const accepted = typeof receipt?.messageId === 'string' && receipt.messageId.length > 0;
      diagnostic('email_provider_result', { accepted });
      if (!accepted) diagnostic('email_provider_empty_receipt');
      return reply(accepted ? 202 : 503);
    } catch (error) {
      diagnostic('unexpected_error', { stage: currentStage, code: providerCode(error) });
      return reply(503);
    }
  }
};

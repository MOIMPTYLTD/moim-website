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
    if (!ip || !env.TURNSTILE_SECRET) return reply(503);
    try {
      if (!(await env.SOURCE.limit({ key: ip })).success) return reply(429);
      const data = await readForm(request).catch(() => null);
      if (!data) return reply(400);
      const result = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
        method: 'POST', redirect: 'error', signal: AbortSignal.timeout(8000),
        body: new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: data.token, remoteip: ip })
      });
      if (!result.ok) return reply(503);
      const check = await result.json();
      if (check.success !== true || check.hostname !== 'www.moim.com.au' ||
          check.action !== 'moim_contact') return reply(403);
      // Edge limits are per location. Siteverify also rejects reused challenges.
      const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(data.token));
      const key = Array.from(new Uint8Array(digest), n => n.toString(16).padStart(2, '0')).join('');
      if (!(await env.REPLAY.limit({ key })).success ||
          !(await env.BURST.limit({ key: 'moim-contact' })).success) return reply(429);
      const receipt = await env.EMAIL.send({
        from: 'contact@' + host[1], to: 'office@moim.com.au', replyTo: data.email,
        subject: 'MOIM ' + subjects[data.topic],
        text: [data.message.trim(), '', 'Name: ' + (data.name.trim() || '—'), 'Reply email: ' + data.email].join('\n')
      });
      return reply(receipt?.messageId ? 202 : 503);
    } catch {
      return reply(503);
    }
  }
};

import { test } from 'node:test';
import assert from 'node:assert/strict';
import worker from '../_contact/worker.mjs';

const valid = { topic: 'general', name: 'QA', email: 'qa@example.invalid', message: '문의 & test', token: 'synthetic' };
const origin = 'https://www.moim.com.au';
const allowed = { limit: async () => ({ success: true }) };
const denied = { limit: async () => ({ success: false }) };
async function exercise(t, { data = valid, env = {}, headers = {}, method = 'POST', check = {}, result = { messageId: 'stub' } } = {}) {
  const mail = [];
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url, 'https://challenges.cloudflare.com/turnstile/v0/siteverify');
    assert.equal(options.body.get('response'), valid.token);
    return Response.json({ success: true, hostname: 'www.moim.com.au', action: 'moim_contact', ...check });
  });
  const request = new Request('https://moim-website-contact.example.workers.dev/contact', {
    method, headers: { Origin: origin, 'CF-Connecting-IP': '192.0.2.1', 'Content-Type': 'application/json', ...headers },
    body: method === 'POST' ? JSON.stringify(data) : undefined
  });
  const response = await worker.fetch(request, {
    SOURCE: allowed, BURST: allowed, REPLAY: allowed, TURNSTILE_SECRET: 'unit-test',
    EMAIL: { send: async msg => { mail.push(msg); return result; } }, ...env
  });
  return { response, mail };
}
for (const [label, opts, status] of [
  ['preflight', { method: 'OPTIONS' }, 204],
  ['method', { method: 'GET' }, 405],
  ['origin', { headers: { Origin: 'https://example.org' } }, 403],
  ['content type', { headers: { 'Content-Type': 'text/plain' } }, 415],
  ['recipient override', { data: { ...valid, to: 'other@example.invalid' } }, 400],
  ['header injection', { data: { ...valid, email: 'a@b.com\r\nBcc: x@y.com' } }, 400],
  ['sensitive topic', { data: { ...valid, topic: 'privacy' } }, 400],
  ['size', { data: { ...valid, message: 'a'.repeat(13000) } }, 400],
  ['blank', { data: { ...valid, message: ' ' } }, 400],
  ['missing secret', { env: { TURNSTILE_SECRET: '' } }, 503],
  ['source limit', { env: { SOURCE: denied } }, 429],
  ['burst limit', { env: { BURST: denied } }, 429],
  ['token replay', { env: { REPLAY: denied } }, 429],
  ['token rejected', { check: { success: false } }, 403],
  ['wrong hostname', { check: { hostname: 'example.org' } }, 403],
  ['wrong action', { check: { action: 'other' } }, 403],
  ['provider error', { env: { EMAIL: { send: async () => { throw Error(); } } } }, 503]
]) test(label, async t => {
  const { response, mail } = await exercise(t, opts);
  assert.equal(response.status, status);
  assert.equal(mail.length, 0);
  assert.equal(response.headers.get('Access-Control-Allow-Origin'), origin);
});
test('missing acceptance ID', async t => {
  assert.equal((await exercise(t, { result: {} })).response.status, 503);
});
for (const topic of ['general','support','business','partnership']) test(topic, async t => {
  const { response, mail } = await exercise(t, { data: { ...valid, topic } });
  assert.equal(response.status, 202);
  assert.equal(mail.length, 1);
  assert.equal(mail[0].to, 'office@moim.com.au');
  assert.equal(mail[0].from, 'contact@example.workers.dev');
  assert.equal(mail[0].replyTo, valid.email);
  assert.ok(mail[0].text.includes(valid.message));
  assert.ok(!mail[0].text.includes(valid.token));
});

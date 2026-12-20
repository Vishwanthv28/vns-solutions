import test from 'node:test';
import assert from 'node:assert/strict';
import { createContactHandler } from '../api/contact.js';

const base = { name: 'Priya Sharma', email: 'priya@example.com', phone: '+91 90000 00000', business: 'Bloom Dental Clinic', message: 'We need a clear website with appointment enquiries.' };
const env = { RESEND_API_KEY: 'test' };
const makeResponse = () => ({ code: 200, headers: {}, setHeader(key, value) { this.headers[key] = value; }, status(code) { this.code = code; return this; }, json(value) { this.data = value; return this; } });
async function call(body, options = {}, request = {}) {
  const response = makeResponse();
  await createContactHandler(options)({ method: 'POST', headers: { host: 'vns.example', origin: 'https://vns.example' }, body, ...request }, response);
  return response;
}

test('contact requests collect only contact details and ignore old project fields', async () => {
  for (const requestType of [undefined, 'discovery-call']) {
    let email;
    const { message, ...details } = base;
    const response = await call({ ...details, requestType, budget: 'private-budget', message: 'private-project', service: 'old-service', timeline: 'old-timeline', projectUrl: 'old-link' }, {
      env, fetchImpl: async (url, request) => {
        assert.equal(url, 'https://api.resend.com/emails');
        email = JSON.parse(request.body);
        return { ok: true };
      },
    });
    assert.equal(response.code, 200);
    assert.equal(response.data.ok, true);
    assert.equal(email.reply_to, base.email);
    assert.equal(email.subject, `Discovery call request from ${base.name}`);
    for (const value of Object.values(details)) assert.ok(email.text.includes(value));
    for (const absent of ['budget', 'pricing', 'Project goal:', 'Requested service:', 'Website / social link:', 'private-project', 'old-service', 'old-timeline', 'old-link']) assert.ok(!email.text.includes(absent));
  }
});

test('call requests still validate contact details and reject unknown request types', async () => {
  const options = { env, fetchImpl: () => assert.fail('Invalid call request must not be sent') };
  const { message, ...details } = base;
  assert.equal((await call({ ...details, requestType: 'discovery-call', phone: '' }, options)).code, 400);
  assert.equal((await call({ ...base, requestType: 'unrecognized' }, options)).code, 400);
});

test('malformed JSON, missing required fields and foreign origins do not send emails', async () => {
  const options = { env, fetchImpl: () => assert.fail('Rejected request must not call the email provider') };
  for (const body of ['{broken', 'null', '[]', { ...base, email: 'invalid' }, { ...base, business: '' }]) assert.equal((await call(body, options)).code, 400);
  assert.equal((await call(base, options, { headers: { host: 'vns.example', origin: 'https://another.example' } })).code, 403);
  assert.equal((await call(base, options, { headers: { host: 'vns.example', origin: 'invalid' } })).code, 400);
});

test('missing email setup never reports that an enquiry was sent', async () => {
  const response = await call(base, { env: {}, fetchImpl: () => assert.fail('No provider call without configuration') });
  assert.equal(response.code, 503);
  assert.notEqual(response.data.ok, true);
});

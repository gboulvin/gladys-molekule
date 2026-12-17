import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MolekuleClient, MolekuleError, normalizePurifier } from '../src/molekule.js';

const json = (status, body) => ({ ok: status < 400, status, json: async () => body });

function clientWith(handler) {
  const calls = [];
  const fetch = async (url, init) => {
    calls.push({ url, init });
    return handler(url, init, calls);
  };
  return { calls, client: new MolekuleClient({ email: 'a@b.c', password: 'pw' }, { fetch }) };
}

test('normalizePurifier reads defensively and skips what is absent', () => {
  assert.equal(normalizePurifier({}), null);
  const p = normalizePurifier({
    serialNumber: 'S1',
    name: 'Salon',
    online: true,
    mode: 'manual',
    fanspeed: 9,
    pecoFilterLife: 142,
  });
  assert.deepEqual(p, {
    serial: 'S1',
    name: 'Salon',
    model: undefined,
    online: true,
    on: true,
    fanSpeed: 6,
    filterLife: 100,
  });
  const bare = normalizePurifier({ serialNumber: 'S2' });
  assert.equal(bare.on, undefined);
  assert.equal(bare.fanSpeed, undefined);
  assert.equal(bare.filterLife, undefined);
  assert.equal(normalizePurifier({ serialNumber: 'S3', mode: 'off' }).on, false);
});

test('the client logs in once, lists and commands the purifiers', async () => {
  const { client, calls } = clientWith((url) => {
    if (url.includes('cognito')) {
      return json(200, { AuthenticationResult: { IdToken: 'tok', ExpiresIn: 3600 } });
    }
    return json(200, [{ serialNumber: 'S1', mode: 'off' }]);
  });
  const list = await client.listPurifiers();
  assert.equal(list[0].on, false);
  await client.setPower('S1', true);
  await client.setFanSpeed('S1', 4);
  assert.equal(calls.filter((c) => c.url.includes('cognito')).length, 1);
  const power = calls.find((c) => c.url.endsWith('/actions/set-power-status'));
  assert.deepEqual(JSON.parse(power.init.body), { status: 'on' });
  assert.equal(power.init.headers.Authorization, 'tok');
  const fan = calls.find((c) => c.url.endsWith('/actions/set-fan-speed'));
  assert.deepEqual(JSON.parse(fan.init.body), { fanSpeed: 4 });
});

test('a refused login is an auth error that never leaks the password', async () => {
  const { client } = clientWith(() => json(400, { message: 'NotAuthorized' }));
  await assert.rejects(client.listPurifiers(), (err) => {
    assert.ok(err instanceof MolekuleError);
    assert.equal(err.code, 'auth');
    assert.ok(!err.message.includes('pw'));
    return true;
  });
});

test('an unreachable cloud is a network error', async () => {
  const client = new MolekuleClient(
    { email: 'a@b.c', password: 'pw' },
    {
      fetch: async () => {
        throw new Error('ECONNRESET');
      },
    },
  );
  await assert.rejects(client.listPurifiers(), { code: 'network' });
});

test('a 401 on the API logs in again once', async () => {
  let apiCalls = 0;
  const { client, calls } = clientWith((url) => {
    if (url.includes('cognito')) {
      return json(200, { AuthenticationResult: { IdToken: 't', ExpiresIn: 3600 } });
    }
    apiCalls += 1;
    return apiCalls === 1 ? json(401, {}) : json(200, { devices: [] });
  });
  assert.deepEqual(await client.listPurifiers(), []);
  assert.equal(calls.filter((c) => c.url.includes('cognito')).length, 2);
});

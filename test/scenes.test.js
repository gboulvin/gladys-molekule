import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { setup } from './helpers.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);
const outputsOf = (key) =>
  manifest.scene_actions.find((a) => a.key === key).outputs.map((o) => o.key);

async function ready() {
  const ctx = setup();
  const [device] = await ctx.service.discover();
  return { ...ctx, device: device.external_id };
}

test('set_power sends the command and returns the declared output', async () => {
  const { gladys, client, service, device } = await ready();
  const out = await SCENE_ACTIONS.set_power(gladys, { service, fields: { device, power: 'off' } });
  assert.deepEqual(out, { on: false });
  assert.deepEqual(client.calls, [['power', 'SN1', false]]);
  assert.deepEqual(Object.keys(out), outputsOf('set_power'));
});

test('set_fan_speed sends the speed and rejects an out-of-range one', async () => {
  const { gladys, client, service, device } = await ready();
  const out = await SCENE_ACTIONS.set_fan_speed(gladys, { service, fields: { device, speed: 6 } });
  assert.deepEqual(out, { speed: 6 });
  assert.deepEqual(client.calls, [['fan', 'SN1', 6]]);
  assert.deepEqual(Object.keys(out), outputsOf('set_fan_speed'));
  await assert.rejects(
    SCENE_ACTIONS.set_fan_speed(gladys, { service, fields: { device, speed: 0 } }),
    { code: 'range' },
  );
});

test('refresh reads the cloud and returns the count', async () => {
  const { gladys, service } = await ready();
  const out = await SCENE_ACTIONS.refresh(gladys, { service });
  assert.deepEqual(out, { count: 1 });
  assert.deepEqual(Object.keys(out), outputsOf('refresh'));
});

test('the data of a trigger only carries declared keys', async () => {
  const { gladys, state, service } = await ready();
  state.purifiers = [{ ...state.purifiers[0], filterLife: 5, online: false }];
  await service.refresh();
  assert.equal(gladys.fake.sceneEvents.length, 2);
  for (const { key, data } of gladys.fake.sceneEvents) {
    const trigger = manifest.scene_triggers.find((t) => t.key === key);
    const declared = [...trigger.fields, ...trigger.variables].map((f) => f.key);
    for (const k of Object.keys(data)) {
      assert.ok(declared.includes(k), `${key}: data.${k} is not declared`);
    }
  }
});

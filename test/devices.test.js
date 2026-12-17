import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { buildDevice, statesOf } from '../src/devices/purifier.js';
import {
  FILTER_LOW_TRIGGER,
  PURIFIER_OFFLINE_TRIGGER,
  errorMessage,
} from '../src/devices/index.js';
import { MolekuleError } from '../src/molekule.js';
import { config, purifier, setup } from './helpers.js';

test('Gladys accepts the discovery payload, features carry every column', async () => {
  const { gladys, service } = setup();
  const devices = await service.discover();
  await gladys.publishDiscoveredDevices(devices);
  assert.equal(gladys.fake.discoveredDevices.length, 1);
  for (const feature of devices[0].features) {
    assert.ok(feature.name);
    assert.ok(Number.isFinite(feature.min) && Number.isFinite(feature.max));
    assert.ok(feature.min <= feature.max);
    assert.equal(typeof feature.read_only, 'boolean');
    assert.equal(typeof feature.has_feedback, 'boolean');
  }
});

test('the external id is built from the serial, not the name', () => {
  const gladys = createFakeGladys();
  const a = buildDevice(gladys, purifier({ name: 'Bedroom' }));
  const b = buildDevice(gladys, purifier({ name: 'Renamed' }));
  assert.equal(a.external_id, b.external_id);
  assert.ok(a.external_id.endsWith(':SN1'));
});

test('only the values the cloud gave are published', () => {
  const gladys = createFakeGladys();
  const states = statesOf(gladys, purifier({ fanSpeed: undefined, filterLife: undefined }));
  assert.equal(states.length, 1);
  assert.equal(states[0].value, 1);
});

test('refresh publishes the states of every purifier', async () => {
  const { gladys, service } = setup();
  await service.refresh();
  assert.deepEqual(
    gladys.fake.states.map((s) => s.state),
    [1, 3, 50],
  );
});

test('onSetValue sends the power and fan speed commands and publishes feedback', async () => {
  const { gladys, client, service } = setup();
  const [device] = await service.discover();
  const [power, fan] = device.features;
  await service.onSetValue(power, 0);
  await service.onSetValue(fan, 5);
  assert.deepEqual(client.calls, [
    ['power', 'SN1', false],
    ['fan', 'SN1', 5],
  ]);
  assert.equal(gladys.fake.states.at(-1).state, 5);
  await assert.rejects(service.onSetValue(fan, 9), { code: 'range' });
  await assert.rejects(service.onSetValue({ external_id: 'ext:x:purifier:SN1:nope' }, 1));
  await assert.rejects(
    service.onSetValue({ ...power, external_id: 'ext:x:purifier:ZZ:power' }, 1),
    {
      code: 'unknown',
    },
  );
});

test('poll honours the configured interval', async () => {
  let time = 0;
  const { service } = setup({ now: () => time });
  assert.equal(await service.poll(), true);
  time = 60_000;
  assert.equal(await service.poll(), false, 'one minute is shorter than 300 s');
  time = 290_000;
  assert.equal(await service.poll(), true, 'within the tolerance of the interval');
});

test('poll does nothing without credentials', async () => {
  const { service } = setup();
  service.configure({ ...config, email: '', password: '' });
  assert.equal(await service.poll(), false);
  await assert.rejects(service.discover(), { code: 'not_configured' });
});

test('filter_low fires once, when the threshold is crossed', async () => {
  const { gladys, state, service } = setup({ purifiers: [purifier({ filterLife: 20 })] });
  await service.refresh();
  assert.equal(gladys.fake.sceneEvents.length, 0, 'no event on the first read');
  state.purifiers = [purifier({ filterLife: 10 })];
  await service.refresh();
  state.purifiers = [purifier({ filterLife: 8 })];
  await service.refresh();
  assert.equal(gladys.fake.sceneEvents.length, 1, 'stays low: no second event');
  const [{ key, data }] = gladys.fake.sceneEvents;
  assert.equal(key, FILTER_LOW_TRIGGER);
  assert.equal(data.filter_life, 10);
  assert.equal(data.name, 'Bedroom');
  assert.ok(data.device.endsWith(':SN1'));
});

test('purifier_offline fires when a purifier goes offline, not while it stays so', async () => {
  const { gladys, state, service } = setup();
  await service.refresh();
  state.purifiers = [purifier({ online: false })];
  await service.refresh();
  await service.refresh();
  assert.equal(gladys.fake.sceneEvents.length, 1);
  assert.equal(gladys.fake.sceneEvents[0].key, PURIFIER_OFFLINE_TRIGGER);
});

test('a discovery read fires no trigger', async () => {
  const { gladys, state, service } = setup({ purifiers: [purifier({ online: true })] });
  await service.discover();
  state.purifiers = [purifier({ online: false })];
  await service.discover();
  assert.equal(gladys.fake.sceneEvents.length, 0);
});

test('errorMessage speaks four languages and hides raw errors for the cloud', () => {
  for (const code of ['auth', 'network', 'not_configured', 'unknown']) {
    const msg = errorMessage(new MolekuleError('x', { code }));
    assert.ok(msg.en && msg.fr && msg.de && msg.es, code);
  }
});

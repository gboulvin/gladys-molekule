import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { PURIFIERS_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';
import { purifier, setup } from './helpers.js';

const widget = WIDGETS[PURIFIERS_WIDGET];

test('the widget content is valid, with live tiles on published features', async () => {
  const { gladys, service } = setup({
    purifiers: [purifier(), purifier({ serial: 'SN2', online: false })],
  });
  const devices = await service.discover();
  const content = await widget.get(gladys, { service });
  assert.deepEqual(validateWidgetContent(content), []);
  const featureIds = new Set(devices.flatMap((d) => d.features.map((f) => f.external_id)));
  const tiles = content.components.filter((c) => c.device_feature);
  assert.equal(tiles.length, 4);
  for (const tile of tiles) {
    assert.ok(featureIds.has(tile.device_feature));
  }
  const status = content.components.find((c) => c.type === 'status');
  assert.deepEqual(
    status.items.map((i) => i.color),
    ['success', 'danger'],
  );
});

test('the widget with no purifier says so, and is valid', async () => {
  const { gladys, service } = setup({ purifiers: [] });
  const content = await widget.get(gladys, { service });
  assert.deepEqual(validateWidgetContent(content), []);
  assert.equal(content.components[0].type, 'text');
});

test('the refresh button reads the cloud and answers a short toast', async () => {
  const { gladys, service } = setup();
  const content = await widget.get(gladys, { service });
  const { action } = content.components.find((c) => c.type === 'button');
  const toast = await widget.action(gladys, { actionKey: action.key, params: {}, service });
  assert.ok(toast.en && toast.en.length <= 200);
  assert.equal(gladys.fake.states.length, 3);
});

test('a failing refresh and an unknown action fail the widget action', async () => {
  const { gladys, service } = setup();
  service.client.listPurifiers = async () => {
    throw new Error('boom');
  };
  await assert.rejects(widget.action(gladys, { actionKey: 'refresh', params: {}, service }));
  await assert.rejects(
    widget.action(gladys, { actionKey: 'nope', params: {}, service }),
    /Unknown widget action/,
  );
});

test('refreshWidgets nudges every widget', () => {
  const fresh = createFakeGladys();
  refreshWidgets(fresh);
  assert.deepEqual(fresh.fake.widgetRefreshes, Object.keys(WIDGETS));
});

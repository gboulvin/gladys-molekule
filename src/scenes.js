// -----------------------------------------------------------------------------
// Scene actions (manifest `scene_actions`), keyed by the same `key`. Fields
// arrive resolved and validated by the core; a `"source": "devices"` field is
// a device external_id. Throwing fails THIS action only. Scene TRIGGERS are
// fired by the service (src/devices/index.js) when a state crosses a threshold.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';

const logger = createLogger({ name: 'scenes' });

export const SCENE_ACTIONS = {
  async set_power(gladys, { service, fields }) {
    logger.info(`Scene action set_power <- ${fields.device} ${fields.power}`);
    await service.setPower(fields.device, fields.power === 'on');
    return { on: fields.power === 'on' };
  },

  async set_fan_speed(gladys, { service, fields }) {
    logger.info(`Scene action set_fan_speed <- ${fields.device} ${fields.speed}`);
    const purifier = await service.setFanSpeed(fields.device, fields.speed);
    return { speed: purifier.fanSpeed };
  },

  async refresh(gladys, { service }) {
    logger.info('Scene action refresh');
    const purifiers = await service.refresh();
    return { count: purifiers.length };
  },
};

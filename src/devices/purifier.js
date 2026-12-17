// -----------------------------------------------------------------------------
// Device type: Molekule air purifier. One Gladys device per purifier of the
// account, with three features: power (switch), fan speed (1 to 6) and the
// remaining filter life (read only).
// -----------------------------------------------------------------------------

import {
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_FEATURE_UNITS,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';
import { FAN_SPEED_MAX, FAN_SPEED_MIN } from '../molekule.js';

export const DEVICE_TYPE = 'purifier';

// Feature keys are stored in the external ids: never rename them.
export const FEATURE = { POWER: 'power', FAN_SPEED: 'fan-speed', FILTER: 'filter-life' };

// The unique id Molekule gives the purifier is its serial number, never its label.
export function purifierIds(gladys, serial) {
  return gladys.externalIds(DEVICE_TYPE, serial);
}

/** Discovery payload of one purifier. */
export function buildDevice(gladys, purifier) {
  const ids = purifierIds(gladys, purifier.serial);
  return {
    name: purifier.name,
    external_id: ids.device,
    // Gladys polls every minute; the configured interval is applied by skipping.
    poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
    features: [
      {
        name: 'Power',
        external_id: ids.feature(FEATURE.POWER),
        category: DEVICE_FEATURE_CATEGORIES.SWITCH,
        type: DEVICE_FEATURE_TYPES.SWITCH.BINARY,
        min: 0,
        max: 1,
        read_only: false,
        has_feedback: true,
        keep_history: true,
      },
      {
        name: 'Fan speed',
        external_id: ids.feature(FEATURE.FAN_SPEED),
        category: DEVICE_FEATURE_CATEGORIES.FAN,
        type: DEVICE_FEATURE_TYPES.FAN.SPEED,
        min: FAN_SPEED_MIN,
        max: FAN_SPEED_MAX,
        read_only: false,
        has_feedback: true,
        keep_history: true,
      },
      {
        name: 'Filter life remaining',
        external_id: ids.feature(FEATURE.FILTER),
        category: DEVICE_FEATURE_CATEGORIES.HEPA_FILTER_MONITORING,
        type: DEVICE_FEATURE_TYPES.FILTER_MONITORING.FILTER_LIFE_REMAINING,
        unit: DEVICE_FEATURE_UNITS.PERCENT,
        min: 0,
        max: 100,
        read_only: true,
        has_feedback: false,
        keep_history: true,
      },
    ],
  };
}

/** The states to publish for a purifier: only the values the cloud gave. */
export function statesOf(gladys, purifier) {
  const ids = purifierIds(gladys, purifier.serial);
  const states = [];
  if (purifier.on !== undefined) {
    states.push({ feature: ids.feature(FEATURE.POWER), value: purifier.on ? 1 : 0 });
  }
  if (purifier.fanSpeed !== undefined) {
    states.push({ feature: ids.feature(FEATURE.FAN_SPEED), value: purifier.fanSpeed });
  }
  if (purifier.filterLife !== undefined) {
    states.push({ feature: ids.feature(FEATURE.FILTER), value: purifier.filterLife });
  }
  return states;
}

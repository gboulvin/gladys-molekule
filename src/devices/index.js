// -----------------------------------------------------------------------------
// Purifier service: the link between the Molekule cloud and Gladys.
//
// It keeps the last known state of every purifier of the account, publishes
// it, runs the commands, and fires the scene triggers when a state crosses a
// threshold. index.js, the scene actions and the widget all go through it.
// -----------------------------------------------------------------------------

import { createLogger, DEVICE_POLL_FREQUENCIES } from '@gladysassistant/integration-sdk';
import { hasCredentials } from '../config.js';
import { message } from '../i18n.js';
import { FAN_SPEED_MAX, FAN_SPEED_MIN, MolekuleClient, MolekuleError } from '../molekule.js';
import { FEATURE, buildDevice, purifierIds, statesOf } from './purifier.js';

const logger = createLogger({ name: 'purifiers' });

// Scene trigger keys, as declared in the manifest `scene_triggers`.
export const FILTER_LOW_TRIGGER = 'filter_low';
export const PURIFIER_OFFLINE_TRIGGER = 'purifier_offline';
export const SCENE_TRIGGER_KEYS = [FILTER_LOW_TRIGGER, PURIFIER_OFFLINE_TRIGGER];

// Gladys' poll ticks drift by a few milliseconds: a read due within the next
// half-minute runs now, so a 300 s interval does not slip to 360 s.
const POLL_TOLERANCE_MS = DEVICE_POLL_FREQUENCIES.EVERY_MINUTES / 2;

/** Message (multi-language) of an error, safe to show to the user. */
export function errorMessage(err) {
  if (err instanceof MolekuleError) {
    if (err.code === 'auth') {
      return message('loginFailed');
    }
    if (err.code === 'not_configured') {
      return message('notConfigured');
    }
    if (err.code === 'unknown') {
      return message('unknownPurifier');
    }
    return message('cloudError');
  }
  return {
    en: String(err.message),
    fr: String(err.message),
    de: String(err.message),
    es: String(err.message),
  };
}

export class PurifierService {
  /**
   * @param {object} gladys the SDK instance
   * @param {{ createClient?: (config) => object, now?: () => number }} [deps]
   */
  constructor(
    gladys,
    { createClient = (config) => new MolekuleClient(config), now = Date.now } = {},
  ) {
    this.gladys = gladys;
    this.createClient = createClient;
    this.now = now;
    this.client = null;
    this.credentialsKey = '';
    this.config = null;
    // serial -> last known purifier
    this.purifiers = new Map();
    this.lastRead = undefined;
  }

  /** Apply a (new) config: a new client is built when the credentials change. */
  configure(config) {
    this.config = config;
    const key = `${config.email}\n${config.password}`;
    if (key !== this.credentialsKey) {
      this.credentialsKey = key;
      this.client = hasCredentials(config) ? this.createClient(config) : null;
      this.purifiers = new Map();
      this.lastRead = undefined;
    }
  }

  requireClient() {
    if (!this.client) {
      throw new MolekuleError('Not configured.', { code: 'not_configured' });
    }
    return this.client;
  }

  /** The purifiers last read, as an array. */
  list() {
    return [...this.purifiers.values()];
  }

  /** Find a purifier from a device external_id (or a feature external_id). */
  findByExternalId(externalId) {
    return this.list().find((purifier) => {
      const ids = purifierIds(this.gladys, purifier.serial);
      return externalId === ids.device || externalId?.startsWith(`${ids.device}:`);
    });
  }

  /** Discovery payload: reads the cloud. */
  async discover() {
    await this.refresh({ trigger: false });
    return this.list().map((purifier) => buildDevice(this.gladys, purifier));
  }

  /**
   * Read the cloud, publish the states and fire the triggers that were
   * crossed since the previous read.
   */
  async refresh({ trigger = true } = {}) {
    const fresh = await this.requireClient().listPurifiers();
    const previous = this.purifiers;
    this.purifiers = new Map(fresh.map((purifier) => [purifier.serial, purifier]));
    this.lastRead = this.now();
    for (const purifier of fresh) {
      for (const state of statesOf(this.gladys, purifier)) {
        await this.gladys.publishState(state.feature, state.value);
      }
      if (trigger) {
        await this.fireTriggers(previous.get(purifier.serial), purifier);
      }
    }
    return fresh;
  }

  /** Poll from Gladys: honours the configured interval. Resolves true if read. */
  async poll() {
    const interval = this.config.poll_frequency * 1000 - POLL_TOLERANCE_MS;
    if (!this.client || (this.lastRead !== undefined && this.now() - this.lastRead < interval)) {
      return false;
    }
    await this.refresh();
    return true;
  }

  // A trigger fires once, when the value CROSSES its threshold between two
  // reads: never on the first read, never again while it stays low/offline.
  async fireTriggers(before, after) {
    if (!before) {
      return;
    }
    const device = purifierIds(this.gladys, after.serial).device;
    const threshold = this.config.filter_low_threshold;
    if (
      before.filterLife !== undefined &&
      after.filterLife !== undefined &&
      before.filterLife > threshold &&
      after.filterLife <= threshold
    ) {
      await this.gladys.publishSceneEvent(FILTER_LOW_TRIGGER, {
        device,
        name: after.name,
        filter_life: after.filterLife,
      });
    }
    if (before.online === true && after.online === false) {
      await this.gladys.publishSceneEvent(PURIFIER_OFFLINE_TRIGGER, { device, name: after.name });
    }
  }

  async withPurifier(externalId, action) {
    const client = this.requireClient();
    const purifier = this.findByExternalId(externalId);
    if (!purifier) {
      throw new MolekuleError('Unknown purifier.', { code: 'unknown' });
    }
    await action(client, purifier);
    return purifier;
  }

  async setPower(externalId, on) {
    const purifier = await this.withPurifier(externalId, (client, p) =>
      client.setPower(p.serial, on),
    );
    purifier.on = on;
    await this.gladys.publishState(
      purifierIds(this.gladys, purifier.serial).feature(FEATURE.POWER),
      on ? 1 : 0,
    );
    return purifier;
  }

  async setFanSpeed(externalId, speed) {
    const value = Math.round(Number(speed));
    if (!Number.isFinite(value) || value < FAN_SPEED_MIN || value > FAN_SPEED_MAX) {
      throw new MolekuleError(`The fan speed goes from ${FAN_SPEED_MIN} to ${FAN_SPEED_MAX}.`, {
        code: 'range',
      });
    }
    const purifier = await this.withPurifier(externalId, (client, p) =>
      client.setFanSpeed(p.serial, value),
    );
    purifier.fanSpeed = value;
    await this.gladys.publishState(
      purifierIds(this.gladys, purifier.serial).feature(FEATURE.FAN_SPEED),
      value,
    );
    return purifier;
  }

  /** A command from Gladys on one feature. */
  async onSetValue(feature, value) {
    const externalId = feature.external_id;
    if (externalId.endsWith(`:${FEATURE.POWER}`)) {
      await this.setPower(externalId, value === 1);
    } else if (externalId.endsWith(`:${FEATURE.FAN_SPEED}`)) {
      await this.setFanSpeed(externalId, value);
    } else {
      throw new Error(`No command handler for ${externalId}`);
    }
  }

  /** Test the credentials: log in and count the purifiers. */
  async test() {
    const purifiers = await this.requireClient().listPurifiers();
    return purifiers.length;
  }

  warnFailure(err) {
    logger.warn(`Molekule request failed: ${err.message}`);
  }
}

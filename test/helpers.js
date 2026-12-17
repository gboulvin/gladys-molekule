import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { normalizeConfig } from '../src/config.js';
import { PurifierService } from '../src/devices/index.js';

export const config = normalizeConfig({ email: 'a@b.c', password: 'secret' });

/** Raw-normalized purifier as the client returns it. */
export const purifier = (overrides = {}) => ({
  serial: 'SN1',
  name: 'Bedroom',
  online: true,
  on: true,
  fanSpeed: 3,
  filterLife: 50,
  ...overrides,
});

/** A fake cloud client: `state.purifiers` is what the cloud answers. */
export function fakeClient(state) {
  const calls = [];
  return {
    calls,
    async listPurifiers() {
      return state.purifiers.map((p) => ({ ...p }));
    },
    async setPower(serial, on) {
      calls.push(['power', serial, on]);
    },
    async setFanSpeed(serial, speed) {
      calls.push(['fan', serial, speed]);
    },
  };
}

export function setup({ purifiers = [purifier()], now = () => 0, cfg = config } = {}) {
  const gladys = createFakeGladys();
  const state = { purifiers };
  const client = fakeClient(state);
  const service = new PurifierService(gladys, { createClient: () => client, now });
  service.configure(cfg);
  return { gladys, state, client, service };
}

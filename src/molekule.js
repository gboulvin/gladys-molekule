// -----------------------------------------------------------------------------
// Molekule cloud client. There is no local API: everything goes through the
// Molekule cloud (AWS Cognito for the login, a REST API for the purifiers).
//
// NOT VERIFIED against the real cloud (no account at development time): the
// Cognito client id, the endpoints and the response field names below are the
// ones known from the community clients and may need adjusting. Reading of the
// responses is defensive (see normalizePurifier): a missing value is skipped.
//
// The password is only sent to Cognito and never logged or written to disk;
// the tokens live in memory.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';

const logger = createLogger({ name: 'molekule' });

const COGNITO_URL = 'https://cognito-idp.us-east-1.amazonaws.com/';
const COGNITO_CLIENT_ID = '1ec4fa3oriciupg94ugoi84kkk';
const API_URL = 'https://api.molekule.com';
const REQUEST_TIMEOUT_MS = 10_000;
// Refresh the token a little before it really expires.
const TOKEN_MARGIN_MS = 60_000;

export const FAN_SPEED_MIN = 1;
export const FAN_SPEED_MAX = 6;

/** Error with a message safe to show to the user. */
export class MolekuleError extends Error {
  constructor(message, { code } = {}) {
    super(message);
    this.name = 'MolekuleError';
    this.code = code;
  }
}

function toPercent(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) {
    return undefined;
  }
  return Math.min(100, Math.max(0, Math.round(number)));
}

/**
 * Turn one raw purifier of the cloud into the shape the integration uses.
 * Every field is optional: an absent value stays `undefined` and is not
 * published.
 */
export function normalizePurifier(raw) {
  const serial = String(raw?.serialNumber ?? raw?.serial ?? '').trim();
  if (!serial) {
    return null;
  }
  const mode = typeof raw.mode === 'string' ? raw.mode.toLowerCase() : undefined;
  const speed = Number(raw.fanspeed ?? raw.fanSpeed);
  return {
    serial,
    name: String(raw.name || raw.model || `Molekule ${serial}`),
    model: raw.model ? String(raw.model) : undefined,
    online: typeof raw.online === 'boolean' ? raw.online : undefined,
    on: mode === undefined ? undefined : mode !== 'off',
    fanSpeed: Number.isFinite(speed)
      ? Math.min(FAN_SPEED_MAX, Math.max(FAN_SPEED_MIN, Math.round(speed)))
      : undefined,
    filterLife: toPercent(raw.pecoFilterLife ?? raw.filterLife),
  };
}

export class MolekuleClient {
  /**
   * @param {{ email: string, password: string }} credentials
   * @param {{ fetch?: typeof fetch, now?: () => number }} [deps] injected in tests
   */
  constructor({ email, password }, { fetch: fetchImpl = globalThis.fetch, now = Date.now } = {}) {
    this.email = email;
    this.password = password;
    this.fetch = fetchImpl;
    this.now = now;
    this.idToken = null;
    this.expiresAt = 0;
  }

  async request(url, init) {
    let response;
    try {
      response = await this.fetch(url, {
        ...init,
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
    } catch {
      throw new MolekuleError('The Molekule cloud is unreachable.', { code: 'network' });
    }
    return response;
  }

  async login() {
    const response = await this.request(COGNITO_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-amz-json-1.1',
        'X-Amz-Target': 'AWSCognitoIdentityProviderService.InitiateAuth',
      },
      body: JSON.stringify({
        AuthFlow: 'USER_PASSWORD_AUTH',
        ClientId: COGNITO_CLIENT_ID,
        AuthParameters: { USERNAME: this.email, PASSWORD: this.password },
      }),
    });
    const body = await response.json().catch(() => ({}));
    const result = body.AuthenticationResult;
    if (!response.ok || !result?.IdToken) {
      // A challenge (MFA, new password) cannot be answered here.
      const reason = body.ChallengeName
        ? `the account requires a "${body.ChallengeName}" step`
        : 'check the e-mail and the password';
      logger.warn(`Molekule login refused (HTTP ${response.status})`);
      throw new MolekuleError(`Molekule login failed: ${reason}.`, { code: 'auth' });
    }
    this.idToken = result.IdToken;
    this.expiresAt = this.now() + (Number(result.ExpiresIn) || 3600) * 1000;
  }

  async token() {
    if (!this.idToken || this.now() >= this.expiresAt - TOKEN_MARGIN_MS) {
      await this.login();
    }
    return this.idToken;
  }

  async api(path, { method = 'GET', body } = {}) {
    const call = async () =>
      this.request(`${API_URL}${path}`, {
        method,
        headers: { Authorization: await this.token(), 'Content-Type': 'application/json' },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
    let response = await call();
    if (response.status === 401) {
      // The token was revoked: log in again once.
      this.idToken = null;
      response = await call();
    }
    if (!response.ok) {
      throw new MolekuleError(`The Molekule cloud answered HTTP ${response.status}.`, {
        code: 'http',
      });
    }
    return response.json().catch(() => ({}));
  }

  /** Every purifier of the account, normalized. */
  async listPurifiers() {
    const body = await this.api('/users/me/devices');
    const list = Array.isArray(body) ? body : (body.content ?? body.devices ?? []);
    return list.map(normalizePurifier).filter(Boolean);
  }

  async setPower(serial, on) {
    await this.api(`/users/me/devices/${encodeURIComponent(serial)}/actions/set-power-status`, {
      method: 'POST',
      body: { status: on ? 'on' : 'off' },
    });
  }

  async setFanSpeed(serial, speed) {
    await this.api(`/users/me/devices/${encodeURIComponent(serial)}/actions/set-fan-speed`, {
      method: 'POST',
      body: { fanSpeed: speed },
    });
  }
}

// -----------------------------------------------------------------------------
// Integration configuration, filled in by the user from the manifest
// `config_schema`. This module gives the defaults and normalizes the received
// object, so the rest of the code never deals with `undefined`.
// -----------------------------------------------------------------------------

// Defaults: they MUST stay consistent with the `default` values of the manifest.
export const DEFAULT_CONFIG = {
  // Seconds between two reads of the Molekule cloud. Gladys polls at most once a
  // minute: slower intervals are applied by skipping polls.
  poll_frequency: 300,
  // The "filter low" scene trigger fires when the filter life drops to this
  // percentage (or below).
  filter_low_threshold: 10,
};

function toNumber(value, fallback) {
  const number = Number(value ?? fallback);
  return Number.isFinite(number) ? number : fallback;
}

/**
 * Merge the user config with the defaults.
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  return {
    ...DEFAULT_CONFIG,
    ...raw,
    email: typeof raw.email === 'string' ? raw.email.trim() : '',
    password: typeof raw.password === 'string' ? raw.password : '',
    // Config may arrive as strings from a form.
    poll_frequency: toNumber(raw.poll_frequency, DEFAULT_CONFIG.poll_frequency),
    filter_low_threshold: toNumber(raw.filter_low_threshold, DEFAULT_CONFIG.filter_low_threshold),
  };
}

/** True when the account credentials are filled in. */
export function hasCredentials(config) {
  return Boolean(config.email && config.password);
}

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_CONFIG, hasCredentials, normalizeConfig } from '../src/config.js';

test('normalizeConfig applies the defaults and the types', () => {
  const cfg = normalizeConfig({ email: ' a@b.c ', password: 'x', poll_frequency: '120' });
  assert.equal(cfg.email, 'a@b.c');
  assert.equal(cfg.poll_frequency, 120);
  assert.equal(cfg.filter_low_threshold, DEFAULT_CONFIG.filter_low_threshold);
  assert.equal(normalizeConfig({ poll_frequency: 'abc' }).poll_frequency, 300);
});

test('hasCredentials needs both the e-mail and the password', () => {
  assert.equal(hasCredentials(normalizeConfig()), false);
  assert.equal(hasCredentials(normalizeConfig({ email: 'a@b.c' })), false);
  assert.equal(hasCredentials(normalizeConfig({ email: 'a@b.c', password: 'x' })), true);
});

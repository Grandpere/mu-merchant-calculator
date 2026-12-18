import test from 'node:test';
import assert from 'node:assert/strict';
import { transactionTax } from '../src/data/wings.js';
import { dateFromDays, daysUntil, validDate } from '../src/domain/replenishment.js';
import { normalizeSettings } from '../src/storage/settings.js';

test('tax threshold includes 35000', () => {
  assert.equal(transactionTax(35000), 10);
  assert.equal(transactionTax(35001), 20);
});

test('estimated recharge uses calendar days across month and leap boundaries', () => {
  assert.equal(dateFromDays(28, '2026-12-18'), '2027-01-15');
  assert.equal(dateFromDays(2, '2028-02-28'), '2028-03-01');
  assert.equal(daysUntil('2028-03-01', '2028-02-28'), 2);
  assert.equal(daysUntil('2026-12-18', '2026-12-19'), -1);
});

test('invalid dates and delays are rejected', () => {
  assert.equal(validDate('2026-02-30'), null);
  assert.equal(dateFromDays('', '2026-12-18'), null);
  assert.equal(dateFromDays(-1, '2026-12-18'), null);
  assert.equal(daysUntil(null, '2026-12-18'), null);
  assert.equal(normalizeSettings({ replenishmentDate: 'invalid' }).replenishmentDate, null);
  assert.equal(normalizeSettings({ replenishmentDate: '2027-01-15' }).replenishmentDate, '2027-01-15');
});

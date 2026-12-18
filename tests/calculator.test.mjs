import test from 'node:test';
import assert from 'node:assert/strict';
import { WINGS, transactionTax } from '../src/data/wings.js';
import { quantity, remainingCapacity, remainingAfterSale, netPrice, totals, bestSales } from '../src/domain/calculator.js';
import { normalizeSettings } from '../src/storage/settings.js';

test('taxes and totals use gross prices', () => {
  assert.equal(netPrice(WINGS.find(w => w.id === 'epic-1')), 10800);
  assert.deepEqual(totals({ 'unique-1': 2, 'epic-1': 1 }), {
    gross: 72000, net: 64800, tax: 7200, count: 3,
  });
});

test('invalid inputs are normalized', () => {
  assert.equal(quantity(-5), 0);
  assert.equal(quantity('3.9'), 3);
  assert.equal(quantity('not a number'), 0);
  assert.equal(remainingCapacity(90000), 60000);
  const state = normalizeSettings({ merchant: 'unknown', remaining: -1, quantities: { 'magic-1': 4 } });
  assert.equal(state.merchant, 'normal');
  assert.equal(state.remaining, 0);
  assert.equal(state.quantities['magic-1'], 4);
  assert.equal(state.quantities['unique-1'], 0);
});

test('capacity uses gross price and excludes oversized wings', () => {
  assert.equal(bestSales({ 'epic-1': 1 }, 11000)['epic-1'], 0);
  assert.equal(bestSales({ 'epic-1': 1 }, 12000)['epic-1'], 1);
  assert.equal(bestSales({ 'unique-2': 1 }, 60000)['unique-2'], 0);
  assert.equal(bestSales({ 'unique-1': 3 }, 60000)['unique-1'], 2);
});

test('bizarre merchant accepts all quantities', () => {
  const result = bestSales({ 'unique-3': 2, 'magic-1': 3 }, 0, 'bizarre');
  assert.equal(result['unique-3'], 2);
  assert.equal(result['magic-1'], 3);
  assert.equal(totals(result).net, 397500);
});

test('optimal suggestion matches exhaustive search for small inventories', () => {
  for (const available of [0, 11000, 25000, 44000, 59999, 60000]) {
    const inventory = { 'unique-1': 2, 'epic-1': 3, 'epic-2': 1, 'magic-1': 4, 'magic-2': 2 };
    const items = WINGS.filter(w => inventory[w.id]);
    let expected = 0;
    function enumerate(index, gross, net) {
      if (gross > available) return;
      if (index === items.length) { expected = Math.max(expected, net); return; }
      const wing = items[index];
      for (let count = 0; count <= inventory[wing.id]; count++) {
        enumerate(index + 1, gross + count * wing.price, net + count * netPrice(wing));
      }
    }
    enumerate(0, 0, 0);
    const suggestion = bestSales(inventory, available);
    assert.equal(totals(suggestion).net, expected);
    assert.ok(totals(suggestion).gross <= available);
    for (const wing of WINGS) assert.ok(suggestion[wing.id] <= (inventory[wing.id] ?? 0));
  }
});

test('five Epic T1 deduct the net proceeds from the merchant balance', () => {
  assert.equal(remainingAfterSale(60000, { 'epic-1': 5 }), 6000);
});

test('tax threshold includes 35000', () => {
  assert.equal(transactionTax(35000), 10);
  assert.equal(transactionTax(35001), 20);
});

test('local settings retain the current entry without character or date fields', () => {
  const settings = normalizeSettings({
    character: 'Old name', replenishmentDate: '2027-01-15',
    merchant: 'bizarre', remaining: 6000, quantities: { 'epic-1': 5 },
  });
  assert.equal(settings.merchant, 'bizarre');
  assert.equal(settings.remaining, 6000);
  assert.equal(settings.quantities['epic-1'], 5);
  assert.equal('character' in settings, false);
  assert.equal('replenishmentDate' in settings, false);
});

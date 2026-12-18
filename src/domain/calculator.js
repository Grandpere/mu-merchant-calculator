import { WINGS, MERCHANT_CAPACITY } from '../data/wings.js';

export const MAX_QUANTITY = 999999;

export function quantity(value) {
  const number = Number(value);
  return Number.isFinite(number)
    ? Math.min(MAX_QUANTITY, Math.max(0, Math.floor(number)))
    : 0;
}

export function remainingCapacity(value) {
  return Math.min(MERCHANT_CAPACITY, quantity(value));
}

export function netPrice(wing) {
  return Math.round(wing.price * (100 - wing.tax) / 100);
}

export function totals(quantities) {
  return WINGS.reduce((sum, wing) => {
    const count = quantity(quantities[wing.id]);
    sum.gross += wing.price * count;
    sum.net += netPrice(wing) * count;
    sum.tax = sum.gross - sum.net;
    sum.count += count;
    return sum;
  }, { gross: 0, net: 0, tax: 0, count: 0 });
}

// The merchant deducts the amount received after tax from its money bag.
export function remainingAfterSale(available, quantities) {
  return Math.max(0, remainingCapacity(available) - totals(quantities).net);
}

// Bounded knapsack. Prices are multiples of 100 garnets in this catalog.
// Binary groups keep the work small even for large inventories.
export function bestSales(quantities, available, merchant = 'normal') {
  if (merchant === 'bizarre') {
    return Object.fromEntries(WINGS.map(wing => [wing.id, quantity(quantities[wing.id])]));
  }
  const unit = 100;
  const capacity = Math.floor(remainingCapacity(available) / unit);
  const values = Array(capacity + 1).fill(-1);
  const paths = Array(capacity + 1).fill(null);
  values[0] = 0;

  for (const wing of WINGS) {
    const weight = wing.price / unit;
    if (!Number.isInteger(weight)) throw new Error('Prix incompatible avec le pas de calcul.');
    let left = Math.min(quantity(quantities[wing.id]), Math.floor(capacity / weight));
    for (let group = 1; left > 0; group *= 2) {
      const count = Math.min(group, left);
      left -= count;
      const cost = weight * count;
      const gain = netPrice(wing) * count;
      for (let c = capacity; c >= cost; c--) {
        if (values[c - cost] < 0 || values[c - cost] + gain <= values[c]) continue;
        values[c] = values[c - cost] + gain;
        paths[c] = { previous: paths[c - cost], id: wing.id, count };
      }
    }
  }

  let best = 0;
  for (let c = 1; c <= capacity; c++) {
    if (values[c] > values[best]) best = c;
  }
  const result = Object.fromEntries(WINGS.map(wing => [wing.id, 0]));
  for (let path = paths[best]; path; path = path.previous) {
    result[path.id] += path.count;
  }
  return result;
}

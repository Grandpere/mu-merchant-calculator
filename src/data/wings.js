export const TAX_THRESHOLD = 35000;

export function transactionTax(price) {
  return price <= TAX_THRESHOLD ? 10 : 20;
}

export const WINGS = [
  { id: 'unique-1', family: 'Unique', tier: 1, price: 30000 },
  { id: 'unique-2', family: 'Unique', tier: 2, price: 74800 },
  { id: 'unique-3', family: 'Unique', tier: 3, price: 240000 },
  { id: 'epic-1', family: 'Epic', tier: 1, price: 12000 },
  { id: 'epic-2', family: 'Epic', tier: 2, price: 37000 },
  { id: 'epic-3', family: 'Epic', tier: 3, price: 140000 },
  { id: 'magic-1', family: 'Magic', tier: 1, price: 5000 },
  { id: 'magic-2', family: 'Magic', tier: 2, price: 22000 },
  { id: 'magic-3', family: 'Magic', tier: 3, price: 90000 },
].map(wing => ({ ...wing, tax: transactionTax(wing.price) }));

export const MERCHANT_CAPACITY = 60000;

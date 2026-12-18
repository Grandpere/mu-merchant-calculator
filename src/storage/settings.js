import { WINGS, MERCHANT_CAPACITY } from '../data/wings.js';
import { quantity, remainingCapacity } from '../domain/calculator.js';

const KEY = 'mu-merchant-calculator:v1';

export function normalizeSettings(value = {}) {
  const data = value && typeof value === 'object' ? value : {};
  return {
    merchant: data.merchant === 'bizarre' ? 'bizarre' : 'normal',
    remaining: data.remaining == null ? MERCHANT_CAPACITY : remainingCapacity(data.remaining),
    quantities: Object.fromEntries(WINGS.map(wing => [wing.id, quantity(data.quantities?.[wing.id])])),
  };
}

export function loadSettings() {
  try {
    const stored = localStorage.getItem(KEY);
    if (!stored) return normalizeSettings();
    const settings = normalizeSettings(JSON.parse(stored));
    // Remove obsolete fields from earlier versions while preserving the current entry.
    if (JSON.stringify(settings) !== stored) {
      try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch { /* Keep the loaded entry. */ }
    }
    return settings;
  } catch {
    return normalizeSettings();
  }
}

export function saveSettings(settings) {
  try {
    localStorage.setItem(KEY, JSON.stringify(settings));
    return true;
  } catch {
    return false;
  }
}

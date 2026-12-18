import { WINGS, MERCHANT_CAPACITY } from '../data/wings.js';
import { validDate } from '../domain/replenishment.js';
import { quantity, remainingCapacity } from '../domain/calculator.js';

const KEY = 'mu-merchant-calculator:v1';

export function characterName(value) {
  return typeof value === 'string' ? value.trim().slice(0, 40) : '';
}

export function selectCharacter(settings, name) {
  const next = characterName(name);
  if (!next) return settings;
  // Associate existing unnamed entries with the first character.
  if (!settings.character || settings.character.toLocaleLowerCase('fr-FR') === next.toLocaleLowerCase('fr-FR')) {
    return { ...settings, character: next };
  }
  return normalizeSettings({ character: next });
}

export function normalizeSettings(value = {}) {
  const data = value && typeof value === 'object' ? value : {};
  return {
    character: characterName(data.character),
    replenishmentDate: validDate(data.replenishmentDate),
    merchant: data.merchant === 'bizarre' ? 'bizarre' : 'normal',
    remaining: data.remaining == null ? MERCHANT_CAPACITY : remainingCapacity(data.remaining),
    quantities: Object.fromEntries(WINGS.map(wing => [wing.id, quantity(data.quantities?.[wing.id])])),
  };
}

export function loadSettings() {
  try {
    return normalizeSettings(JSON.parse(localStorage.getItem(KEY) ?? '{}'));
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

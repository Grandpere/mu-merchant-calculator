import { WINGS, MERCHANT_CAPACITY } from '../data/wings.js';
import { netPrice, totals, bestSales, quantity, remainingCapacity, remainingAfterSale, MAX_QUANTITY } from '../domain/calculator.js';

import { dateFromDays, daysUntil, validDate } from '../domain/replenishment.js';
import { characterName, selectCharacter } from '../storage/settings.js';

const format = new Intl.NumberFormat('fr-FR').format;
const byId = id => document.getElementById(id);

export function createView(settings, onChange) {
  const rows = byId('wing-rows');
  let state = settings;
  let previous = null;
  let proposal = {};

  for (const wing of WINGS) {
    const row = document.createElement('tr');
    row.className = 'wing-row ' + wing.family.toLowerCase();
    row.innerHTML = `
      <th scope="row"><span class="wing-name"><span class="gem" aria-hidden="true"></span><span>${wing.family} <b>T${wing.tier}</b></span></span></th>
      <td>${format(wing.price)}</td><td>${wing.tax} %</td><td>${format(netPrice(wing))}</td>
      <td><input class="quantity" type="number" min="0" max="${MAX_QUANTITY}" step="1" inputmode="numeric" aria-label="Quantité ${wing.family} T${wing.tier}"></td>
      <td class="proposal"></td>`;
    const input = row.querySelector('input');
    input.value = state.quantities[wing.id];
    input.addEventListener('input', () => {
      state.quantities[wing.id] = quantity(input.value);
      changed();
    });
    input.addEventListener('blur', () => { input.value = state.quantities[wing.id]; });
    row.dataset.id = wing.id;
    rows.append(row);
  }

  function syncInputs() {
    document.querySelectorAll('input[name="merchant"]').forEach(input => { input.checked = input.value === state.merchant; });
    byId('character-name').value = state.character;
    byId('remaining').value = state.remaining;
    byId('recharge-date').value = state.replenishmentDate ?? '';
    for (const row of rows.children) row.querySelector('input').value = state.quantities[row.dataset.id];
  }

  function render() {
    const normal = state.merchant === 'normal';
    byId('capacity-controls').hidden = !normal;
    byId('unlimited-note').hidden = normal;
    byId('capacity-progress').value = state.remaining;
    const days = daysUntil(state.replenishmentDate);
    const dateLabel = state.replenishmentDate
      ? new Intl.DateTimeFormat('fr-FR', { timeZone: 'UTC', dateStyle: 'long' }).format(new Date(state.replenishmentDate + 'T00:00:00Z'))
      : '';
    byId('recharge-status').textContent = days === null
      ? 'Aucune date estimée enregistrée.'
      : days > 0
        ? `Recharge estimée le ${dateLabel} · environ ${days} jour(s).`
        : `Date estimée atteinte (${dateLabel}). Vérifie le solde dans le jeu.`;
    const all = totals(state.quantities);
    proposal = bestSales(state.quantities, state.remaining, state.merchant);
    const possible = totals(proposal);
    byId('possible').textContent = format(possible.net);
    byId('potential').textContent = format(all.net);
    byId('tax-total').textContent = format(all.tax);
    for (const row of rows.children) {
      const wing = WINGS.find(item => item.id === row.dataset.id);
      const cell = row.querySelector('.proposal');
      const count = proposal[wing.id];
      const owned = state.quantities[wing.id];
      cell.textContent = count ? format(count) : '—';
      cell.classList.toggle('selected', count > 0);
      cell.title = normal && owned && wing.price > MERCHANT_CAPACITY ? 'Prix supérieur au plafond de 60 000' : '';
      if (cell.title) cell.textContent = 'Hors plafond';
    }
    byId('suggestion').textContent = all.count === 0
      ? 'Ajoute des ailes pour obtenir une proposition de vente.'
      : possible.count === 0
        ? 'Aucune aile ne peut être vendue avec le solde actuel.'
        : normal
          ? `Proposition optimale · ${format(possible.count)} aile(s), ${format(possible.net)} garnets de solde utilisés, ${format(remainingAfterSale(state.remaining, proposal))} restants.`
          : `Vente de ${format(possible.count)} aile(s) sans plafond.`;
    byId('record').disabled = possible.count === 0;
    byId('undo').disabled = previous === null;
  }

  function changed() {
    previous = null;
    render();
    onChange(state);
  }

  byId('character-form').addEventListener('submit', event => {
    event.preventDefault();
    const name = characterName(byId('character-name').value);
    if (!name) return;
    const switching = state.character && state.character.toLocaleLowerCase('fr-FR') !== name.toLocaleLowerCase('fr-FR');
    if (switching && !window.confirm('Changer de personnage effacera la saisie locale du personnage actuel. Continuer ?')) {
      byId('character-name').value = state.character;
      return;
    }
    state = selectCharacter(state, name);
    syncInputs();
    changed();
    byId('character-status').textContent = switching
      ? 'Nouveau personnage sélectionné. La saisie précédente a été remplacée.'
      : 'Personnage sélectionné. Sa saisie est conservée dans ce navigateur.';
  });

  document.querySelectorAll('input[name="merchant"]').forEach(input => {
    input.addEventListener('change', () => { state.merchant = input.value; changed(); });
  });
  const remaining = byId('remaining');
  remaining.addEventListener('input', () => { state.remaining = remainingCapacity(remaining.value); changed(); });
  remaining.addEventListener('blur', () => { remaining.value = state.remaining; });
  byId('set-recharge-days').addEventListener('click', () => {
    const input = byId('recharge-days');
    const date = dateFromDays(input.value);
    if (!date) { input.reportValidity(); input.focus(); return; }
    state.replenishmentDate = date;
    byId('recharge-date').value = date;
    changed();
  });
  byId('recharge-date').addEventListener('change', event => {
    state.replenishmentDate = validDate(event.target.value);
    event.target.value = state.replenishmentDate ?? '';
    changed();
  });
  byId('clear-recharge').addEventListener('click', () => {
    state.replenishmentDate = null;
    byId('recharge-date').value = '';
    byId('recharge-days').value = '';
    changed();
  });
  // Refresh the estimate when the page stays open across midnight.
  setInterval(render, 60000);
  byId('refill').addEventListener('click', () => {
    state.remaining = MERCHANT_CAPACITY;
    state.replenishmentDate = null;
    byId('recharge-date').value = '';
    byId('recharge-days').value = '';
    remaining.value = state.remaining;
    changed();
  });
  byId('reset').addEventListener('click', () => {
    for (const wing of WINGS) state.quantities[wing.id] = 0;
    syncInputs();
    changed();
  });
  byId('record').addEventListener('click', () => {
    const sold = totals(proposal);
    if (!sold.count) return;
    previous = structuredClone(state);
    for (const wing of WINGS) state.quantities[wing.id] -= proposal[wing.id];
    if (state.merchant === 'normal') state.remaining = remainingAfterSale(state.remaining, proposal);
    syncInputs();
    render();
    onChange(state);
  });
  byId('undo').addEventListener('click', () => {
    if (!previous) return;
    state = previous;
    previous = null;
    syncInputs();
    render();
    onChange(state);
  });
  syncInputs();
  byId('character-status').textContent = state.character
    ? `Saisie actuelle · ${state.character}`
    : 'Aucun nom associé à la saisie actuelle.';
  render();
}

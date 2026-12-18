import { WINGS, MERCHANT_CAPACITY } from '../data/wings.js';
import { netPrice, totals, bestSales, quantity, remainingCapacity, remainingAfterSale, MAX_QUANTITY } from '../domain/calculator.js';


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
    byId('remaining').value = state.remaining;
    for (const row of rows.children) row.querySelector('input').value = state.quantities[row.dataset.id];
  }

  function render() {
    const normal = state.merchant === 'normal';
    byId('capacity-controls').hidden = !normal;
    byId('unlimited-note').hidden = normal;
    byId('capacity-progress').value = state.remaining;
    const all = totals(state.quantities);
    proposal = bestSales(state.quantities, state.remaining, state.merchant);
    const possible = totals(proposal);
    byId('summary-explanation').textContent = normal
      ? 'Les ventes proposées respectent le solde du marchand. Le gain de toutes les ailes inclut aussi celles qui restent à vendre.'
      : 'Le marchand est illimité. Le gain comprend toutes les ailes saisies.';
    byId('potential-metric').hidden = !normal;
    byId('possible-label').textContent = normal ? 'Gain des ventes proposées' : 'Gain de toutes les ailes';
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

  document.querySelectorAll('input[name="merchant"]').forEach(input => {
    input.addEventListener('change', () => { state.merchant = input.value; changed(); });
  });
  const remaining = byId('remaining');
  remaining.addEventListener('input', () => { state.remaining = remainingCapacity(remaining.value); changed(); });
  remaining.addEventListener('blur', () => { remaining.value = state.remaining; });
  byId('refill').addEventListener('click', () => {
    state.remaining = MERCHANT_CAPACITY;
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
  render();
}

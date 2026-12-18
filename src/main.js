import { loadSettings, saveSettings } from './storage/settings.js';
import { createView } from './ui/calculator-view.js';

createView(loadSettings(), settings => {
  const saved = saveSettings(settings);
  document.getElementById('storage-note').textContent = saved
    ? 'Saisie conservée dans ce navigateur.'
    : 'Sauvegarde locale indisponible : la saisie reste active sur cette page.';
});

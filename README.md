# MU · Simulateur de vente d’ailes

Calculateur des ventes d’ailes dans MU: Dark Epoch.

## Utilisation locale

Avec Node.js 22 ou plus récent, lancer `npm run dev` dans le dossier du projet. Ouvrir l’adresse affichée dans le terminal, généralement http://127.0.0.1:5173. Arrêter le serveur avec Ctrl+C.

Aucune installation de dépendances ni compilation n’est nécessaire. Le double-clic sur `index.html` peut empêcher le navigateur de charger les modules JavaScript locaux.

Exécuter les tests avec `npm test`.

## Fonctionnement

- Le Mysterious Merchant est le type de PNJ. En mode gratuit, il porte le nom Suspicious Merchant et dispose de 60 000 garnets sur une période de 30 jours. Le solde se règle selon la valeur affichée dans le jeu.
- Le prix brut d’une aile doit être inférieur ou égal au solde disponible. Le gain après taxe est déduit du solde lors de la confirmation.
- Après un achat, le PNJ porte le nom Bizarre Merchant et accepte toutes les quantités saisies.
- La taxe est de 10 % jusqu’à 35 000 garnets inclus, puis de 20 %.
- Pour le marchand limité, le calculateur propose le lot qui rapporte le plus après taxe parmi les lots dont le prix brut total respecte le solde.
- Le récapitulatif distingue le gain des ventes proposées du gain de toutes les ailes. Avec le marchand illimité, ces gains sont identiques.
- Confirmer enregistre les ventes proposées. Annuler restaure la dernière vente jusqu’à la prochaine modification.
- La saisie actuelle est conservée dans le navigateur si le stockage local est disponible. Pour changer de personnage, réinitialiser les quantités et ajuster le marchand et son solde.

## Organisation

- `src/data/wings.js` contient les prix et les taxes.
- `src/domain/calculator.js` contient les calculs et la sélection des ventes.
- `src/storage/settings.js` gère la conservation locale.
- `src/ui/calculator-view.js` relie l’interface aux calculs.
- `src/styles/main.css` contient la présentation.
- `tests/` contient les tests exécutés par Node.js.

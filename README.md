# MU · Calculateur de marchand

Calculateur statique des ventes d’ailes dans MU: Dark Epoch. Les prix et taxes proviennent des captures fournies. Aucun compte, serveur applicatif ou base de données.

## Utilisation locale

Avec Node.js 22 ou plus récent, ouvrir un terminal dans ce dossier et lancer `npm run dev`. Ouvrir ensuite l’adresse affichée, généralement http://127.0.0.1:5173. Arrêter le serveur avec Ctrl+C.

Le double-clic sur `index.html` ouvre une URL `file://`. Les navigateurs bloquent généralement les modules JavaScript locaux dans ce contexte. Le serveur local permet de charger les modules via HTTP. Aucun build ni `npm install` n’est nécessaire.

Exécuter les tests avec `npm test`.

## Fonctionnement

- Le marchand normal dispose de 60 000 garnets par recharge. Chaque vente déduit le gain après taxe du solde. Le prix brut doit être inférieur ou égal au solde disponible pour autoriser la vente.
- Le marchand bizarre accepte toutes les quantités saisies.
- La taxe est de 10 % jusqu’à 35 000 garnets inclus, puis de 20 %. Les gains déduisent cette taxe.
- La proposition maximise le gain net pour un lot dont le prix brut total reste dans le solde disponible.
- « Enregistrer les ventes proposées » met à jour l’inventaire et le solde localement. Une annulation est disponible jusqu’à la prochaine modification.
- Le délai affiché par le jeu peut être saisi en jours pour estimer une date de recharge. La date peut aussi être choisie directement. Le solde reste manuel et le bouton de recharge le remet à 60 000 après vérification dans le jeu.
- Le renouvellement des marchandises du mercredi de 11 h à 24 h est distinct de la recharge du sac. Le fuseau horaire du jeu n’est pas précisé dans l’infobulle.
- Les saisies sont conservées dans le stockage local du navigateur si celui-ci est disponible. Un seul personnage est retenu. Associer un premier nom conserve la saisie existante. Sélectionner un autre nom remplace la saisie après confirmation. Pour retrouver un ancien personnage, il faut ressaisir ses données.

## GitHub Pages

Placer le contenu de ce dossier à la racine d’un dépôt GitHub. Dans les paramètres du dépôt, choisir **Settings → Pages → Build and deployment → GitHub Actions**. Le workflow `.github/workflows/pages.yml` lance les tests et publie le site lors des pushes sur `main`. Il peut aussi être lancé manuellement depuis Actions.

Le site utilise des chemins relatifs et fonctionne sous le chemin d’un dépôt GitHub Pages. Aucun outil de compilation n’est nécessaire.

## Organisation

- `src/data/wings.js` contient les prix et les taxes.
- `src/domain/calculator.js` contient les calculs et la sélection optimale.
- `src/domain/replenishment.js` calcule les dates estimées.
- `src/storage/settings.js` gère la conservation locale.
- `src/ui/calculator-view.js` relie l’interface aux calculs.
- `src/styles/main.css` contient la présentation.
- `tests/` contient les tests exécutés par Node.js.

La sélection optimale utilise un pas de 100 garnets, compatible avec tous les prix actuels. Si de nouveaux prix ne sont pas multiples de 100, adapter ce pas dans le calculateur.

# Bilan final de la refonte visuelle — *MotoPedia — The Motorcycle Heritage Archive*

## 1. Nature de l’intervention

La refonte corrective a transformé l’architecture visuelle, la hiérarchie typographique et la mise en scène photographique de MotoPedia sans réécriture applicative ni modification du modèle de données, du pipeline iconographique ou du fonctionnement hors ligne.

---

## 2. Fichiers modifiés et créés

- **Système de design & thèmes** :
  - `index.html` : titre actualisé (*MotoPedia — The Motorcycle Heritage Archive*), balise `theme-color` et classe racine compatible Tailwind v4.
  - `src/style.css` : refonte complète des variables sémantiques `--mp-*` avec deux thèmes natifs (**Noir Musée** par défaut et **Ivoire d’Archive** via `[data-theme="ivory"]`), suppression du vert citron `#d6f558` et des pilules statiques, nouvelles grilles éditoriales (`.cover-spread`, `.archive-ledger`, `.exhibition-spread`, `.rooms-grid`, `.moto-card.is-featured`, `.detail`, `.chrono-rail`, `.spec-ledger`, `.timeline-year-group`, `.maker-dossier-hero`) et règles responsives (`1120px`, `780px`, `640px`).
  - `src/history/history.css` : migration intégrale vers les variables `--mp-*` des deux thèmes et style du tiroir unifié `.research-batches-drawer`.
- **Composants & vues** :
  - `src/main.jsx` & `src/components/Header.jsx` : persistance locale du thème choisi (`localStorage['motopedia-theme']`) et bascule accessible *Noir / Ivoire* dans l’en-tête à 3 zones.
  - `src/components/HomeView.jsx` : couverture magazine asymétrique au-dessus de la ligne de flottaison, compteur documentaire, exposition permanente (`1 + 4`), 6 salles chronologiques illustrées, index constructeurs, consultations récentes et manifeste.
  - `src/components/CatalogueView.jsx` & `src/components/BikeCard.jsx` : tri éditorial par défaut (`curated`), en-tête unifié avec `Chronologie` et `Constructeurs`, cartes panoramiques périodiques (`span 2`) et métadonnées verticales lisibles sans compression.
  - `src/components/VehicleModal.jsx` & `src/history/Detail.jsx` : monographie muséale en 10 rubriques numérotées, scène photo avec passe-partout, tableau technique et rail chronologique visuel, sans `location.reload()` ni `prompt()`.
  - `src/components/ChronologyView.jsx`, `src/components/ManufacturersDirectory.jsx`, `src/components/ui.jsx` : suppression du double en-tête, rail collant des décennies, grille annuelle à 2 colonnes et vignettes constructeurs enrichies.
  - `src/history/PeriodPanel.jsx` : regroupement des 17 lots de recherche dans un tiroir unique pliable.
- **Rapports & preuves visuelles** :
  - `reports/design-evolution/AUDIT_VISUEL_CORRECTIF.md`
  - `reports/design-evolution/COMPARATIF_AVANT_APRES.md`
  - `reports/design-evolution/BILAN_REFONTE_VISUELLE.md`
  - `reports/design-evolution/screenshots/before/` et `reports/design-evolution/screenshots/after/`

---

## 3. Contrôles effectués et résultats mesurés

| Vérification | Commande / Outil | Résultat réel |
| :--- | :--- | :--- |
| **Tests unitaires, intégration IndexedDB & invariants UI/catalogue** | `npm run test:history` | **22 fichiers de test exécutés, 100 % réussis** (intégrité des 213 fiches, 99 constructeurs, 526 sources, tri chronologique avec dates `null`, absence de `prompt()`/`alert()`/`location.reload()`). |
| **Build de production & vérification PWA** | `npm run build` (`vite build && node scripts/check-offline-catalog.mjs`) | **Succès** — `dist/` compilé, `inventory.json` compacté, manifest et service worker Workbox générés et contrôlés. |
| **Vérification navigateur (Chromium headless)** | Playwright sur `http://localhost:3000` | **0 erreur JS (`pageErrors: []`)**, **0 erreur console (`consoleErrors: []`)**, **0 image cassée (`failedImgRequests: []`)**. Débordement horizontal `overflow: false` vérifié sur **toutes** les vues en **Desktop `1440×900`** (Noir Musée & Ivoire d’Archive), **Mobile `375×812`** (Accueil, Catalogue, Fiche moto, Chronologie, Constructeurs, Collections, Inventaire) et **Mobile `320×568`** (Accueil). |
| **Routes statiques servies** | `curl` HTTP | `/` (`200`), `/inventory.json` (`200`), `/motos.json` (`200`), `/manifest.webmanifest` (`200`). |

---

## 4. Limites connues et périmètre préservé

- **Tests Python iconographiques (`npm run test:photos`)** : non exécutables dans ce conteneur faute du module Python `PIL` (`Pillow`), bien que les actifs `public/images/*.webp` et `public/motos.json` soient intacts et vérifiés en rendu navigateur réel.
- **Dépôt Git distant** : l’espace importé dans le conteneur ne contient pas de dossier `.git` ; le déploiement configuré dans `.openai/hosting.json` pointe vers `dist/`.
- **Invariants respectés** : aucune donnée historique inventée, aucune photo non validée introduite, crédits et licences Wikimedia Commons conservés intégralement, fonctionnement 100 % hors ligne et persistance locale IndexedDB v2 préservés.

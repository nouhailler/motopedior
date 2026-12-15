# Rapport de tests et de non-régression — MotoPedia Design Evolution

## 1. Synthèse des exécutions réelles

| Contrôle | Commande / Méthode | Statut | Détails factuels |
| :--- | :--- | :--- | :--- |
| Suite historique & intégration IndexedDB + non-régression UI | `npm run test:history` | **PASS** (code sortie `0`) | Exécution des 21 suites historiques existantes (`history.test.js`, `storage.test.js`, `early-additions.test.js`, `peugeot-de-dion.test.js`, `period-*`, `year-1921..1936`) + `tests/design-evolution.test.js` (4 sous-tests). |
| Compilation production & contrôle PWA hors ligne | `npm run build` (`vite build && node scripts/check-offline-catalog.mjs`) | **PASS** | Bundle Vite + service worker Workbox (`vite-plugin-pwa`) + vérification d’inclusion de `inventory.json` et `motos.json` au précache. |
| Serveur de développement (smoke test HTTP) | `curl` sur `http://127.0.0.1:3000/` | **PASS** (`200 OK`) | Réponses HTTP `200` vérifiées pour `/`, `/inventory.json` et `/motos.json` après redémarrage du serveur Vite. |
| Validation Python des médias Commons | `npm run test:photos` (`python3 scripts/test_commons.py`) | **NON VALIDÉ (environnement)** | Échec immédiat sur `ModuleNotFoundError: No module named 'PIL'` (Pillow absent de l’image Python du conteneur). |
| Linter npm | `npm run lint` | **NON CONFIGURÉ** | Aucun script `"lint"` présent dans le `package.json` d’origine. |
| Tests navigateur automatisés (Playwright/Chromium) | Recherche binaire headless | **NON EXÉCUTÉ (absent)** | Aucun navigateur headless ni Playwright présent dans le conteneur. Contrôles responsive/clavier vérifiés par revue de code et CSS ; recette manuelle navigateur recommandée. |

---

## 2. Couverture des nouveaux tests (`tests/design-evolution.test.js`)

Quatre contrôles automatisés ajoutés et rattachés au script `npm run test:history` :
1. **Intégrité des données (`inventory.json`)** : vérifie la présence exacte de `213` fiches véhicules, `99` constructeurs, `526` sources et `0` erreur de schéma via `validateInventory`.
2. **Tri chronologique sûr (`chronological`)** : garantit que les fiches datées précèdent les fiches sans date de construction (`null`), empêchant toute régression de tri de type `null -> 0` (avant 1885).
3. **Suppression des régressions d’interaction natives** : vérifie l’absence d’appels à `window.prompt()` / `prompt()` natif et `location.reload()` dans `src/main.jsx`, `src/history/Detail.jsx` et les composants `src/components/*.jsx`.
4. **Catalogue photographique & bornes (`motos.json` / `filterHistoricalVehicles`)** : confirme la conservation des `213` entrées dans `public/motos.json`, des `192` bornes de construction documentées et du filtrage sur la période `1867–1900`.

---

## 3. Matrice de non-régression fonctionnelle

| Domaine | État vérifié | Moyen de vérification |
| :--- | :--- | :--- |
| **Accueil éditorial** (`HomeView.jsx`) | Remplacement de l’ancien héro figé (`data[2]` non vérifié) par des pièces vérifiées (`review.status === 'verified'` avec photo exacte approuvée) et sélecteur précédent/suivant ; compteurs dynamiques réels (`213`, `99`, `526`). | Revue de code + `npm run build` |
| **Galerie & filtres** (`CatalogueView.jsx`) | Conservation vue Grille (`IntersectionObserver` + bouton `Afficher plus`), mode Découverte (flèches clavier + swipe tactile), Fuse.js, 8 catégories, filtres marque/pays/époque/statut/tri. | Revue de code + `npm run build` |
| **Collections & favoris** (`main.jsx`, `CatalogueView.jsx`) | Conservation IndexedDB `collections` & `recent` ; création de collection via formulaire inline accessible (remplace `window.prompt()`) ; routage état vide vers l’Encyclopédie. | `tests/storage.test.js` + `tests/design-evolution.test.js` + revue |
| **Dossier moto en 10 rubriques** (`VehicleModal.jsx`, `Detail.jsx`) | Rubriques `01` à `10`, plein écran (`Maximize2`), galerie de vignettes, `Escape` (quitte le plein écran puis la modale), navigation fiche précédente/suivante, résolution `redirects`, liens apparentés sans `location.reload()`. | `tests/design-evolution.test.js` + revue |
| **Axe chronologique** (`ChronologyView.jsx`) | Regroupement par `constructionBounds` + `research_batches` + `construction_attestations`, accès rapide par décennie (`scroll-margin-top: 84px`), séparation des fiches sans date de construction. | Revue de code + `npm run build` |
| **Espace Constructeurs** (`ManufacturersDirectory.jsx`) | Recherche nom/alias/marque, filtre pays, dossier détaillé sans invention de dates (`foundation_year` / `dissolution_year` affichés `Non documentée`), lien vers `Inventaire > Constructeurs`. | Revue de code + `npm run build` |
| **Espace Inventaire Schéma 2** (`Workspace.jsx`, `Editors.jsx`) | Toutes les fonctionnalités d’édition, sources, assertions, contradictions, révision, fusion de doublons, import/export JSON/CSV et tableau de bord conservées intactes. | `npm run test:history` (21 suites historiques) |
| **Photographies & licences** (`photos.jsx`) | Usage exclusif de `Photo` / `PhotoCredit` et `isApproved` ; crédits Wikimedia et liens vers fichiers d’origine conservés partout. | Revue de code |
| **PWA & hors ligne** (`sw.js`, `vite.config.js`, `check-offline-catalog.mjs`) | Précache Workbox généré, `retainPhotos` / `pruneRetainedPhotos` inchangés, bandeaux hors ligne conservés. | `npm run build` |

---

## 4. Contrôles recommandés en navigateur réel (hors conteneur)

En l’absence de Chromium/Playwright dans le conteneur, valider manuellement sur navigateur desktop & mobile (ex. `320px`, `375px`, `768px`, `1280px`, `1440px`) :
1. Vérifier l’absence de débordement horizontal sur l’accueil, la chronologie, la fiche modale et les tableaux de l’Inventaire.
2. Vérifier la navigation clavier (`Tab`, `Escape`, flèches gauche/droite en vue Découverte) et l’activation du mode `prefers-reduced-motion`.
3. Exécuter `python3 -m pip install -r scripts/requirements.txt && npm test` dans un environnement Python équipé de Pillow pour revalider également `test:photos`.

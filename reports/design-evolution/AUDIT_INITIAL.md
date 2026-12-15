# Audit initial — MotoPedia (Design Evolution)

Date de l’audit : 15 décembre 2026  
Périmètre analysé : dépôt complet (`src/`, `public/`, `data/`, `docs/`, `scripts/`, `tests/`, `vite.config.js`, `package.json`, `README.md`).

---

## 1. Architecture React et organisation des composants

- **Point d’entrée unique** : `index.html` charge `src/main.jsx` qui monte `<HistoryProvider><App/></HistoryProvider>`.
- **Composants principaux** :
  - `src/main.jsx` (monolithique sur 68 lignes très denses) : gère la navigation globale (`Découvrir`, `Encyclopédie`, `Collections`, `Inventaire`), la fusion avec `public/motos.json`, l’accueil/hero, la galerie (grille + mode découverte), la recherche Fuse.js, les filtres, les collections personnalisées, la modale de fiche moto et les notifications toast.
  - `src/photos.jsx` : `Photo`, `PhotoCredit`, `isApproved`, `retainPhotos`, `pruneRetainedPhotos`, `FALLBACK_IMAGE` (`/image-unavailable.svg`).
  - `src/history/context.jsx` : `HistoryProvider`, `useHistory`, `galleryVehicle`, `Reliability`.
  - `src/history/Detail.jsx` : `HistoricalDetail` (affiché dans la modale de `src/main.jsx`).
  - `src/history/Workspace.jsx` : `HistoryWorkspace` (onglets `Inventaire`, `Documentation`, `Constructeurs`, `Tableau de bord`), `ImportExport`, `MergePanel`, `ManufacturerEditor`.
  - `src/history/PeriodPanel.jsx` : `ResearchBatch`, `PeriodDashboard`.
  - `src/history/Editors.jsx` : `SourceEditor`, `ClaimEditor`, `ContradictionEditor`, `ReviewEditor`, `VehicleEditor`, `ErrorBox`.
- **Logique métier et stockage** :
  - `src/history/domain.js` : schéma 2, taxonomies (`STATUS`, `GROUPS`, `SUBCATEGORIES`, `PROPULSIONS`, `USES`, `SOURCE_TYPES`), validation stricte (`validateVehicle`, `validateInventory`, `validateSource`), tri chronologique (`chronological`), détection de doublons (`duplicateCandidates`), statistiques (`dashboard`).
  - `src/history/attestations.js`, `src/history/period.js`, `src/history/operations.js`, `src/history/serialization.js`, `src/history/storage.js`, `src/history/seed-update.js`, `src/history/research-updates.js`, `src/history/migrate.js`.

---

## 2. Organisation des styles et système de design

- **Feuilles de style** : `src/style.css` et `src/history/history.css`.
- **Tailwind CSS 4** est importé (`@import 'tailwindcss';` avec `@theme{--color-accent:#d6f558}`), mais la quasi-totalité des règles utilise des classes CSS personnalisées compactées sur quelques lignes avec des valeurs hexadécimales répétées (`#101110`, `#171a15`, `#d6f558`, `#353d2c`, etc.).
- **Typographie actuelle** : `Arial, Helvetica, sans-serif` et `monospace` générique ; tailles très réduites sur les métadonnées (`6px` à `10px`), contrastes inégaux sur certains textes secondaires (`#737969`, `#85897c`).
- **Absence de système de tokens centralisé** et de composants UI harmonisés (boutons, badges, cartes, modales, sélecteurs, états vides).

---

## 3. Données réelles disponibles (`public/inventory.json` et `public/motos.json`)

Vérification directe sur les fichiers de données du dépôt :
- **`schema_version`** : `2`
- **Véhicules** : `213` fiches (`179` avec `review.status === 'verified'`, `34` non vérifiées ou en cours dont les 17 fiches initiales/modernes héritées et les fiches non confirmées).
- **Constructeurs & marques** : `99` constructeurs, `99` marques. Attention : `foundation_year` et `dissolution_year` sont `null` sur l’ensemble des `99` constructeurs (`0` événement de propriété renseigné, `2` villes documentées). Les fiches constructeurs portent cependant un champ `history` explicite (notes de désambiguïsation ou mention de complétude), `origin_country`, `brands` et la liste des modèles associés.
- **Sources** : `526` sources référencées (niveaux `A` à `D`, types `archive`, `museum`, `historical_book`, etc.).
- **Lots de recherche (`research_batches`)** : `17` lots couvrant `1890–1900` (14 réf.), `1901–1910` (75), `1911–1920` (119), et les inventaires annuels `1921` (62), `1922` (138), `1923` (114), `1924` (92), `1925` (107), `1926` (149), `1928` (151), `1930` (145), `1931` (193), `1932` (28), `1933` (23), `1934` (20), `1935` (18), `1936` (19).
- **Attestations annuelles (`construction_attestations`)** : `101` attestations de continuité vérifiées.
- **Datations réelles (`constructionBounds`)** : `192` véhicules ont une borne de construction documentée (`1880`: 4, `1890`: 8, `1900`: 17, `1910`: 20, `1920`: 55, `1930`: 88) ; `21` véhicules n’ont pas de construction datée.
- **Statuts historiques** : `production` (173), `unconfirmed` (20), `prototype` (12), `limited_production` (7), `experimental` (1).
- **Relations entre modèles** : `19` fiches possèdent des relations (`variant_of`, `competition_version_of`, `reissue_of`, `related_to`, etc.).
- **Contradictions** : `8` fiches conservent des contradictions documentées ouvertes.
- **Photographies (fusion `inventory.json` + `motos.json`)** : `26` photos exactes (`exact`), `106` photos d’exemplaire/variante proche (`approximate`), `81` fiches sans photo validée (`FALLBACK_IMAGE` = `/image-unavailable.svg`).

---

## 4. État des lieux fonctionnel

### Ce qui fonctionne déjà
- Chargement initial depuis `/inventory.json` puis persistance/fusion idempotente dans IndexedDB v2 (`motopedia`) avec sauvegardes automatiques (`historical_backups`).
- Recherche floue Fuse.js sur `aliases`, `brand`, `model`, `category`, `country`, `year`, `propulsion`, `vehicleType`, `historicalLabel`, `dateLabel`.
- Filtrage multi-critères dans la galerie (catégorie, marque, pays, époque) et filtrage documentaire avancé dans l’onglet Inventaire (`filterHistoricalVehicles`, 18 critères).
- Deux modes de vue galerie : Vue grille (pagination incrémentale via `IntersectionObserver`) et Mode découverte (carrousel plein cadre avec swipe tactile et clavier `ArrowLeft`/`ArrowRight`).
- Collections locales (`Mes favoris`, `À tester`, `Ma prochaine moto`, création de collection) + `Récemment consultées` (20 max) persistées dans IndexedDB.
- Gestion stricte des photographies Wikimedia Commons (`isApproved`, variantes locales WebP 480/800/1600, crédits complets avec liens licence/source, cache dédié `moto-pinned-v2` pour les favoris/récents, `CacheFirst` Workbox `moto-browsing-v2`).
- Espace Inventaire complet : tableau chronologique, lots de recherche, éditeurs de fiches/sources/assertions/contradictions/revues, import/export JSON & CSV, fusion documentée de doublons, constructeurs, tableau de bord global et par période.
- Suite de tests complète (`npm run test:history` couvrant domaine, stockage IndexedDB, migrations et tous les lots historiques).

### Ce qui est partiellement implémenté
- **Accueil (`Découvrir`)** : partage exactement la même structure que `Encyclopédie`, démarre par défaut en mode carrousel (`gallery = true`), et met en avant `data[2]` (BMW R nineT, fiche non vérifiée de niveau `D` avec libellé « repère initial non vérifié (D) ») comme « LA SÉLECTION MOTOPEDIA ».
- **Espace Constructeurs** : présent dans l’onglet `Constructeurs` de `HistoryWorkspace`, mais sans recherche, sans filtre par pays, sans accès direct aux fiches motos du constructeur et sans fiche détaillée de constructeur.
- **Navigation chronologique** : les données existent (`constructionBounds`, `research_batches`, `construction_attestations`), mais il n’existe pas de vue chronologique visuelle dédiée par grandes périodes / décennies / années permettant de naviguer aisément jusqu’aux machines.
- **Distinguer prototype / variante / série** : présent dans `historyVehicle.historical_status` et `relationships`, mais pas mis en valeur visuellement sur les cartes de la galerie.

### Ce qui doit être amélioré (incohérences et régressions identifiées)
1. **Tri des fiches Pionnières avec date inconnue** (`src/main.jsx`) : `if(cat==='Pionnière')results.sort((a,b)=>a.year-b.year);` traite `a.year === null` comme `0`, plaçant les machines sans date de construction devant 1885 au lieu de la fin de liste (incohérent avec `chronological()` de `domain.js`).
2. **Rechargement brutal sur liens apparentés** (`src/history/Detail.jsx`) : `onClick={()=>location.reload()}` recharge toute la page (et casse l’état courant) au lieu d’ouvrir directement la fiche liée via le hash/état React.
3. **Utilisation de `prompt()` natif** (`src/main.jsx`) : la création de collection appelle `window.prompt(...)`, bloquante et déconseillée en iFrame / PWA.
4. **Fiches moto (« Dossier documentaire »)** : les informations historiques (`HistoricalDetail`) sont reléguées en accordéons compacts tout en bas d’une colonne étroite (`9px`–`10px`), et la mention « Catalogue démo · Données de démonstration » apparaît encore dans le footer et la modale.
5. **Filtre d’époque inadapté au corpus réel** (`src/main.jsx`) : seulement 3 tranches (`Avant 1980`, `1980–1999`, `Depuis 2000`) alors que ~90 % des 213 fiches se situent entre 1880 et 1936.
6. **Dépendances `IntersectionObserver` et `hashchange`** (`src/main.jsx`) : `IntersectionObserver` ne réobserve pas sur changement de `brand`/`country`/`era`/`gallery`, et la lecture du hash `#moto=` ne réagit pas aux changements ultérieurs du hash.
7. **Micro-typographies illisibles** : plusieurs libellés utilisent `6px`, `7px`, `8px`, `9px` avec un contraste insuffisant sur fond sombre.
8. **Accès mobile & focus clavier** : certaines zones tactiles font `32px` (`.card-heart`), l’indicateur de focus clavier sur modale manque de piège de focus / retour de focus propre, et l’accès à la recherche depuis le header ne fonctionne pas depuis tous les onglets.

---

## 5. Composants réutilisables existants et à consolider

À conserver et enrichir :
- `Photo`, `PhotoCredit`, `isApproved`, `retainPhotos`, `pruneRetainedPhotos` (`src/photos.jsx`)
- `HistoryProvider`, `useHistory`, `galleryVehicle`, `Reliability` (`src/history/context.jsx`)
- `HistoricalDetail` (`src/history/Detail.jsx`) — à restructurer en dossier documentaire clair en 10 sections
- `HistoryWorkspace`, `PeriodPanel`, `Editors` (`src/history/*`)
- Nouveaux composants d’interface légers à extraire de `src/main.jsx` (sans sur-abstraction) :
  - `BikeCard` (carte moto galerie cohérente, ratio photo respecté, distinction prototype/variante/série)
  - `VehicleModal` (modale dossier documentaire complète, accessible clavier, plein écran photo, navigation inter-fiches sans rechargement)
  - `TimelineExplorer` (exploration chronologique exploitant exclusivement `inventory.json`, `constructionBounds`, `research_batches` et `construction_attestations`)
  - `ManufacturersDirectory` (vue constructeurs navigable et reliée aux fiches motos, réutilisable / intégrée proprement)

---

## 6. Risques de régression à surveiller

- Ne jamais altérer `public/inventory.json`, `public/motos.json`, ni le précache Workbox (`dist/inventory.json`, `dist/sw.js`, vérifié par `scripts/check-offline-catalog.mjs`).
- Ne jamais contourner `isApproved()` pour afficher des images non validées ou modifier les crédits/licences.
- Préserver `HistoryProvider`, `storage.js` (IndexedDB v2, révisions, sauvegardes, migrations additives), `domain.js` (validation, tri, statistiques) et l’intégralité des 21 fichiers de tests de `npm run test:history`.
- Préserver la navigation hash `#moto=<id>` et la redirection `redirects` en cas de fusion.

---

## 7. Recommandations techniques pour la refonte

1. Centraliser les tokens de design (`--bg-*`, `--surface-*`, `--text-*`, `--accent-lime`, `--accent-copper`, échelle typographique, rayons, espacements) dans `src/style.css` en conservant Tailwind v4 et la compatibilité des classes existantes.
2. Modulariser l’interface de `src/main.jsx` en composants lisibles (`Header`, `HomeShowcase`, `CatalogueView`, `CollectionsView`, `VehicleModal`, `TimelineView`, `ManufacturersView`) tout en conservant `HistoryWorkspace` et ses éditeurs intacts.
3. Ajouter une vue **Chronologie** et un **Espace Constructeurs** reliés directement aux données réelles de `useHistory()` sans dupliquer la base de données ni inventer aucune donnée manquante.
4. Remplacer `prompt()` par un formulaire inline accessible, remplacer `location.reload()` dans `Detail.jsx` par une navigation React directe (`onSelectVehicle`), corriger le tri `Pionnière` pour les dates nulles, et élargir les filtres d’époque aux périodes réellement représentées.
5. Vérifier `prefers-reduced-motion`, la taille des zones tactiles ($\ge 40$–$44\text{px}$), la lisibilité des textes ($\ge 11$–$12\text{px}$ pour le courant et métadonnées lisibles), l’absence de débordement horizontal de `320px` à `1600px+`, le build PWA (`npm run build`) et toute la suite `npm run test:history`.

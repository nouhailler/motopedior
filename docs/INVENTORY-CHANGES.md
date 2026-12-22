# Rapport de livraison — inventaire historique

## Résultat local

Le système d’inventaire demandé est implémenté dans le projet React/Tailwind existant. Il accepte la période 1867–aujourd’hui et conserve les 17 fiches, leurs identifiants, les médias validés et les données brutes antérieures. Il n’ajoute aucun faux véhicule de 1867 et ne prétend pas être un inventaire mondial exhaustif.

Fonctions : chronologie à six types de dates indépendantes ; caractéristiques nullables ; catégories de motocyclettes et véhicules apparentés ; statuts historiques ; registres constructeurs/marques ; sources et preuves au champ ; niveaux A–D ; contradictions conservées ; filtres ; revue documentaire ; rapports d’anomalies ; doublons ; fusion avec archives et redirections ; import JSON et exports complets JSON/CSV ; tableau de bord.

## Fichiers ajoutés

| Fichier | Rôle |
|---|---|
| `src/history/domain.js` | Schéma, taxonomies, dates, validations, fiabilité, doublons, statistiques |
| `src/history/migrate.js` | Migration conservatrice du catalogue initial |
| `src/history/operations.js` | Import transactionnel préparé, insertion, fusion, sources, assertions, contradictions, revue, constructeurs et marques |
| `src/history/serialization.js` | JSON/CSV complets, parseurs et téléchargements |
| `src/history/storage.js` | IndexedDB v2, sauvegardes, commits atomiques, protection des révisions |
| `src/history/context.jsx` | Chargement, persistance et adaptation vers la galerie existante |
| `src/history/Workspace.jsx` | Inventaire, documentation, constructeurs, tableau de bord, import/export/fusion |
| `src/history/Editors.jsx` | Formulaires de sources, preuves, contradictions, revue et fiches |
| `src/history/Detail.jsx` | Sections historiques des fiches photo |
| `src/history/history.css` | Adaptation visuelle responsive |
| `scripts/migrate-inventory.mjs` | Génération contrôlée du catalogue normalisé |
| `public/inventory.json` | Catalogue initial, schéma 2, 17 véhicules/14 constructeurs/39 sources |
| `data/migrations/catalogue-v1.json` | Archive originale préservée |
| `tests/history.test.js` | 19 tests de domaine, validation, migration, imports, doublons, fusion et formats |
| `tests/storage.test.js` | 3 tests d’intégration IndexedDB |
| `docs/INVENTORY-AUDIT.md` | Audit préalable et plan par étapes |
| `docs/INVENTORY-TECHNICAL.md` | Architecture, schéma, migrations, contrôles et limites |
| `docs/INVENTORY-CHANGES.md` | Ce rapport |

## Fichiers modifiés

- `src/main.jsx` : intégration sans remplacement de la galerie, nouvelle navigation, détails historiques et raccordement au stockage v2.
- `package.json`, `package-lock.json` : commandes de test/migration et dépendance de test `fake-indexeddb`.
- `README.md` : documentation des nouvelles fonctions et commandes.
- `index.html`, `vite.config.js` : métadonnées et périmètre 1867–aujourd’hui.

Les composants photographiques, le service worker, les licences et la chaîne Commons sont réutilisés.

## Migrations réalisées

- Schéma des données v1 → v2, sans supprimer les fichiers ou valeurs existants. Copie brute dans l’archive et dans les données migrées.
- IndexedDB v1 → v2 : conservation de `state`, ajout de `historical_inventory` et `historical_backups`.
- Les redirections de fusion remappent favoris, consultations et relations dans une transaction commune ; les originaux sont archivés.
- Les anciennes dates de génération ne sont pas promues en dates de construction. Les valeurs non documentées restent nulles ou D/non vérifiées.

## Vérifications exécutées

- `npm test` : **26 tests réussis** (19 domaine + 3 intégration IndexedDB + 4 droits photographiques).
- `npm run build` : réussite, service worker et manifest produits.
- Navigateur local : inventaire, filtres, séparation du Butler parmi les apparentés, fiche chronologique, accès documentaire, tableau de bord.
- Import identique via l’interface : **0 nouvelle fiche, 17 identiques, 0 conflit, 0 erreur**, 15 avertissements documentaires attendus. Application du lot réussie ; révision locale 1 et sauvegarde précédente conservée.

## Limites documentaires

- 14 fiches modernes restent sans date de construction ni statut de production prouvé au champ ; leurs anciennes valeurs sont conservées en archive, pas inventées.
- La datation Copeland reste contradictoire.
- Les informations juridiques des constructeurs et données de production manquantes restent nulles.
- L’inventaire documentaire reste local à l’appareil, sans synchronisation multiappareil. Les exports assurent sauvegarde et transfert.
- Une vérification automatique de cohérence ne remplace pas une revue des documents historiques.

## Publication

Version locale compilée et vérifiée. Après le refus initial du contrôle automatique, l’utilisateur a explicitement autorisé le commit et le push des sources du projet MotoPedia. La synchronisation Git ne constitue pas à elle seule un déploiement : la publication de cette version reste une opération distincte.

## 2026-11-07 — Lot 1911–1920

18 fiches documentées, 2 variantes reliées, archive intégrale des 52 fiches précédentes. Ajout du registre 119 références (96 encore en attente). Filtres cylindrée/type moteur/confiance, statistiques par cylindres/année/confiance et usages militaires. Détails mécaniques optionnels sourcés, dates complémentaires validées, photographies Commons contrôlées et publication isolée. Voir `inventories/1911-1920.md`.

## 2026-11-07 — Année 1921

16 fiches documentées, 1 continuité annuelle Nimbus rattachée sans doublon ; 62 dossiers de recherche dont 45 en attente. Archive intégrale des 70 fiches précédentes. Attestations annuelles optionnelles, filtres et distributions de cylindrée/architecture, exports, import et fusion adaptés, sources et photographies revues. Rapport : `inventories/1921.md`.

## 2026-11-08 — Année 1922

15 fiches documentées, une continuité annuelle W/Sport Twin, variante Z2G reliée à Z22, classification Sesselrad et side-cars conservés comme équipement. Archive intégrale des 86 fiches précédentes. Registre 138 références (120 dossiers encore ouverts), quatre photos Commons revues, villes documentées, compactage du catalogue de production et contrôle du précache. Rapport : `inventories/1922.md`.

## 2026-11-23 — Lot 1930

20 fiches ajoutées, dont une variante commerciale ; quatre continuités annuelles. Les 125 fiches antérieures sont conservées. Registre de 145 références et rapport détaillé : `inventories/1930.md`. Photos Commons avec droits par fichier et WebP locaux ; illustrations d’autres millésimes signalées.

## Ajouts 1931–1932 — 9 décembre 2026

Rapports détaillés : [1931](inventories/1931.md) et [1932](inventories/1932.md). Le catalogue passe de 145 à 189 fiches, sans remplacement des fiches antérieures. Les sources réévaluées sont versionnées ; le champ optionnel `assessment` distingue les pistes probables et rejetées, sans changement du schéma IndexedDB. Les imports et leurs tests restent indépendants et idempotents.

## Lot 1933 — 9 décembre 2026

Six familles et 17 attestations annuelles ajoutées sans remplacement des 189 fiches antérieures ; cinq photos Commons locales, une fiche sans photo validée. [Rapport et sources](inventories/1933.md). Import idempotent `npm run add:1933` ; tests dédiés inclus dans `npm test`.

## Lot 1934 — 9 décembre 2026

Six fiches, 14 attestations de continuité et six photos Commons attribuées ajoutées ; total 201 fiches. Architecture et schéma conservés. [Sources, dédoublonnage et limites](inventories/1934.md). Import idempotent `npm run add:1934` ; tests dédiés inclus dans `npm test`.

## Lot 1936 — 14 décembre 2026

Six familles, 13 attestations annuelles, cinq photos Commons et un visuel de secours. Total 213 fiches, schéma inchangé. [Rapport du lot](inventories/1936.md). Import idempotent et tests dédiés inclus dans `npm test`.

Lot 1937 : cinq nouvelles fiches, 16 continuités et quatre photos Commons. Voir [rapport 1937](inventories/1937.md).

Lot1938 : six fiches et 12 continuités ; six photos Commons. Voir [rapport1938](inventories/1938.md).

Lot 1939 : six fiches, 14 continuités et cinq photos Commons. Voir [rapport1939](inventories/1939.md).

Lot1940 : six fiches, onze continuités et une attestation de production WLA ; six photos Commons. Voir [rapport1940](inventories/1940.md).

Lot1941 : six nouvelles fiches, neuf continuités et six photos Commons. [Rapport1941](inventories/1941.md).

## 1942

Quatre nouvelles fiches et trois continuités sans doublons, quatre photos sous droits identifiés ; 246 véhicules. [Dossier et sources](inventories/1942.md).

## 1943

Quatre nouvelles fiches et cinq continuités sans doublons, trois photos Commons sous licences identifiées ; 250 véhicules. Gilera Marte sans photo validée. [Dossier et sources](inventories/1943.md).

## 1944

Trois nouvelles fiches, six continuités et trois photos Commons : 253 véhicules. [Dossier, sources et limites](inventories/1944.md).

## 1945

Quatre nouvelles fiches dont le prototype MP6, quatre continuités sans doublons et trois photos Commons créditées ; 257 véhicules. [Dossier et sources](inventories/1945.md).

## 1946

Quatre nouvelles fiches, trois continuités et quatre photos Wikimedia : 261 véhicules. [Dossier, sources et limites](inventories/1946.md).

## 1947 — 21 décembre2026

Quatre fiches et deux continuités annuelles, sans modifier les anciens véhicules. Quatre photos Commons revues et archivées localement. [Compte rendu](inventories/1947.md).

## 1948 — 21 décembre 2026

Quatre fiches, trois continuités annuelles sans doublons et quatre photos Commons locales. [Sources, crédits et limites](inventories/1948.md).

## 1949 — 21 décembre 2026

Quatre fiches, quatre continuités annuelles sans doublons et quatre photos Commons locales. [Sources, crédits et limites](inventories/1949.md).

## 1950 — 21 décembre 2026

Quatre fiches et quatre continuités sans doublons ; quatre photos Commons locales. Budget de précache documentaire porté à 6 Mio avec contrôle partagé, catalogue intégral conservé. [Sources, crédits et limites](inventories/1950.md).

## 1951 — 21 décembre 2026

Quatre fiches et six continuités sans doublons ; quatre photos Commons locales. [Sources, crédits et limites](inventories/1951.md).

## 1952 — 21 décembre 2026

Quatre fiches, dont la présérie NSU Max, et six continuités sans doublons ; quatre photos Commons locales. [Sources, crédits et limites](inventories/1952.md).

## 1953 — 21 décembre 2026

Quatre fiches et huit continuités sans doublons ; trois photos Commons locales, Vespa U sans photo validée. Passage de la NSU Max à la production commerciale attesté sans modifier la fiche1952. [Sources, crédits et limites](inventories/1953.md).

## 1954 — 21 décembre 2026

Quatre fiches et sept continuités sans doublons ; quatre photos Commons locales. La Zigolo est datée vers 1954, avec sa présentation indépendante en 1953. La photo de Tiger Cub représente un millésime ultérieur explicitement signalé. [Sources, crédits et limites](inventories/1954.md).

## 1955 — 21 décembre 2026

Cinq fiches et cinq continuités de familles existantes, plus une attestation de série pour la nouvelle YA-1. Prototype et fabrication 1954 restent distincts de sa vente en 1955. Cinq images principales et deux vues de galerie ; la COX utilise une illustration apparentée explicitement signalée. Total : 298 véhicules. [Sources, crédits et limites](inventories/1955.md).

## 1956 — 22 décembre 2026

Cinq fiches et huit continuités sans doublons, quatre images principales et deux vues de galerie. YC-1 sans photo réutilisable validée ; sous-version de la R60 illustrée non confirmée. Les dates et fiches antérieures sont préservées. Total : 303 véhicules. [Sources, crédits et limites](inventories/1956.md).

## 1957 — 22 décembre 2026

Cinq fiches et neuf continuités sans doublons. Quatre photos principales et trois vues de galerie ; Dream C70 sans photo réutilisable validée. Les Cub C70 et une Triumph mal identifiée sont écartés. Les fiches antérieures restent intactes. Total : 308 véhicules. [Sources, crédits et limites](inventories/1957.md).

## 1958 — 22 décembre 2026

Quatre nouvelles fiches : Honda Super Cub C100, Ariel Leader, BSA C15 Star et Honda Dream CS71 ; neuf continuités annuelles sans doublons. Quatre photos principales et deux vues de galerie avec droits et millésimes explicités. Les 308 fiches antérieures sont préservées ; total 312 véhicules. [Sources, crédits et limites](inventories/1958.md).

## Documentation de reprise — 22 décembre 2026

README enrichi de navigation Markdown, icônes, compteurs à jour et prochaines étapes. Création de `CONTEXT.md` pour les règles documentaires, l’architecture, les travaux livrés, l’état photo, les références ouvertes, les limites et la procédure des prochains lots. Création de `CHANGELOG.md`, distinct de ce journal détaillé des inventaires. Les rapports antérieurs restent conservés et datés.

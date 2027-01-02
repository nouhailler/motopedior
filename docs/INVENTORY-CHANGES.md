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

## 1959 — 23 décembre 2026

Quatre fiches ajoutées : Honda Benly CB92 Super Sports, Yamaha Sports 250S YDS-1, Ducati 200 Elite et Honda RC142 ; douze attestations annuelles sans doublons, dont la Bonneville T120 existante. Sept photos Commons locales avec licences et réserves de millésime/restauration. La validation d’existence par attestation reste limitée à sa période, sans modifier les véhicules antérieurs ni leurs caractéristiques. Total : 316 véhicules ; six tests dédiés. [Sources, crédits et limites](inventories/1959.md).

## 1960 — 23 décembre 2026

Quatre fiches : BMW R69S, BMW R27, Honda Dream CB72 Super Sport et Ariel Arrow ; treize continuités sans doublons et six photos Commons locales. Relations, dates et millésimes préservés ; photo Arrow à sous-version incertaine explicitement signalée. R50S documentée au registre, en attente de photo validée, sans substitution par une R50/R50/2. Snapshot des 316 véhicules, six tests dédiés ; total 320 véhicules. [Sources, crédits et limites](inventories/1960.md).

## 1961 — 23 décembre 2026

Quatre fiches : Honda Monkey Z100 de parc, CB77 Super Hawk 305 dans la gamme américaine, RC162 de Grand Prix et Ariel Golden Arrow ; douze attestations annuelles sans doublons. Huit photos locales, avec phare de CZ100 ajouté sur les Z100, galerie CB77 de 1963 et Golden Arrow carénée signalés. Les années de construction, de vente américaine et d’expédition européenne restent distinctes. Total 324 véhicules ; seize fiches dans le filtre 1961, quinze familles après regroupement Arrow/Super Sports. Snapshot des 320 véhicules et six tests dédiés. [Sources, crédits et limites](inventories/1961.md).

## 1962 — 23 décembre 2026

Quatre fiches : Yamaha YDS-2, Norton 650SS, Honda CL72 Scrambler et CR93 Benly Racing ; dix attestations annuelles sans doublons et six photos locales. La vue de groupe YDS-2 est explicitement partielle ; une galerie Norton de 1965 et les configurations CR93 course/route sont distinguées. Total 328 véhicules ; quatorze modèles documentés pour l’année. Snapshot des 324 véhicules, six tests dédiés, anciens modèles et médias préservés. Validation commune 1961–1962 : 338 tests JavaScript et cinq Python réussis, build PWA et catalogue intégral au précache de 6 202 413 octets sous 6 Mio ; aucun résultat mobile/Lighthouse revendiqué. [Sources, crédits et limites](inventories/1962.md).

## 1963 — 23 décembre 2026

Quatre fiches : Honda CZ100 construite avant série fin 1963, Honda 90 C200, Yamaha YG-1 et Triumph Tiger 90 bicylindre ; dix attestations annuelles sans doublons et six photos Commons locales. Production CZ100 1964 et fabrication T90 dès septembre 1962 restent distinctes du repère 1963 ; les illustrations de versions ou millésimes ultérieurs sont signalées. Total 332 véhicules, quatorze modèles documentés pour l’année ; snapshot des 328 fiches, six tests dédiés et anciens médias conservés. Validation : 344 tests JavaScript et cinq Python réussis, build PWA et catalogue intégral au précache de 6 281 193 octets sous le plafond inchangé de 6 Mio. [Sources, crédits et limites](inventories/1963.md).

## 1964 — 23 décembre 2026

Quatre fiches : Honda CS90/S90, Yamaha YA-6, Yamaha YDS-3 et BSA Lightning Rocket ; dix attestations et six photos locales, avec réserves de millésime et marché. CZ100 réutilisée en production annuelle sans changer sa construction avant série de 1963. Total 336 véhicules ; snapshot des 332 fiches et anciens médias conservés. Catalogue hors ligne partitionné sans perte et restitué sous la même URL, sans hausse du plafond par ressource. Six tests annuels et six de partitionnement ; 356 tests JavaScript et cinq Python réussis, build intégral de 6 359 137 octets en quatre parties validé. Recette réelle Chromium non lancée, contrôle automatique d’autorisation à sa limite d’utilisation. [Sources, crédits et limites](inventories/1964.md).

## 1965 — 23 décembre 2026

Quatre fiches : Honda CB450 première série, Yamaha YM1, Suzuki Colleda T20 et Royal Enfield Continental GT 250 britannique ; dix attestations annuelles et quatre photos locales. T20 Suzuki et Triumph distinctes ; Continental GT historique, lancement promotionnel 1964 et photo 1966 carénée explicités. Total 340 véhicules ; snapshot des 336 fiches, six tests dédiés et anciens modèles/médias conservés. Ensemble des 362 tests JavaScript et cinq Python réussi ; build de 6 428 213 octets restitué intégralement depuis quatre parties précachées, sous 6 Mio chacune. [Sources, crédits et limites](inventories/1965.md).

## 1966 — 23 décembre 2026

Quatre fiches : Honda C50 OHC, Kawasaki W1, Kawasaki A1 Samurai et Yamaha YDS-3C Big Bear Scrambler ; neuf attestations et six photos locales. W1 annoncée en 1965 et lancée en 1966 ; A1 routière distincte de l’A1R, YDS-3C reliée à la YDS-3 routière sans mélange des configurations. Treize fiches dans le filtre annuel pour douze familles. C50 néerlandaise `approximate` ; crédits et réserves de musée/millésime conservés. Total 344 véhicules ; snapshot des 340 fiches, six tests dédiés et anciens modèles/médias conservés. Ensemble des 368 tests JavaScript et cinq Python réussi ; build de 6 505 586 octets restitué intégralement depuis quatre parties précachées sous 6 Mio chacune. [Sources, crédits et limites](inventories/1966.md).

## 1967 — 24 décembre 2026

Quatre fiches : Honda Monkey Z50M, Yamaha DS5-E, Yamaha AS1-D et Kawasaki A7SS Avenger Street Scrambler ; cinq attestations et six photos locales, **348 véhicules**. Finition AS1-DX, variante Z50M F de 1968 et photo Avenger donnée 1968 signalées ; domaine public de la Z50M déclaré par le titulaire. C15 Star attestée par sa ligne 1967, R27/3TA/CZ100 non prolongées après 1966. Snapshot des 344 fiches, six tests dédiés et anciens modèles/médias conservés. [Sources, crédits et limites](inventories/1967.md).

## 1968 — 24 décembre 2026

Quatre fiches : Honda Dream CB250, Yamaha DT-1, Yamaha HS1 et Suzuki T500 ; cinq attestations et six photos locales, **352 véhicules**. Chiffres T500 du seul tableau 1968, réserves de CB250 K3/K4 et de la T500 de musée/galerie 1972 conservées. C15 non prolongée en 1968 ; A7SS réutilisée sans doublon. Snapshot des 348 fiches et six tests dédiés. Validation commune 1967–1968 : **380 tests JavaScript et cinq Python réussis**, build et catalogue intégral de 6 645 184 octets restitué depuis quatre parties sous 6 Mio chacune. Douze nouvelles vues inspectées ; aucun résultat navigateur/mobile/Lighthouse revendiqué. [Sources, crédits et limites](inventories/1968.md).

## 1969 — 24 décembre 2026

Quatre fiches : Kawasaki H1 Mach III, Yamaha DS6 routière, AT-1 et FS-1 ; cinq attestations et cinq photos locales, **356 véhicules**. CB750 Four existante réutilisée, dates prototype/export/vente distinguées ; T500 révisée attestée sans réécrire sa fiche initiale. T350 confirmée au registre mais différée en attente d’une photo routière, candidate de course écartée. Norton 650SS et Tiger 90 non prolongées après 1968. Snapshot des 352 fiches, six tests dédiés, anciens modèles/médias conservés. **386 tests JavaScript et cinq Python réussis**, build et catalogue intégral de 6 712 144 octets restitué depuis quatre parties sous 6 Mio chacune. [Sources, crédits et limites](inventories/1969.md).

## 1970 — 24 décembre 2026

Quatre fiches : Yamaha XS1, RT-1, BMW R75/5 et R60/5 ; deux attestations et six photos locales, **360 véhicules**. Gammes BMW 1969–1973 distinguées de leur présence documentaire en 1970 ; puissance R60/5 incertaine laissée inconnue, réserves de configuration des photos conservées. R69S non prolongée après 1969 ; Bonneville et A7SS réutilisées. DX250 confirmée au registre, différée en attente d’une photo validée. Snapshot des 356 fiches, six tests dédiés, anciens modèles/sources/médias conservés. **392 tests JavaScript et cinq Python réussis**, build et catalogue intégral de 6 780 462 octets restitué depuis quatre parties sous 6 Mio chacune. [Sources, crédits et limites](inventories/1970.md).

## 1971 — 24 décembre 2026

Trois fiches : Honda CB500 Four, Suzuki GT750 et Ducati 750 GT ; six photos locales, quatre continuations de fiches existantes et une attestation de série GT, **363 véhicules**. Prototype Ducati 1970 conservé, série 1971 visible par preuve annuelle sans doublon. Sources japonaises clarifiant les données CB500 et GT750, réserves K2/1972 et équipements modifiés conservés. HX90 confirmée au registre mais différée faute de photo validée ; A7SS à revoir avant 1972. Snapshot des 360 fiches, six tests dédiés, anciens modèles/sources/médias conservés. **398 tests JavaScript et cinq Python réussis**, build et catalogue intégral de 6 844 409 octets restitué depuis quatre parties sous 6 Mio chacune. [Sources, crédits et limites](inventories/1971.md).

## 1972 — 24 décembre 2026

Quatre fiches : Honda Dream CB350 Four, Suzuki GT380, Kawasaki 750 H2 Mach IV et Yamaha TX750 ; trois continuités et six photos locales, **367 véhicules**. CB350 Four lancée en juin 1972, GT380 à disque dès avril 1972, H2 historique séparée de la Ninja H2 moderne ; masses et cylindrées nominales non confondues. TX750 photographiée en 1973 en rénovation explicitement approximative, attributions et licences individuelles conservées. A7SS non prolongée après 1971 ; pistes T350/DX250/HX90 préservées. Snapshot des 363 véhicules, test 1971 figé, six tests dédiés, anciens modèles/sources/médias conservés. **404 tests JavaScript et cinq Python réussis**, build et catalogue intégral de 6 912 352 octets restitué depuis quatre parties sous 6 Mio chacune. [Sources, crédits et limites](inventories/1972.md).

## 1973 — 24 décembre 2026

Trois fiches : BMW R90S, Yamaha RD350 à air, Honda Elsinore CR250M ; trois continuités et cinq photos créditées, **370 véhicules**. Commercialisation japonaise CR250M dès 1972 distinguée du millésime 1973, Daytona Orange 1975 signalée. RD250/TX500 différées faute de photo fiable ; deux /5 à leur borne de 1973. Conversion locale des aperçus/métadonnées déjà obtenus après refus d’un téléchargement complémentaire pour limite du contrôle automatique, sans contournement ; 15 WebP de 960 px maximum réel. Snapshot des 367 véhicules, six tests dédiés, anciens modèles/médias préservés. **410 tests JavaScript + cinq Python**, build et catalogue intégral de **6 973 240 octets** restitué depuis quatre parties sous 6 Mio. [Sources, crédits et limites](inventories/1973.md).

## 1974 — 24 décembre 2026

Quatre fiches : Honda Dream CB400 Four 408, Ducati 750 SS Green Frame, Yamaha TZ750 A, Kawasaki KZ400 Twin ; six photos créditées et une continuité R90S, **374 véhicules**. Présentation Ducati 1973 sourcée séparément de sa construction 1974 ; importeur commun complété par `presentation_source_key` optionnel. Spécifications client/usine, cylindrées nominales, versions 398/408 et Twin/Z400J distinguées. Les deux /5 et la T120 non prolongées ; audit des attestations T120 antérieures à reprendre. Photo KZ400 de 499 px sans agrandissement, domaine public déclaré, autres originaux importés. Snapshot des 370 véhicules, six tests dédiés, anciens modèles/médias conservés. **416 tests JavaScript et cinq Python**, build et restitution de **7 044 506 octets** depuis quatre parties sous 6 Mio. Lot 1973 poussé avant ces ajouts 1974, inclus dans la livraison Git suivante. [Rapport, crédits et limites](inventories/1974.md).

## 1975 — 24 décembre 2026

Trois fiches : Honda Gold Wing GL1000, Suzuki RE-5 et Ducati 900 SS ; cinq photos créditées et une continuité R90S, **377 véhicules**. Présentation/production GL1000 de 1974 et ventes américaines 1975 séparées. RE-5 Wankel monorotor non compté comme un cylindre, masse à sec conservée. Prototype du moteur Ducati de 1973 non transféré à la moto de série. TT500 confirmée mais différée faute d’image fiable. Snapshot des 374 véhicules, six tests dédiés, anciens modèles/médias conservés. **422 tests JavaScript et cinq Python**, build et restitution de **7 100 644 octets** depuis quatre parties sous 6 Mio. État Git initial déjà propre/synchronisé sur 603cf8c ; ajouts 1975 inclus dans la livraison Git suivante. [Rapport, crédits et limites](inventories/1975.md).

## 1976 — 24 décembre 2026

Quatre fiches : Yamaha XT500, Suzuki GS750, BMW R100RS et Yamaha GX750/XS750 ; six photos créditées et une continuité R90S, **381 véhicules**. Spécifications GS/GX initiales séparées des évolutions ultérieures, présentation R100RS 1976 et série 1976–1984 distinctes des Monolever/records. Photos E/1977/export signalées, GX partiellement masquée en galerie et Kawasaki voisine identifiée séparément. R90S non prolongée après 1976 sans preuve ; TT500 et autres pistes différées conservées. Snapshot des 377 véhicules, six tests dédiés, anciens modèles/médias préservés. **428 tests JavaScript et cinq Python**, build et restitution de **7 171 140 octets** depuis quatre parties sous 6 Mio. Lot 1975 commité et poussé sur main dans **83dbdaf** avant ces ajouts 1976, initialement locaux et inclus dans la livraison Git avant 1977. [Rapport, crédits et limites](inventories/1976.md).

## 1977 — 30 décembre 2026

Quatre fiches : Honda Hawk II CB400T, Suzuki GS550, Kawasaki Z650 B1 et Yamaha Passol S50 ; sept photos créditées et deux continuités R100RS/GX750II, **385 véhicules**. Versions Honda, unités du couple Suzuki, chronologie Z650 et thermique/électrique distingués ; GX750II 67 PS attestée sans réécrire la fiche GX750 60 PS. R90S non prolongée après 1976, anciennes pistes et 88 fiches sans photo conservées. Snapshot des 381 véhicules, six tests dédiés, anciens modèles/médias préservés. **434 tests JavaScript et cinq Python**, build et restitution de **7 246 821 octets** depuis quatre parties sous 6 Mio. **1976 commité et poussé sur main dans d41676b avant 1977** ; ces ajouts 1977, initialement locaux, sont inclus dans la livraison Git avant 1978. [Rapport, crédits et limites](inventories/1977.md).

## 1978 — 30 décembre 2026

Quatre fiches : Honda CBX 1000, Yamaha SR500, Suzuki GS1000 et Kawasaki Z1-R ; six photos créditées et quatre continuités sans doublons, **389 véhicules**. Lancement CBX 1978 distinct des notices 1979 ; unités, cylindrées exactes et configurations initiales conservées. Évolutions GS750E/GS550E attestées sans réécrire les fiches initiales ; R90S/GX non reportées sans preuve. GS1000S et SR500 non datée signalées approximatives, Z1-R principale en 1600 px et latérale 640 px en galerie. Snapshot des 385 véhicules, six tests dédiés, anciens modèles/médias préservés. **440 tests JavaScript et cinq Python**, build et restitution de **7 320 949 octets** depuis quatre parties sous 6 Mio. **1977 commité et poussé sur main dans 809e74d avant 1978** ; ces ajouts 1978, initialement locaux, sont inclus dans la livraison Git avant 1979. [Rapport, crédits et limites](inventories/1978.md).

## 1979 — 30 décembre 2026

Quatre fiches : Honda CB900F, Kawasaki Z1300, Ducati 500 Pantah et Yamaha TZ350 client ; sept photos créditées, trois continuités et **393 véhicules**. Marchés/unités et préparations distingués, photos d’autres millésimes annotées ; six originaux et un aperçu TZ350 après limite de taille, sans agrandissement. Snapshot des 389 véhicules, six tests dédiés, anciens modèles/médias préservés. **446 tests JavaScript et cinq Python**, build et restitution de **7 399 616 octets** depuis quatre parties sous 6 Mio. **1978 poussé dans 52845fc avant 1979** ; ajouts 1979 initialement locaux, inclus dans la livraison Git avant 1980. [Sources, crédits et limites](inventories/1979.md).

## 1980 — 30 décembre 2026

Quatre fiches : Honda CB250RS, Yamaha RZ250, Suzuki GSX1100E et Yamaha XT250 ; six photos créditées, six attestations existantes et **397 véhicules**. BMW R80 G/S id8 réutilisée sans doublon : preuve annuelle 1980, revue globale et données brutes inchangées, photo 1981 signalée. Dates RZ, versions RS/RS-Z, conflits Suzuki et générations XT distingués. Snapshot des 393 véhicules, six tests dédiés, anciens modèles/médias préservés. **452 tests JavaScript et cinq Python**, build et restitution de **7 477 185 octets** depuis quatre parties sous 6 Mio. **1979 poussé dans 7d72368 avant 1980** ; ajouts 1980, initialement locaux, inclus dans la livraison Git avant 1981. [Sources, crédits et limites](inventories/1980.md).


## 1981 — 30 décembre 2026

Quatre fiches : Honda CBX400F, Suzuki GSX1100S Katana, Yamaha XV750 Special et Kawasaki GPz1100 B1 ; cinq photos créditées, trois continuités et **401 véhicules**. Présentation/série/lancement distincts, masses qualifiées, versions et millésimes de photos explicités ; chiffres non établis inconnus. Cinq originaux et 15 WebP sans agrandissement, anciens modèles/médias et pistes préservés. Snapshot des 397 véhicules, test 1980 figé, six tests dédiés ; **458 tests JavaScript et cinq Python**, build et restitution de **7 543 068 octets** depuis quatre parties sous 6 Mio chacune. **1980 poussé sur main dans 1b60ac8 avant 1981** ; ajouts **1981, initialement locaux, inclus dans la livraison Git avant 1982**. [Sources, crédits et limites](inventories/1981.md).


## 1982 — 31 décembre 2026

Honda VF750S Sabre, Honda CX500 Turbo, Yamaha XJ650 Turbo, BMW R80 ST ; 5 photos créditées, 3 continuités et **405 véhicules**. Sabre japonaise séparée de Magna/V65 ; masses sèches et équipées distinguées. XJ650 Turbo à carburateurs et marché export 1982 distincts des chiffres photo 1983. CX datée par exemplaire de musée, première fabrication inconnue et contradictions documentées. R80 ST distincte de G/S id8, notice BMW avec mention IA recoupée par un club indépendant. Snapshot des 401 véhicules, test 1981 figé, anciens modèles/sources/médias et pistes conservés. **464 tests JavaScript + cinq Python**, 69 modules sans double comptage du test ciblé. Build et restitution intégrale de **7 612 363 octets**, quatre parties précachées, maximum **2 334 786 octets** sous 6 Mio par ressource. Métadonnées v1.1.0 / 405 motos. Pas de nouvelle recette navigateur/mobile/Lighthouse ni score annoncé. **1981 poussé dans 76add63 avant 1982**. Ajouts 1982, initialement locaux, inclus dans la livraison Git avant 1983. [Sources, crédits et limites](inventories/1982.md).


## 1983 — 31 décembre 2026

Honda MVX250F, Suzuki RG250 Gamma, Yamaha RZ250R, BMW K100 ; 5 photos créditées, 3 continuités et **409 véhicules**. MVX V3 routière distincte de NS500 usine ; RG250 Gamma initiale et RZ250R YPVS distinguées des générations voisines ; K100 nue à quatre cylindres longitudinaux distincte des RS, K75 et versions seize soupapes. Dates, marchés et réserves photographiques conservés. Snapshot des 405 véhicules, test 1982 figé, anciens modèles/sources/médias et pistes conservés. **470 tests JavaScript + cinq Python**, 70 modules sans double comptage du test ciblé. Build et restitution intégrale de **7 680 732 octets**, quatre parties précachées, maximum **2 330 957 octets** sous 6 Mio par ressource. Métadonnées v1.1.0 / 409 motos. Pas de nouvelle recette navigateur/mobile/Lighthouse ni score annoncé. **1982 poussé dans 25fdd0d avant 1983**. Ajouts **1983, initialement locaux, inclus dans la livraison Git avant 1984**. [Sources, crédits et limites](inventories/1983.md).


## 1984 — 31 décembre 2026

Honda NS250R, Suzuki GSX750S Katana, Yamaha RZV500R, Kawasaki GPz900R Ninja ; 6 photos créditées, 3 continuités et **413 véhicules**. NS250R aluminium distincte de NS250F/NSR ; Katana 750 à phare escamotable distincte de 1982/1100 ; RZV japonaise 64 PS séparée des RD500LC/RZ500 export ; GPz900R 1984 sans chiffres universels tirés de tables 1986/1990. GSX-R400 confirmée mais différée faute de photo initiale attribuable. Snapshot des 409 véhicules, test 1983 figé, anciens modèles/sources/médias et pistes conservés. **476 tests JavaScript + cinq Python**, 71 modules sans double comptage du test ciblé. Build et restitution intégrale de **7 755 335 octets**, quatre parties précachées, maximum **2 328 316 octets** sous 6 Mio par ressource. Métadonnées v1.1.0 / 413 motos. Pas de nouvelle recette navigateur/mobile/Lighthouse ni score annoncé. **1983 poussé dans 6fa9c3c avant 1984**. Ajouts **1984, initialement locaux, inclus dans la livraison Git avant 1985**. [Sources, crédits et limites](inventories/1984.md).


## 1985 — 1er janvier 2027

Honda Rebel 250, Suzuki GSX-R750, Yamaha V-Max 1200 et BMW K75C ; six photos créditées, une continuité K100 et **417 véhicules**. Rebel japonaise MC13 233 cm³ distincte de la MC32 photographiée ; GSX-R japonaise SACS, présentation 1984/vente 1985 séparées ; V-Max américain initial sans chiffres des tableaux 1990/2009 ; K75C distinguée de S/RT/K100 et données de famille contextualisées. Snapshot des 413 véhicules, test 1984 figé, anciens modèles/sources/médias et pistes conservés. **482 tests JavaScript + cinq Python**, 72 modules sans double comptage du test ciblé. Build et restitution intégrale de **7 824 919 octets**, quatre parties précachées, maximum **2 324 925 octets** sous 6 Mio par ressource. Métadonnées v1.1.0 / 417 motos. Pas de nouvelle recette navigateur/mobile/Lighthouse ni score annoncé. **1984 commité et poussé sur main dans [ce31182](https://github.com/nouhailler/motopedior/commit/ce31182) avant 1985**. Ajouts **1985, initialement locaux, inclus dans la livraison Git avant 1986**. Aucun déploiement annoncé. [Sources, crédits et limites](inventories/1985.md).


## 1986 — 1er janvier 2027

Honda VFR750F RC24, Suzuki GSX-R1100, Yamaha FZX750 et Kawasaki GTR1000 ; six photos créditées, deux continuités BMW et **421 véhicules**. VFR750F japonaise distincte des colonnes VFR400 ; GSX-R1100 1052 SACS à cinq rapports séparée des 1127 et versions à liquide ; FZX initiale à six rapports distinguée du modèle exposé 1990 ; GTR1000 à cardan distincte de GPz1000RX et 1400GTR. Snapshot des 417 véhicules, test 1985 figé, anciens modèles/sources/médias et pistes conservés. **488 tests JavaScript + cinq Python**, 73 modules sans double comptage du test ciblé. Build et restitution intégrale de **7 893 999 octets**, quatre parties précachées, maximum **2 322 284 octets** sous 6 Mio par ressource. Métadonnées v1.1.0 / 421 motos. Pas de nouvelle recette navigateur/mobile/Lighthouse ni score annoncé. **1985 commité et poussé sur main dans [720c7d8](https://github.com/nouhailler/motopedior/commit/720c7d8) avant 1986**. Ajouts **1986, initialement locaux, inclus dans la livraison Git avant 1987**. Aucun déploiement annoncé. [Sources, crédits et limites](inventories/1986.md).


## 1987 — 1er janvier 2027

Honda VFR750R RC30, Suzuki GSX-R250, Yamaha FZR1000 Genesis et Kawasaki KLR650 ; six photos créditées, deux continuités BMW et **425 véhicules**. RC30 japonaise à 77 PS distincte des versions export/course ; GSX-R250 quatre cylindres distincte de la 250R 1989 et du bicylindre moderne ; FZR Genesis 989 séparée des EXUP ultérieures ; KLR650A à carburateur distinguée de Tengai, diesel et injection. Snapshot 421, test 1986 figé, anciens modèles/sources/médias et pistes conservés. **494 tests JavaScript + cinq Python**, 74 modules sans double comptage du test ciblé. Build et restitution intégrale de **7 963 477 octets**, quatre parties précachées, maximum **2 322 284 octets** sous 6 Mio par ressource. Métadonnées v1.1.0 / 425 motos. Pas de nouvelle recette navigateur/mobile/Lighthouse ni score annoncé. **1986 commité et poussé sur main dans [998f5eb](https://github.com/nouhailler/motopedior/commit/998f5eb) avant 1987**. Ajouts **1987, initialement locaux, inclus dans la livraison Git avant 1988**. Aucun déploiement annoncé. [Sources, crédits et limites](inventories/1987.md).


## 1988 — 1er janvier 2027

Honda Africa Twin XRV650, Honda Gold Wing GL1500, Suzuki RGV250 Gamma et Yamaha TDR250 ; six photos créditées, deux continuités BMW et **429 véhicules**. XRV650 RD03 distincte de la XRV750 existante ; GL1500 six cylindres fabriquée en Ohio avec chiffres de l’import japonais ; RGV VJ21 à 90° séparée des RG parallèles et VJ23 ; TDR de série distincte du prototype de rallye. Snapshot 425, test 1987 figé, anciens modèles/sources/médias et pistes conservés. **500 tests JavaScript + cinq Python**, 75 modules sans double comptage du test ciblé. Build et restitution intégrale de **8 034 041 octets**, quatre parties précachées, maximum **2 322 284 octets** sous 6 Mio par ressource. Métadonnées v1.1.0 / 429 motos. Pas de nouvelle recette navigateur/mobile/Lighthouse ni score annoncé. **1987 commité et poussé sur main dans [81a71bf](https://github.com/nouhailler/motopedior/commit/81a71bf) avant 1988**. Ajouts **1988, initialement locaux, inclus dans la livraison Git avant 1989**. Aucun déploiement annoncé. [Sources, crédits et limites](inventories/1988.md).


## 1989 — 1er janvier 2027

Honda CB-1, Suzuki Bandit 400, Yamaha XTZ750 Super Ténéré, BMW K1 ; 6 photos créditées, 2 continuités, 433 véhicules. Snapshot 429, test 1988 figé ; anciens modèles/sources/médias et pistes préservés. **506 tests JavaScript + cinq Python**, 76 modules sans double comptage du test ciblé. Build et restitution intégrale de **8 103 132 octets**, 4 parties précachées, maximum **2 322 284 octets** sous 6 Mio par ressource. Métadonnées v1.1.0 / 433 motos. Pas de nouvelle recette navigateur/mobile/Lighthouse ni score annoncé. **1988 commité et poussé sur main dans [8039a2d](https://github.com/nouhailler/motopedior/commit/8039a2d) avant 1989**. Ajouts **1989, initialement locaux, inclus dans la livraison Git avant 1990**. Aucun déploiement annoncé. [Rapport](inventories/1989.md).


## 1990 — 2 janvier 2027

Honda NSR250R, Suzuki VX800, Yamaha R1-Z, Kawasaki ZZR1100 ; 6 photos créditées, 2 continuités, 437 véhicules. Snapshot 433, test 1989 figé ; anciens modèles/sources/médias et pistes préservés. **512 tests JavaScript + cinq Python**, 77 modules sans double comptage du test ciblé. Build et restitution intégrale de **8 171 020 octets**, 4 parties précachées, maximum **2 322 284 octets** sous 6 Mio par ressource. Métadonnées v1.1.0 / 437 motos. Pas de nouvelle recette navigateur/mobile/Lighthouse ni score annoncé. **1989 commité et poussé sur main dans [938ec5e](https://github.com/nouhailler/motopedior/commit/938ec5e) avant 1990**. Ajouts **1990, initialement locaux, inclus dans la livraison Git avant 1991**. Aucun déploiement annoncé. [Rapport](inventories/1990.md).

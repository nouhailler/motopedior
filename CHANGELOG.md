# 📝 Changelog — MotoPedia

Ce journal décrit les livraisons du dépôt. Les dates sont celles des changements logiciels, pas les années de construction des motos. Les sources, décisions par modèle et validations historiques restent dans [le journal des inventaires](docs/INVENTORY-CHANGES.md), les [rapports annuels](docs/inventories/) et [CONTEXT.md](CONTEXT.md).

## 2026-12-24 — v1.1.0 : Menu Hamburger, Paramètres système, Mises à jour auto, Onboarding légal, Aide contextuelle & Sync 1946–1958

### ✨ Ajouté

- **Menu Hamburger par catégorie** (`src/components/HamburgerMenu.jsx`) : tiroir latéral accessible regroupant *Explorer le catalogue*, *Collections personnelles* (compteurs en direct), *Fonds documentaire* et *Système, aide & installation*.
- **Paramètres système & gestion des mises à jour** (`src/components/SystemSettingsModal.jsx`, `src/pwa/useAppUpdater.js`, `vite.config.js`, `src/sw.js`) :
  - Version (`v1.1.0`), **date de sortie** injectée à la compilation (`dist/version.json`, exclu du précache Workbox et servi via `NetworkOnly`) et **date de la dernière vérification** persistée dans `localStorage`.
  - Bouton **« Vérifier les mises à jour »** interrogeant `/version.json` et le service worker avec retour d’état en direct.
  - Bouton **« Forcer la mise à jour »** vidant le cache de navigation tout en préservant intégralement IndexedDB et le cache des favoris (`moto-pinned-v2`).
  - **Mises à jour automatiques en arrière-plan** (activables/désactivables) : vérification silencieuse au démarrage, au retour sur l’onglet, au retour réseau et toutes les 30 minutes.
- **Onboarding avec mentions légales** (`src/components/LegalOnboardingModal.jsx`) : guide de première visite avec case d’acceptation persistée et **clause explicite de non-responsabilité** indiquant que l’auteur n’est pas responsable des données fournies dans l’application ; relecture possible depuis le menu, les paramètres et le pied de page.
- **Onboarding contextuel & infobulles sur chaque écran** (`src/components/HelpTooltip.jsx`) : bandeaux explicatifs fermables/réaffichables par écran et infobulles `?` hover/focus/tactile sur chaque champ, filtre, sélecteur et bouton (correction incluse du double basculement focus+clic).
- **Logo & icônes PWA refondus** (`public/icon.svg`, `src/components/BrandLogo.jsx`, `public/icon-192.png`, `public/icon-512.png`, `public/icon-maskable-512.png` et `public/apple-touch-icon.png` 180×180 iOS). Manifest mis à jour (`id`, `scope`, icônes `any` et `maskable` séparées).
- **Bouton « Installer l’application »** (`src/components/PWAInstallModal.jsx`, `src/pwa/usePWAInstall.js`) : invite native `beforeinstallprompt` sur Chromium/Android/Desktop, masquage en mode `standalone`, et guide pas-à-pas dédié sur iOS Safari, Android et Desktop.
- **Synchronisation UI 1946–1958** : `HomeView.jsx` passe à **8 salles chronologiques symétriques (4 × 2)** en ajoutant *Salle VII (1946–1952)* et *Salle VIII (1953–1958)* ; `CatalogueView.jsx` et `ChronologyView.jsx` ajoutent les filtres `1946–1952`, `1953–1958` et `1946–1958`, en isolant strictement les **21 fiches sans date**.

### 📚 Documentation & captures

- Ajout de 8 captures d’écran réelles dans `docs/screenshots/` (hors `public/` pour préserver le budget de précache Workbox).
- Refonte de `README.md` avec logo, badges, sommaire, galerie de captures, guide d’installation/mises à jour et note légale.
- Mise à jour de `CONTEXT.md` et `CHANGELOG.md`.

### ✅ Vérifié

- Compilation `npm run build` (`vite build` + `check-offline-catalog.mjs`) réussie ; `dist/inventory.json` compacté à `5 859 999` octets (< `6 Mio`), `dist/version.json` et `dist/manifest.webmanifest` conformes, `version.json` exclu du précache Workbox.
- `tests/design-evolution.test.js` : **4/4 réussis** (aucun `prompt()`, `alert()` ni `location.reload()` dans les 9 fichiers UI surveillés).
- Vérification Playwright réelle (`1440×900` Noir & Ivoire, `375×812`, `320×568`) : onboarding légal, menu hamburger, paramètres système et vérification `/version.json`, guide d’installation, infobulles au clic, 8 salles chronologiques, chronologie `1953–1958`, **0 erreur JS**, **0 erreur console**, **0 image cassée**, **0 px de débordement horizontal** à `1440`, `375` et `320 px`.
- Limite honnête : l’invite d’installation native (`beforeinstallprompt`) et l’activation complète du service worker en arrière-plan nécessitent un hébergement de production en HTTPS sur navigateur compatible.

## 2026-12-22 — Lots 1956–1958 et documentation de reprise

### 🏍️ Ajouté

- **1956** : BMW R26, BMW R60, Norton Dominator 99, NSU Supermax250 et Yamaha YC-1 ; huit attestations de continuité de modèles déjà présents.
- **1957** : Harley-Davidson XL Sportster première série, Honda Dream C70 bicylindre, Yamaha YD-1, Ducati 175 Sport et Triumph Twenty One ; neuf continuités sans doublons.
- **1958** : Honda Super Cub C100, Ariel Leader, BSA C15 Star et Honda Dream CS71 ; neuf continuités sans doublons.
- **14 fiches et 26 attestations** au total, portant le catalogue de 298 à **312 véhicules**, avec 278 fiches vérifiées, 106 constructeurs, 107 marques, 768 sources, 39 lots de recherche et 257 attestations annuelles.
- **12 photos principales et 7 vues de galerie**, recherchées via l’API Wikimedia Commons, contrôlées individuellement, créditées et distribuées en WebP locaux. Les autres millésimes et configurations sont explicités.
- Scripts de préparation, découverte, publication isolée, fusion média et import historique pour chaque année ; sources et candidats archivés ; snapshots des 298, 303 et 308 véhicules précédant ces lots.
- Quinze nouveaux tests d’intégration : préservation, idempotence, preuves historiques, filtres, dates, exports JSON/CSV, données locales, fichiers médias et droits.
- Rapports détaillés [1956](docs/inventories/1956.md), [1957](docs/inventories/1957.md) et [1958](docs/inventories/1958.md).

### 📚 Documentation et décisions

- README enrichi en Markdown avec icônes, navigation, indicateurs actuels, dernières livraisons, liens et prochaines étapes ; les totaux historiques restent identifiés comme des états de livraison.
- Création de **CONTEXT.md** : objectifs, état mesuré, historique, architecture, sources de vérité, règles documentaires et photographiques, procédures de reprise, limites et plan d’action.
- Ajout dans CONTEXT de la liste complète des **88 fiches du catalogue média sans photo validée** et des pistes ouvertes par lot : **1 156 références**, dont les 108 du lot 1923, sans les assimiler à autant de modèles uniques.
- Création du présent **CHANGELOG.md**, complément du journal documentaire existant.
- La C15 conserve vente 1958 et millésime catalogue 1959 séparés ; la cylindrée nominale n’est pas convertie en valeur précise sans preuve. Les deux Dream C70/CS71 et les Cub restent distincts.
- Les fiches antérieures et données locales restent préservées. Les tests anciens sont figés sur les snapshots correspondants.

### ✅ Vérifié et limites

- **314 tests JavaScript et 5 tests Python réussis** ; build PWA réussi.
- Catalogue de production complet et précaché, **5 859 999 octets**, sous le budget partagé de 6 Mio.
- Les six photos de 1958 et leurs WebP ont été inspectés ; les 582 variantes référencées dans l’inventaire avant 1958 restent présentes.
- Yamaha YC-1 et Honda Dream C70 restent sans photo réutilisable validée. La présence d’une licence valide ne suffit pas à autoriser une substitution de modèle.
- Navigateur interactif, installation sur appareils mobiles et Lighthouse non exécutés pour ces lots ; aucun score 90+ n’est revendiqué. Les tâches de recette, couverture et montée en charge sont consignées dans CONTEXT.

## 2026-12-21 — Lots 1946–1955

Livraisons conservées dans les commits [3291e2f](https://github.com/nouhailler/motopedior/commit/3291e2f), [54277d5](https://github.com/nouhailler/motopedior/commit/54277d5) et [a7f6622](https://github.com/nouhailler/motopedior/commit/a7f6622).

- Reprise d’après-guerre et gammes de série documentées année par année, continuités sans doublons, médias Commons contrôlés et préservation des données locales.
- Périodes [1946](docs/inventories/1946.md), [1947](docs/inventories/1947.md), [1948](docs/inventories/1948.md), [1949](docs/inventories/1949.md), [1950](docs/inventories/1950.md), [1951](docs/inventories/1951.md), [1952](docs/inventories/1952.md), [1953](docs/inventories/1953.md), [1954](docs/inventories/1954.md) et [1955](docs/inventories/1955.md).
- Budget documentaire de précache porté à 6 Mio en 1950 avec constante partagée entre Workbox et le contrôle de build ; contenu intégral conservé et comparé.
- Distinction des prototypes, préséries et commercialisations : MP6, NSU Max, YA-1 notamment ; données incertaines et absences d’image maintenues explicitement.
- Catalogue porté à 298 fiches à l’issue de 1955.

## 2026-12-20 — Lots 1942–1945

[Livraison 0cded7b](https://github.com/nouhailler/motopedior/commit/0cded7b).

- Production de guerre, machines militaires et prototypes de la fin du conflit : [1942](docs/inventories/1942.md), [1943](docs/inventories/1943.md), [1944](docs/inventories/1944.md) et [1945](docs/inventories/1945.md).
- Dates de construction, usages militaires, side-cars et variantes distingués ; photos réutilisables créditées et millésimes voisins signalés.
- Gilera Marte et MP6 conservés sans photo validée plutôt qu’illustrés par un autre modèle. Catalogue porté à 257 fiches.

## 2026-12-19 — Filtres éditoriaux de période

[Livraison 0a6e28c](https://github.com/nouhailler/motopedior/commit/0a6e28c).

- Extension des périodes de catalogue vers 1937–aujourd’hui et adaptation des données/filtres. Les salles d’accueil, distinctes de ce filtre, restent à étendre au-delà de 1941.

## 2026-12-15 — Interface muséale et lots 1937–1941

Livraisons [a71fcb7](https://github.com/nouhailler/motopedior/commit/a71fcb7), [d0c44dd](https://github.com/nouhailler/motopedior/commit/d0c44dd) et [bad8849](https://github.com/nouhailler/motopedior/commit/bad8849).

- Refonte *The Motorcycle Heritage Archive*, thèmes Noir Musée/Ivoire d’Archive, composants modulaires, accueil éditorial, exposition et chiffres calculés.
- Galerie/collections harmonisées, chronologie, constructeurs, dossier en dix rubriques, navigation clavier et liens de partage conservés ; création de collections inline et navigation sans rechargement forcé.
- Audits, direction artistique, comparatifs et rapports de tests archivés dans [reports/design-evolution](reports/design-evolution/).
- Intégrations [1937](docs/inventories/1937.md), [1938](docs/inventories/1938.md), [1939](docs/inventories/1939.md), [1940](docs/inventories/1940.md) et [1941](docs/inventories/1941.md), avec licences, attestations et tests. Catalogue porté à 242 fiches.

## 2026-12-14 — Lots 1931–1936

Livraisons [d31d7e2](https://github.com/nouhailler/motopedior/commit/d31d7e2) et [7a23226](https://github.com/nouhailler/motopedior/commit/7a23226).

- Intégrations [1931](docs/inventories/1931.md), [1932](docs/inventories/1932.md), [1933](docs/inventories/1933.md), [1934](docs/inventories/1934.md), [1935](docs/inventories/1935.md) et [1936](docs/inventories/1936.md).
- Continuités annuelles, familles/variantes dédupliquées, sources réévaluées versionnées et candidats probables/rejetés séparés du catalogue confirmé.
- Photos revues, limites explicites, données locales et snapshots préservés. Catalogue porté à 213 fiches.

## 2026-11-25 — Lots 1928 et 1930

[Livraison 93c0916](https://github.com/nouhailler/motopedior/commit/93c0916).

- Rapports [1928](docs/inventories/1928.md) et [1930](docs/inventories/1930.md), sources et photos documentées, continuités annuelles et tests d’import.
- Catalogue porté à 145 fiches. L’importeur 1929 inachevé est conservé ; il ne constitue pas un lot annuel validé/importé. Aucune couverture exhaustive de 1927 ou 1929 n’est revendiquée.

## 2026-11-17 — Lots 1922–1926

Livraisons [0827d3b](https://github.com/nouhailler/motopedior/commit/0827d3b) et [fe42afd](https://github.com/nouhailler/motopedior/commit/fe42afd).

- Rapports [1922](docs/inventories/1922.md), [1923](docs/inventories/1923.md), [1924](docs/inventories/1924.md), [1925](docs/inventories/1925.md) et [1926](docs/inventories/1926.md).
- Registres de références ouvertes, sous-versions et périodes séparés des preuves de première construction ; recherche photographique, validation des droits, médias locaux et mises à jour additives.
- Catalogue porté à 118 fiches à l’issue de 1926 ; les nombreuses références non établies restent au registre de recherche.

## 2026-11-07 — Lots 1911–1921

[Livraison b0e098d](https://github.com/nouhailler/motopedior/commit/b0e098d).

- [1911–1920](docs/inventories/1911-1920.md) et [1921](docs/inventories/1921.md), variantes et modèles de compétition, usages militaires, données mécaniques sourcées et continuités de fabrication sans doublons.
- Statistiques/filtres documentaires, attestations annuelles et exports adaptés. Registres des candidats en attente séparés des véhicules confirmés.
- Catalogue porté à 86 véhicules à l’issue de 1921.

## 2026-11-04–06 — Socle PWA, pionniers et inventaires jusqu’à 1910

Historique initial du dépôt et [livraison 16d6ee3](https://github.com/nouhailler/motopedior/commit/16d6ee3).

- PWA React/Tailwind avec découverte visuelle, recherche, collections IndexedDB, Workbox, manifest et images optimisées.
- Chaîne Wikimedia Commons : collecte `imageinfo`/`extmetadata`, sélection éditoriale, droits par fichier, crédits et génération de WebP locaux ; Wikipédia en complément documentaire.
- Schéma historique 2 : dates indépendantes, valeurs nullables, sources/assertions/confiance, contradictions, constructeurs/marques, détection/fusion de doublons et archives.
- Migration conservatrice des dix-sept fiches initiales, sauvegardes et mises à jour locales additives ; exports JSON/CSV complets.
- Copeland, Reitwagen, Butler, [références 005–011](docs/EARLY-REFERENCES-005-011.md), [Peugeot 1898/ZL1901 et De Dion-Bouton1895](docs/PEUGEOT-DE-DION.md), lots [1890–1900](docs/INTEGRATION-1890-1900.md) et [1901–1910](docs/INTEGRATION-1901-1910.md).
- Catalogue porté à 52 fiches à l’issue de 1910. Les identifications et datations incertaines ne sont pas présentées comme acquises.

## 🧭 Travail ouvert

La liste de reprise est tenue dans [CONTEXT.md](CONTEXT.md) : photos manquantes/approximatives, références ouvertes, lots suivants à partir de 1959, couverture 1927/1929, salles d’après-guerre, recette mobile/PWA/accessibilité, Lighthouse, budget hors ligne et évolution vers plusieurs milliers de modèles. Les commits Git ne constituent pas à eux seuls une publication du site.

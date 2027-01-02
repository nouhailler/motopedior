<p align="center">
  <img src="public/icon.svg" alt="Logo MotoPedia" width="96" height="96" />
</p>

<h1 align="center">MotoPedia — The Motorcycle Heritage Archive</h1>

<p align="center">
  <strong>Encyclopédie historique et photographique des motocyclettes depuis 1867, avec dates documentées, crédits vérifiables et consultation hors ligne.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Version-1.1.0-c5965b?style=flat-square" alt="Version 1.1.0" />
  <img src="https://img.shields.io/badge/Fiches-437%20(403%20v%C3%A9rifi%C3%A9es)-75a385?style=flat-square" alt="437 fiches" />
  <img src="https://img.shields.io/badge/P%C3%A9riode-1867%E2%80%931990-181b1c?style=flat-square" alt="1867-1990" />
  <img src="https://img.shields.io/badge/PWA-Installable%20%26%20Hors%20ligne-27543e?style=flat-square" alt="PWA hors ligne" />
  <img src="https://img.shields.io/badge/React-19-61dafb?style=flat-square" alt="React 19" />
  <img src="https://img.shields.io/badge/Vite-6-646cff?style=flat-square" alt="Vite 6" />
</p>

<p align="center">
  <a href="https://github.com/nouhailler/motopedior">📦 Dépôt GitHub</a> ·
  <a href="#-aperçu-en-images">📸 Captures d’écran</a> ·
  <a href="#-installation--mises-à-jour">📲 Installer l’application</a> ·
  <a href="CONTEXT.md">🧭 Contexte</a> ·
  <a href="CHANGELOG.md">📝 Changelog</a> ·
  <a href="docs/INVENTORY-CHANGES.md">📚 Rapports historiques</a>
</p>

---

## 📑 Sommaire

- [📊 État actuel](#-état-actuel--1er-janvier-2027)
- [📸 Aperçu en images](#-aperçu-en-images)
- [✨ Nouveautés v1.1.0 (Navigation, Aide & PWA)](#-nouveautés-v110--ergonomie-aide-et-mises-à-jour)
- [📲 Installation & mises à jour](#-installation--mises-à-jour)
- [🎨 Interface éditoriale](#-interface-éditoriale-the-motorcycle-heritage-archive)
- [🚀 Développement](#-développement)
- [🗃️ Données et extension](#️-données-et-extension)
- [📷 Sources et validation photo](#-sources-et-validation-photo)
- [⚖️ Mentions légales & responsabilité](#️-mentions-légales--responsabilité)
- [🧭 Prochaines étapes](#-prochaines-étapes)

---

## 📊 État actuel — 1er janvier 2027

| Indicateur | État |
| --- | --- |
| 🏷️ Version applicative | **v1.1.0** (menu hamburger, paramètres système, auto-mises à jour, onboarding légal, infobulles) |
| Catalogue | **437 fiches**, dont **403 vérifiées** ; 27 non revues et 7 en cours de revue |
| Références | **106 constructeurs**, 107 marques et **1 150 sources** |
| Historique | **71 lots de recherche**, **412 attestations annuelles** ; dernier lot intégré : **1990** |
| Catalogue photo | **349 fiches illustrées**, **88 sans photo validée**, selon `public/motos.json` |
| Médias publiés | 424 utilisations de photos, 421 fichiers sources distincts ; versions WebP locales avec crédits |
| Recherche restante | **1 164 références en attente** dans les lots ; pistes non uniques |
| Validation | 512 tests JavaScript + 5 tests Python réussis ; build PWA et contrôle du précache réussis |

Le catalogue est une sélection documentée, pas encore un inventaire mondial exhaustif. Les fiches modernes de départ sont conservées : « dernier lot 1990 » décrit la progression des recherches historiques et non la date maximale de tous les modèles présents. Les compteurs photo décrivent le catalogue média ; l’inventaire historique conserve aussi ses propres médias, complétés à l’affichage lorsque nécessaire.

### 🆕 Livraisons 1956–1990

- **1956** : BMW R26, BMW R60, Norton Dominator 99, NSU Supermax et Yamaha YC-1 ; huit continuités, quatre photos principales et deux vues de galerie. La YC-1 reste sans photo validée.
- **1957** : Harley-Davidson XL Sportster initiale, Honda Dream C70, Yamaha YD-1, Ducati 175 Sport et Triumph Twenty One ; neuf continuités, quatre photos principales et trois vues de galerie. La Dream C70 reste sans photo validée.
- **1958** : Honda Super Cub C100, Ariel Leader, BSA C15 Star et Honda Dream CS71 ; neuf continuités, quatre photos principales et deux vues de galerie. La C15 distingue vente en 1958 et millésime catalogue 1959 ; les autres millésimes photographiés sont signalés.

- **1959** : Honda Benly CB92, Yamaha YDS-1, Ducati 200 Elite et Honda RC142 de compétition ; douze attestations sur les modèles existants, dont la Bonneville T120 réutilisée sans doublon. Quatre photos principales et trois vues de galerie.

- **1960** : BMW R69S, BMW R27, Honda Dream CB72 et Ariel Arrow ; treize continuités, six photos locales. Les réserves de millésime et de sous-version sont affichées ; la R50S reste au registre en attente d’une photo validée.

- **1961** : Honda Monkey Z100 de parc, CB77 dans la gamme américaine, RC162 de Grand Prix et Ariel Golden Arrow ; douze continuités, huit photos locales. Les envois européens de Z100 de 1962 ne sont pas une production 1961 ; la CB77 existait déjà en 1960.

- **1962** : Yamaha YDS-2, Norton 650SS, Honda CL72 Scrambler et CR93 Benly Racing ; dix continuités, six photos locales. La YDS-2 apparaît partiellement masquée dans une vue de groupe explicitement signalée.

- **1963** : Honda CZ100 achevée avant la série 1964, Honda 90 C200, Yamaha YG-1 et Triumph Tiger 90 bicylindre du millésime 1963 ; dix continuités, six photos locales. La fabrication de la T90 commence dès septembre 1962.

- **1964** : Honda Benly CS90/S90, Yamaha YA-6, Yamaha YDS-3 et BSA Lightning Rocket ; dix continuités, six photos locales. Le catalogue hors ligne est désormais réparti en parties puis restitué intégralement.

- **1965** : Honda Dream CB450, Yamaha YM1, Suzuki Colleda T20 et Royal Enfield Continental GT 250 britannique ; dix continuités et quatre photos locales. La promotion GT de 1964 reste distincte de la présence du modèle en 1965.

- **1966** : Honda Super Cub C50 OHC, Kawasaki W1, Kawasaki A1 Samurai et Yamaha YDS-3C Big Bear ; neuf continuités et six photos locales. W1 annoncée en 1965, lancée en 1966 ; scrambler YDS-3C et routière YDS-3 distinguées.

- **1967** : Honda Monkey Z50M, Yamaha DS5-E et AS1-D, Kawasaki A7SS Avenger ; cinq continuités et six photos locales. Les réserves de finition D/DX et de millésime sont conservées.

- **1968** : Honda Dream CB250, Yamaha DT-1 et HS1, Suzuki T500 ; cinq continuités et six photos locales. CB250 K3/K4 et T500 photographiées sont signalées comme approximatives pour la configuration initiale.

- **1969** : Kawasaki H1 Mach III, Yamaha DS6, AT-1 et FS-1 ; cinq attestations, dont la CB750 Four déjà présente, et cinq photos locales. T350 documentée au registre, intégration différée en attente d’une photo routière fiable.

- **1970** : Yamaha XS1, RT-1, BMW R75/5 et R60/5 ; deux continuités et six photos locales. Les BMW conservent leur début de production en 1969 ; photos signalées comme approximatives pour la configuration 1970. DX250 confirmée au registre, en attente de photo.

- **1971** : Honda CB500 Four, Suzuki GT750 et Ducati 750 GT ; six photos locales, quatre continuités et une preuve de production GT en 1971 distincte de son prototype 1970. HX90 confirmée au registre en attente de photo.

- **1972** : Honda Dream CB350 Four, Suzuki GT380, Kawasaki 750 H2 Mach IV et Yamaha TX750 ; trois continuités et six photos locales. Disque GT380 disponible dès avril 1972 ; TX750 photographiée en 1973 signalée comme approximative, H2 historique distincte de la Ninja moderne.

- **1973** : BMW R90S, Yamaha RD350 à air et Honda Elsinore CR250M ; trois continuités et cinq photos Commons locales. Vente japonaise CR250M dès 1972 distinguée du millésime 1973 ; R90S photographiée en livrée 1975 signalée. RD250 et TX500 confirmées au registre, en attente d’une image validée.

- **1974** : Honda CB400 Four 408, Ducati 750 SS Green Frame, Yamaha TZ750 A de compétition client et Kawasaki KZ400 Twin ; six photos Commons créditées, une continuité BMW R90S. Présentation Ducati en 1973 et construction 1974 séparées ; T120 et BMW /5 non prolongées.

- **1975** : Honda Gold Wing GL1000, Suzuki RE-5 et Ducati 900 SS ; cinq photos Commons et une continuité R90S. Production GL1000 dès 1974 et ventes 1975 séparées, rotor RE-5 distinct d’un cylindre, prototype du moteur Ducati distinct de la moto. TT500 confirmée au registre, en attente de photo fiable.

- **1976** : Yamaha XT500, Suzuki GS750, BMW R100RS et Yamaha GX750/XS750 ; six photos locales, versions/millésimes différents explicitement signalés. R90S à sa dernière borne documentée 1976, TT500 toujours différée. GS et GX initiales distinguées des évolutions ultérieures.

- **1977** : Honda Hawk II CB400T, Suzuki GS550, Kawasaki Z650 B1 et Yamaha Passol S50 ; sept photos locales. R100RS et évolution GX750II attestées sans doublons, R90S non prolongée. Versions manuelle/automatique, quatre/bicylindre et thermique/électrique séparées ; couple Suzuki recoupé avec l’archive japonaise.

- **1978** : Honda CBX 1000 six cylindres, Yamaha SR500, Suzuki GS1000 et Kawasaki Z1-R ; six photos locales et quatre continuités sans doublons. Chronologie CBX 1978/notice 1979 distinguée, unités et configurations initiales conservées ; GS1000S photographiée signalée comme autre version, Z1-R turbo exclue.

- **1979** : Honda CB900F, Kawasaki Z1300, Ducati 500 Pantah et Yamaha TZ350 de compétition-client ; sept photos locales, réserves de millésimes publiées et trois continuités sans doublons. Marchés Z1300, masses sèches/équipées et chiffres de motos préparées distingués.

- **1980** : Honda CB250RS, Yamaha RZ250, Suzuki GSX1100E et Yamaha XT250 ; six nouvelles photos locales et six attestations sur des fiches existantes. BMW R80 G/S conservée sous son identifiant `8`, sans doublon ni validation globale des anciennes données. Présentation RZ 1979 et vente 1980 séparées, conflit Suzuki 105/100 PS conservé.

- **1981** : Honda CBX400F, Suzuki GSX1100S Katana, Yamaha XV750 Special et Kawasaki GPz1100 B1 ; cinq photos locales et trois continuités, sans doublon. Présentation 1980 et série 1981 distinguées, Yamaha et galerie Honda signalées à millésime incertain.

- **1982** : Honda VF750S Sabre, Honda CX500 Turbo, Yamaha XJ650 Turbo, BMW R80 ST ; 5 photos locales et 3 continuités, sans doublon. Sabre japonaise séparée de Magna/V65 ; masses sèches et équipées distinguées. XJ650 Turbo à carburateurs et marché export 1982 distincts des chiffres photo 1983. CX datée par exemplaire de musée, première fabrication inconnue et contradictions documentées. R80 ST distincte de G/S id8, notice BMW avec mention IA recoupée par un club indépendant.

- **1983** : Honda MVX250F, Suzuki RG250 Gamma, Yamaha RZ250R, BMW K100 ; 5 photos locales et 3 continuités, sans doublon. MVX V3 routière distincte de NS500 usine ; RG250 Gamma initiale et RZ250R YPVS distinguées des générations voisines ; K100 nue à quatre cylindres longitudinaux distincte des RS, K75 et versions seize soupapes. Dates, marchés et réserves photographiques conservés.

- **1984** : Honda NS250R, Suzuki GSX750S Katana, Yamaha RZV500R, Kawasaki GPz900R Ninja ; 6 photos locales et 3 continuités, sans doublon. NS250R aluminium distincte de NS250F/NSR ; Katana 750 à phare escamotable distincte de 1982/1100 ; RZV japonaise 64 PS séparée des RD500LC/RZ500 export ; GPz900R 1984 sans chiffres universels tirés de tables 1986/1990. GSX-R400 confirmée mais différée faute de photo initiale attribuable.

- **1985** : Honda Rebel 250, Suzuki GSX-R750, Yamaha V-Max 1200 et BMW K75C ; six photos locales et une continuité, sans doublon. Rebel japonaise MC13 233 cm³ distincte de la MC32 photographiée ; GSX-R japonaise SACS, présentation 1984/vente 1985 séparées ; V-Max américain initial sans chiffres des tableaux 1990/2009 ; K75C distinguée de S/RT/K100 et données de famille contextualisées.

- **1986** : Honda VFR750F RC24, Suzuki GSX-R1100, Yamaha FZX750 et Kawasaki GTR1000 ; six photos locales et deux continuités BMW sans doublon. VFR750F japonaise distincte des colonnes VFR400 ; GSX-R1100 1052 SACS à cinq rapports séparée des 1127 et versions à liquide ; FZX initiale à six rapports distinguée du modèle exposé 1990 ; GTR1000 à cardan distincte de GPz1000RX et 1400GTR.

- **1987** : Honda VFR750R RC30, Suzuki GSX-R250, Yamaha FZR1000 Genesis et Kawasaki KLR650 ; six photos locales et deux continuités BMW sans doublon. RC30 japonaise à 77 PS distincte des versions export/course ; GSX-R250 quatre cylindres distincte de la 250R 1989 et du bicylindre moderne ; FZR Genesis 989 séparée des EXUP ultérieures ; KLR650A à carburateur distinguée de Tengai, diesel et injection.

- **1988** : Honda Africa Twin XRV650, Honda Gold Wing GL1500, Suzuki RGV250 Gamma et Yamaha TDR250 ; six photos locales et deux continuités BMW sans doublon. XRV650 RD03 distincte de la XRV750 existante ; GL1500 six cylindres fabriquée en Ohio avec chiffres de l’import japonais ; RGV VJ21 à 90° séparée des RG parallèles et VJ23 ; TDR de série distincte du prototype de rallye.

- **1989** : Honda CB-1, Suzuki Bandit 400, Yamaha XTZ750 Super Ténéré, BMW K1 ; 6 photos locales et 2 continuités sans doublon. Marchés, millésimes photographiés et champs inconnus explicités.

- **1990** : Honda NSR250R, Suzuki VX800, Yamaha R1-Z, Kawasaki ZZR1100 ; 6 photos locales et 2 continuités sans doublon. Marchés, millésimes photographiés et champs inconnus explicités.

Rapports détaillés : [1956](docs/inventories/1956.md), [1957](docs/inventories/1957.md), [1958](docs/inventories/1958.md), [1959](docs/inventories/1959.md), [1960](docs/inventories/1960.md), [1961](docs/inventories/1961.md), [1962](docs/inventories/1962.md), [1963](docs/inventories/1963.md), [1964](docs/inventories/1964.md), [1965](docs/inventories/1965.md), [1966](docs/inventories/1966.md), [1967](docs/inventories/1967.md), [1968](docs/inventories/1968.md), [1969](docs/inventories/1969.md), [1970](docs/inventories/1970.md), [1971](docs/inventories/1971.md), [1972](docs/inventories/1972.md), [1973](docs/inventories/1973.md), [1974](docs/inventories/1974.md), [1975](docs/inventories/1975.md), [1976](docs/inventories/1976.md), [1977](docs/inventories/1977.md), [1978](docs/inventories/1978.md), [1979](docs/inventories/1979.md), [1980](docs/inventories/1980.md), [1981](docs/inventories/1981.md), [1982](docs/inventories/1982.md), [1983](docs/inventories/1983.md), [1984](docs/inventories/1984.md), [1985](docs/inventories/1985.md), [1986](docs/inventories/1986.md), [1987](docs/inventories/1987.md), [1988](docs/inventories/1988.md), [1989](docs/inventories/1989.md), [1990](docs/inventories/1990.md). Le [CONTEXT](CONTEXT.md) conserve les règles, les limites, les commandes de reprise et le travail restant.

PWA mobile-first en français, avec React 19, Vite, Tailwind CSS 4, IndexedDB (`idb`), Fuse.js et Workbox via `vite-plugin-pwa`.

## 📸 Aperçu en images

> Captures réelles réalisées avec Playwright sur le build courant (`docs/screenshots/`, hors de `public/` pour ne pas alourdir le précache hors ligne).

| Accueil — *Noir Musée* | Accueil — *Ivoire d’Archive* |
| :---: | :---: |
| ![Accueil Noir Musée](docs/screenshots/home-noir-desktop.png) | ![Accueil Ivoire d’Archive](docs/screenshots/home-ivory-desktop.png) |

| Les 8 salles chronologiques (1867–1958) | Catalogue, filtres & infobulles |
| :---: | :---: |
| ![8 salles chronologiques](docs/screenshots/rooms-1867-1958.png) | ![Catalogue et infobulles](docs/screenshots/catalogue-filters-tooltips.png) |

| Menu Hamburger par catégorie | Paramètres système & mises à jour |
| :---: | :---: |
| ![Menu Hamburger](docs/screenshots/hamburger-menu.png) | ![Paramètres système](docs/screenshots/system-settings.png) |

| Onboarding & mentions légales | Version mobile (`375 px`) |
| :---: | :---: |
| ![Onboarding légal](docs/screenshots/onboarding-legal.png) | ![Mobile 375px](docs/screenshots/home-mobile-375.png) |

## ✨ Nouveautés v1.1.0 — Ergonomie, aide et mises à jour

- ☰ **Menu Hamburger par catégorie** (`HamburgerMenu.jsx`) : regroupe *Explorer le catalogue* (Accueil, Galerie, Découverte, Chronologie 1867–1958, Constructeurs), *Collections personnelles* (compteurs en direct), *Fonds documentaire* (Inventaire, Documentation & sources, Registre constructeurs, Tableau de bord & export) et *Système, aide & installation*.
- ⚙️ **Paramètres système** (`SystemSettingsModal.jsx`) : affiche la version installée (`v1.1.0`), la **date de sortie** du build, la **date de la dernière vérification**, l’état du service worker, un bouton **« Vérifier les mises à jour »** et un bouton **« Forcer la mise à jour »** (nettoie le cache de navigation **sans jamais effacer les collections ni les éditions IndexedDB**).
- 🔄 **Mises à jour automatiques en arrière-plan** (`src/pwa/useAppUpdater.js`, `src/sw.js`) : vérifie périodiquement `version.json` (exclu du précache Workbox, route `NetworkOnly`) au démarrage, au retour sur l’onglet, au retour de la connexion et toutes les 30 minutes, avec option d’activation/désactivation dans les paramètres.
- ⚖️ **Onboarding avec mentions légales** (`LegalOnboardingModal.jsx`) : affiché à la première visite et consultable à tout moment, incluant une **clause explicite de non-responsabilité** précisant que l’auteur n’est pas responsable des données historiques ou techniques fournies dans l’application.
- 💡 **Onboarding contextuel & infobulles** (`HelpTooltip.jsx`) : bandeaux d’aide fermables par écran et infobulles `?` accessibles au survol, au focus clavier et au toucher sur chaque champ, filtre, sélecteur et bouton (désactivables ou réaffichables depuis les paramètres).
- 🏛️ **Logo & icônes PWA refondus** (`public/icon.svg`, `BrandLogo.jsx`) : emblème roue/compas bronze et monogramme *M* assorti au thème *Noir Musée* / *Ivoire d’Archive*, avec icônes PNG dédiées (`icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png`).
- 📅 **Synchronisation 1946–1958** : l’accueil présente désormais **8 salles symétriques (4 × 2)** jusqu’à 1958 ; les fiches d’après-guerre ne sont plus classées avec les 21 repères réellement sans date.

## 📲 Installation & mises à jour

Un bouton **« Installer l’application »** est disponible dans l’en-tête desktop, le menu hamburger, les paramètres système, l’onboarding et le pied de page.

- **Android / Chrome / Edge / Brave** : déclenche l’invite native `beforeinstallprompt` lorsqu’elle est disponible, sinon affiche le guide étape par étape.
- **iPhone / iPad (Safari)** : affiche les instructions guidées (*Partager → Sur l’écran d’accueil*).
- **Application déjà installée** : le bouton d’installation est automatiquement masqué en mode `display-mode: standalone`.

> **Note de déploiement** : l’installation native et l’activation complète du service worker nécessitent de servir le build de production (`dist/`) en **HTTPS** (ou `localhost`).

## 🚀 Développement

```sh
npm install
npm run dev
npm run build
```

Le build statique se trouve dans `dist`. Le fichier `dist/version.json` est généré automatiquement à chaque compilation pour piloter la vérification des mises à jour.

## 🎨 Interface éditoriale (*The Motorcycle Heritage Archive*)

L’interface suit une présentation muséale double thème (**Noir Musée** par défaut et **Ivoire d’Archive** via le sélecteur d’en-tête, tokens CSS `--mp-*` dans `src/style.css` et `src/history/history.css`), structurée autour de composants modulaires (`src/components/`) :

- **Accueil éditorial (`HomeView.jsx`)** : couverture magazine asymétrique visible dès le premier écran (desktop et mobile) avec sélection vérifiée et crédits, recherche intégrée, guide contextuel, index documentaire calculé depuis `public/inventory.json`, exposition permanente (`1 + 4`), **8 salles chronologiques illustrées (1867–1958)**, consultations récentes (IndexedDB) et principaux constructeurs.
- **Encyclopédie & Collections (`CatalogueView.jsx`, `BikeCard.jsx`)** : galerie rythmée (cartes panoramiques périodiques et tri éditorial vérifié par défaut), filtres enrichis avec infobulles (y compris `1946–1952`, `1953–1958`, `1946–1958` et `Construction non datée`), mode Découverte (clavier/tactile), **Chronologie** (`ChronologyView.jsx`), **Constructeurs** (`ManufacturersDirectory.jsx`) et création inline de collections sans `prompt()` natif.
- **Dossier documentaire en 10 rubriques (`VehicleModal.jsx`, `src/history/Detail.jsx`)** : identité, validation et crédits photo, présentation historique, tableau technique, rail chronologique multi-dates, relations, sources, confiance `A`–`D`, contradictions conservées, collections et partage (`#moto=<id>`).
- **Rapports d’évolution** : l’audit initial, l’audit visuel correctif, les captures comparatives avant/après et le bilan final sont conservés dans `reports/design-evolution/`.

## 🗃️ Données et extension

`public/inventory.json` contient 320 fiches normalisées (dont 286 vérifiées, 106 constructeurs, 799 sources, 41 lots de recherche et 282 attestations annuelles), ainsi que les anciennes fiches non validées conservées pour compatibilité. Les 54 nouvelles candidates du lot 1901–1910 sont séparées dans `research_batches`, hors de la liste des véhicules. C’est la source historique chargée par `HistoryProvider`, puis conservée dans IndexedDB. `data/models.json` et le catalogue généré `public/motos.json` alimentent le pipeline iconographique ; ils ne remplacent pas les assertions documentaires de l’inventaire. Pour plusieurs milliers d’entrées, prévoir une API paginée, déplacer les filtres et la recherche côté API et charger les pages avec le même IntersectionObserver. Les collections référencent les identifiants techniques stables.

IndexedDB conserve les collections et les 20 dernières consultations. Workbox précache l’interface et les parties du catalogue, puis restitue un inventaire complet ; les images locales optimisées sont distribuées en trois tailles et mises en cache à la consultation. Un visuel de secours local remplace les photos absentes ou non validées. Les favoris restent propres à l’appareil ; pas de synchronisation serveur.

## ✅ Vérification

La compilation produit le manifest, les icônes PNG 192/512 et le service worker. Vérifier installation, offline et Lighthouse sur le build de production en HTTPS ; aucun score Lighthouse n’est annoncé sans mesure. Les spécifications sont indicatives et varient selon millésime et marché.

## 📷 Photos

Les photographies Wikimedia Commons sont accompagnées de leur page source dans le catalogue. Les éventuelles photos d’ambiance sont explicitement identifiées. Consulter les pages des fichiers pour les crédits et les licences.

## 🔎 Sources et validation photo

Commons est la source principale des photographies ; Wikipédia est uniquement une référence documentaire complémentaire. L’import n’est jamais exécuté à l’ouverture de la PWA.

- `data/models.json` : identifiants stables, données des motos, références Wikipédia et requêtes multilingues/variantes.
- `scripts/commons_sync.py --search` : recherche Commons avec `generator=search`, namespace 6, puis `prop=imageinfo`, `iiprop=url|size|mime|extmetadata` et `iiurlwidth=800`. Les résultats sont classés par correspondance textuelle et résolution ; ce score ne valide pas le modèle.
- `data/commons-inventory.json` : tous les candidats, miniatures, originaux, auteurs, descriptions, licences et métadonnées brutes. La collecte reprend au dernier modèle terminé. Supprimer une entrée de modèle pour relancer sa recherche.
- `data/photo-reviews.json` : décision éditoriale individuelle, statut `exact`, `approximate` ou rejet, date et justification. Un résultat automatique reste non validé jusqu’à cette étape. « Exact » signifie modèle identifié, pas certification du millésime ou de l’état mécanique.
- `scripts/commons_sync.py --publish` : relit les métadonnées de chaque fichier sélectionné, exclut les licences absentes, inconnues, restrictives, les attributions CC manquantes ou les restrictions supplémentaires non clarifiées. Les seuls formats automatiquement acceptés sont CC BY / BY-SA (versions explicites prises en charge), CC0 ou domaine public identifié. Les autres nécessitent une clarification, pas une supposition.
- `public/photo-inventory.json` : audit de chaque moto et des fichiers retenus ou rejetés. `public/photo-credits.json` : provenance complète des assets publiés.
- `scripts/wikipedia_sync.py` : résout les pages complémentaires et conserve leurs identifiants de révision. Cela ne certifie pas automatiquement les caractéristiques techniques.

```sh
python3 -m pip install -r scripts/requirements.txt
python3 scripts/commons_sync.py --search
# Contrôler visuellement les candidats et modifier data/photo-reviews.json.
python3 scripts/wikipedia_sync.py
python3 scripts/commons_sync.py --publish
python3 scripts/test_commons.py
npm run build
```

Les auteurs et liens de licence/source sont affichés sur les fiches, la grille et les vues immersives. Les versions WebP sont redimensionnées ; leur adaptation conserve la licence de l’original, notamment le partage à l’identique pour CC BY-SA. La licence de la photographie n’est pas celle de l’application entière. Toute incertitude fait afficher le visuel de remplacement ; aucun fichier rejeté n’est livré dans `public/images`.

### Hors ligne et stockage

L’interface, les données et les crédits sont précachés. Les photos autorisées sont servies localement et mises en cache à la consultation avec Workbox (`CacheFirst`, 90 variantes maximum, 30 jours, purge sur quota). Un cache distinct conserve les photos des collections et des 20 consultations récentes, avec 180 variantes maximum. Les variantes sont téléchargées lors de l’ajout ou de l’ouverture ; si le téléchargement échoue ou si le quota dépasse 90 %, l’application affiche un message lors de l’ajout aux favoris. Les images devenues inutiles sont retirées au chargement du garage ; les métadonnées IndexedDB restent disponibles. Une première connexion reste nécessaire pour télécharger les photos. La migration du service worker retire les anciens caches non validés.

Pour étendre le catalogue : importer les modèles par lots, ajouter les variantes de nom et traductions aux requêtes, réviser les correspondances et compléter les lacunes par des musées ou contributeurs avec droits documentés. Aucun résultat de musée ou d’archive n’est accepté automatiquement sans les mêmes informations de licence et de provenance.

## 🗂️ Historique des intégrations

Les totaux et résultats de test ci-dessous décrivent les étapes au moment de leur livraison. L’état courant est celui du tableau en tête de ce document ; les rapports anciens sont conservés comme traces de leurs validations.

## ⏳ Pionniers

Le catalogue inclut le Copeland Steam Bicycle (vers 1884–1885, vapeur), le Daimler Reitwagen (1885, essence, identifiant 15 conservé) et le Butler Petrol Cycle (construction en 1888, projet présenté en 1884, tricycle à essence). Les prototypes affichent un repère historique plutôt qu’une période de production. Les dates incertaines et les spécifications non documentées sont explicites. Les dessins d’archives sont signalés comme illustrations ; les répliques restent identifiées comme variantes proches. Les références primaires du Smithsonian, de Mercedes-Benz et du Science Museum complètent les liens Wikipédia.

## 📐 Inventaire historique, schéma 2

L’application inclut un inventaire chronologique à partir de 1867, sans prétendre posséder une fiche par année. Les 17 fiches originales sont conservées avec archive brute, six dates indépendantes, spécifications nullables, constructeurs/marques, sources, assertions, confiance A–D, contradictions, détection de doublons, fusion documentée et imports/exports sans écrasement silencieux.

Lire `docs/INVENTORY-AUDIT.md` pour l’audit préalable et le plan, et `docs/INVENTORY-TECHNICAL.md` pour le schéma, les migrations, les contrôles et les limites documentaires.

```sh
npm run migrate:history  # génération initiale, ne remplace pas un inventaire édité
npm test                # domaine, intégration IndexedDB et droits des photos
npm run build
```

IndexedDB passe de v1 à v2 sans suppression des collections. Les modifications documentaires sont locales à l’appareil ; les sauvegardes automatiques et l’export JSON complet conservent les états antérieurs. Les anciennes dates non qualifiées restent archivées au lieu d’être promues en dates de construction. Les fiches ne deviennent pas « vérifiées » par la seule présence d’un lien Wikipédia ou d’une photo.

### Références historiques 005–011

Sept fiches supplémentaires sont ajoutées avec leurs références et années proposées, distinctes des années effectivement documentées. Voir `docs/EARLY-REFERENCES-005-011.md`. Cette étape a porté le catalogue normalisé à 24 fiches. Les dates incertaines, variantes iconographiques et identifications non confirmées restent visibles ; aucune confusion de tricycle ou de millésime n’est masquée.

Les nouveautés éditoriales sont ajoutées à IndexedDB de façon additive et idempotente, avec sauvegarde préalable, sans remplacer les modifications locales. `npm run add:early-history` génère ces nouveaux enregistrements normalisés ; ne pas utiliser la migration initiale pour régénérer un inventaire documentaire enrichi.

### Peugeot 1898, ZL 1901 et De Dion-Bouton 1895

Cette étape a porté le catalogue à 27 entrées avec trois fiches documentées : prototype Peugeot présenté en 1898, Motobicyclette ZL présentée en 1901, et tricycle à essence De Dion-Bouton de 1895. Les dates de présentation restent distinctes de la construction. Deux photos Commons approuvées sont intégrées avec attribution ; le prototype de 1898 conserve un visuel de remplacement. Les références incertaines précédentes restent accessibles avec des liens vers ces alternatives. Voir `docs/PEUGEOT-DE-DION.md` et `npm run add:peugeot-de-dion`.

### Lot historique 1890–1900

Le catalogue contient désormais 34 fiches : les 14 références de ce lot réutilisent 7 fiches, ajoutent 4 modèles documentés et conservent 3 candidates non validées. `npm run add:1890-1900` génère les ajouts de façon idempotente. L’inventaire affiche les décisions, un focus statistique distinct des tricycles et une base de filtre séparant construction et présentation. La migration éditoriale conserve notes locales, favoris, consultations et sauvegardes. Le [rapport 1890–1900](docs/INTEGRATION-1890-1900.md) détaille chaque modèle, les sources, les limites et les 59 tests réussis.

### Lot historique 1901–1910

75 références examinées : 18 nouvelles fiches documentées (dont une variante), 3 réutilisations et 54 références en attente séparées de l’inventaire des véhicules. Cette livraison portait le catalogue à 52 fiches ; le compteur de la période compte 17 familles de motos sans recomptage de la variante Indian. Les 3 tricycles demandés restent des dossiers à documenter. `npm run add:1901-1910` est idempotent ; `npm run prepare:1901-media` prépare les requêtes iconographiques. Le [rapport 1901–1910](docs/INTEGRATION-1901-1910.md) détaille les 75 décisions, les sources, les conflits, les 4 photos Commons autorisées, la migration et les 77 tests réussis.

## Lot historique 1911–1920

18 fiches documentées ajoutées ; variantes reliées, 98 références en attente hors du catalogue confirmé. Voir le [rapport et les sources](docs/inventories/1911-1920.md) et l’[audit préalable](docs/inventories/1911-1920-audit.md). `npm run add:1911-1920` est idempotent et conserve les 52 fiches antérieures.

## Inventaire annuel 1921

16 nouvelles fiches et une continuité Nimbus sourcée, sans recréer la famille : 86 véhicules au total. Les 70 fiches antérieures sont préservées. Le lot compte 62 références, dont 45 en attente. Voir [audit](docs/inventories/1921-audit.md) et [rapport avec sources et décisions](docs/inventories/1921.md). Import : `npm run add:1921` ; préparation média : `npm run prepare:1921-media`.

## Inventaire annuel 1922

15 nouvelles fiches et une continuité Harley W/Sport Twin sans doublon : catalogue de 101 véhicules. Les 86 fiches antérieures restent intactes. Le registre comporte 138 références, dont 120 en attente (68 références de modèles/versions et 52 pistes de constructeurs). Voir [audit](docs/inventories/1922-audit.md) et [rapport, sources et décisions](docs/inventories/1922.md). Import : `npm run add:1922`, photos : `npm run prepare:1922-media`. Le build compacte le catalogue et vérifie son inclusion au précache hors ligne.

### Inventaire 1930

Le lot 1930 ajoute 20 fiches (19 familles et une variante) et quatre attestations annuelles sans remplacer les fiches antérieures. Le catalogue contient désormais 145 véhicules. L’import `npm run add:1930` est idempotent ; les décisions et réserves sont détaillées dans [le rapport 1930](docs/inventories/1930.md). Les 120 dossiers encore insuffisants restent au registre de recherche.

## Lots 1931 et 1932

Le lot 1931 ajoute 38 fiches et 10 attestations annuelles ; le lot 1932 ajoute 6 fiches et 22 attestations, en réutilisant les modèles déjà présents. Voir les rapports [1931](docs/inventories/1931.md) et [1932](docs/inventories/1932.md) pour les sources, décisions individuelles, limites et photos. Les 189 fiches comprennent les anciennes données conservées pour compatibilité : ce nombre ne désigne pas 189 modèles tous intégralement vérifiés.

## Lot 1933

Six nouvelles familles et 17 attestations de continuité, soit 195 fiches au catalogue. Cinq nouvelles fiches sont illustrées par des photos Commons attribuées ; la Mechanical Marvel conserve un visuel de remplacement. Sources et limites : [rapport 1933](docs/inventories/1933.md).

## Lot 1934

Six nouvelles fiches illustrées et 14 attestations de continuité ; 201 fiches au catalogue. La BMW R7 reste classée comme prototype physique. Les photos d’autres millésimes ou configurations sont signalées. [Sources et limites du lot 1934](docs/inventories/1934.md).

## Lot 1935

Six fiches et 12 attestations de continuité ajoutées ; catalogue de 207 fiches. [Sources et limites](docs/inventories/1935.md). Les photos non validées restent remplacées par le visuel de secours.

## Lot 1936

Six nouvelles fiches et 13 attestations annuelles ; catalogue de 213 fiches. Cinq photos Commons créditées et un visuel de secours pour la BSA Y13. [Sources et limites](docs/inventories/1936.md).

## Lot 1937

Cinq nouvelles fiches et 16 attestations annuelles, soit 218 fiches au catalogue. Quatre photos Commons attribuées ; BMW R6 conserve le visuel de secours. [Sources et limites](docs/inventories/1937.md).

## Lot 1938

Six nouvelles fiches et 12 attestations annuelles, soit 224 fiches au catalogue. Six photos Commons créditées, avec les autres millésimes signalés. [Sources et limites](docs/inventories/1938.md).

## Lot 1939

Six nouvelles fiches et 14 attestations annuelles, soit 230 fiches au catalogue. Cinq photos Commons créditées ; la Red Hunter250 conserve le visuel de secours. [Sources et limites](docs/inventories/1939.md).

## Lot 1940

Six nouvelles familles militaires et onze continuités de modèles existants, soit 236 fiches au catalogue. La WLA distingue prototype1939 et production limitée1940 grâce à une attestation supplémentaire. Six photos Commons créditées. [Sources et limites](docs/inventories/1940.md).

## Lot 1941

Six nouvelles fiches et neuf continuités, soit 242 fiches au catalogue. Six photos Commons créditées, avec les variantes et autres millésimes signalés. La WD/CO reste reportée en raison de sa datation contradictoire. [Sources et limites](docs/inventories/1941.md).

## Lot 1942

Quatre nouvelles fiches : Harley-Davidson 42 WLC et XA, Excelsior Welbike, Triumph 3HW. Trois continuités documentées, soit 246 véhicules au catalogue. Quatre photos Commons créditées avec variantes et millésimes incertains signalés. [Sources et limites](docs/inventories/1942.md).

## Lot 1943

Quatre nouvelles fiches : Royal Enfield WD/RE Flying Flea, Norton 16H militaire, DKW RT125-1 WH et Gilera Marte. Cinq continuités documentées, soit 250 véhicules au catalogue. Trois photos Commons créditées ; la Marte conserve un visuel de secours faute de photo identifiée et réutilisable validée. [Sources et limites](docs/inventories/1943.md).

## Lot 1944

Trois nouvelles fiches : Cushman Model 53 Airborne, DKW NZ350-1 et Indian Chief. Six continuités sans doublons, soit 253 véhicules. Trois photos Wikimedia créditées ; autres exemplaires et configurations clairement signalés. [Sources et limites](docs/inventories/1944.md).

## Lot 1945

Quatre nouvelles fiches : Piaggio MP6 (prototype construit), AJS 16M, BSA B31 et Harley-Davidson U. Quatre continuités documentées, soit 257 véhicules au catalogue. Trois photos Commons créditées d’autres millésimes ; le MP6 conserve le visuel de secours faute d’image identifiée et réutilisable validée. [Sources et limites](docs/inventories/1945.md).

## Lot 1946

Quatre nouvelles fiches : Vespa 98, Vincent Rapide Series B, Jawa 250 Pérák et IZH-350. Trois continuités sans doublons, soit 261 véhicules. Quatre photos Commons créditées avec les autres millésimes et variantes signalés. [Sources et limites](docs/inventories/1946.md).

## Lot 1947

Quatre nouvelles fiches : Lambretta125 A, BSA A7 longue course, Gilera500 Saturno Sport et Moto Guzzi Motoleggera65 Guzzino. Deux continuités sans doublons (BSA B31 et IZH-350), soit265 véhicules. Quatre photos Commons locales avec crédits et limites de correspondance. [Sources et limites](docs/inventories/1947.md).

## Lot 1948

Quatre nouvelles fiches : BMW R 24, Vespa 125, Lambretta B et BSA Bantam D1. Trois continuités sans doublons, soit 269 véhicules. Quatre photos Commons locales, créditées et accompagnées de leurs limites de correspondance. [Sources et limites](docs/inventories/1948.md).

## Lot 1949

Quatre nouvelles fiches : Honda Dream D, Triumph Thunderbird6T, Norton Dominator Model7 et Sunbeam S8. Quatre continuités sans doublons, soit 273 véhicules. Quatre photos Commons locales créditées avec les limites de correspondance affichées. [Sources et limites](docs/inventories/1949.md).

## Lot 1950

Quatre nouvelles fiches : BMW R25, BMW R51/2, Moto Guzzi Falcone et BSA A10 Golden Flash. Quatre continuités sans doublons, soit 277 véhicules. Quatre photos Commons locales créditées. Le budget de précache documentaire passe de 5 à 6 Mio pour conserver le catalogue complet hors ligne ; une constante commune à Workbox et au contrôle du build empêche leur divergence. [Sources et limites](docs/inventories/1950.md).

## Lot 1951

Quatre nouvelles fiches : Honda Dream E, BMW R25/2, BMW R51/3 et IZH-49. Six continuités sans doublons, soit 281 véhicules. Quatre photos Commons locales créditées avec leurs limites de correspondance. [Sources et limites](docs/inventories/1951.md).

## Lot 1952

Quatre nouvelles fiches : BMW R68, Norton Dominator88, Ducati Cruiser175 et NSU Max en présérie. Six continuités sans doublons, soit 285 véhicules. Quatre photos Commons locales créditées avec les écarts de millésime et de configuration signalés. [Sources et limites](docs/inventories/1952.md).

## Lot 1953

Quatre nouvelles fiches : BMW R25/3, Vespa125 U, Ducati98 Sport et DKW RT175. Huit continuités sans doublons, soit 289 véhicules. Trois photos Commons locales créditées ; aucune correspondance réutilisable de la Vespa U n’a pu être validée. La NSU Max conserve sa présérie1952 et reçoit une attestation de série1953. [Sources et limites](docs/inventories/1953.md).

## Lot 1954

Quatre nouvelles fiches : Honda Juno K-Type, Suzuki Colleda CO, Triumph T20 Tiger Cub et Moto Guzzi Zigolo 98 (vers 1954). Sept continuités sans doublons, soit 293 véhicules. Quatre photos Commons locales créditées ; la Tiger Cub photographiée date de 1963 et les différences de millésime sont signalées. La présentation de la Zigolo en 1953 reste distincte de la datation approximative de l’exemplaire. [Sources, crédits et limites](docs/inventories/1954.md).

## Lot 1955

Cinq nouvelles fiches : BMW R50, BMW R69, Yamaha YA-1, Piaggio Vespa150 GS et Suzuki Colleda COX. Cinq familles existantes sont attestées sans doublons, soit 298 véhicules. La YA-1 conserve son prototype et son démarrage de fabrication en 1954, avec une attestation indépendante de série et une commercialisation en 1955. Cinq images principales et deux vues de galerie sont créditées ; la COX est illustrée par une photo apparentée de CO90, clairement signalée. [Sources, crédits et limites](docs/inventories/1955.md).

## Lot 1956

Cinq nouvelles fiches : BMW R26, BMW R60, Norton Dominator Model99, NSU Supermax250 et Yamaha YC-1. Huit continuités sans doublons, soit 303 véhicules. Quatre fiches illustrées et deux vues de galerie supplémentaires, avec licences et réserves de correspondance affichées. La YC-1 conserve le visuel de remplacement faute de photo réutilisable validée ; la sous-version de la R60 photographiée reste incertaine. [Sources, crédits et limites](docs/inventories/1956.md).

## Lot 1957

Cinq nouvelles fiches : Harley-Davidson XL Sportster, Honda Dream C70, Yamaha YD-1, Ducati175 Sport et Triumph Twenty One T21. Neuf continuités sans doublons, soit 308 véhicules. Quatre fiches illustrées et trois vues de galerie supplémentaires, avec crédits et réserves de correspondance. Dream C70 sans photo réutilisable validée ; le Cub C70 et une Triumph mal identifiée sont écartés. [Sources, crédits et limites](docs/inventories/1957.md).

## Lot 1958

Quatre fiches : Honda Super Cub C100, Ariel Leader, BSA C15 Star et Honda Dream CS71 ; neuf continuités de modèles existants, soit **312 véhicules**. Les quatre fiches sont illustrées ; deux vues de galerie complètent les photos principales. Le millésime catalogue 1959 de la C15 ne remplace pas son année de vente 1958. [Sources, crédits et limites](docs/inventories/1958.md).

## Lot 1959

Quatre nouvelles fiches : Honda Benly CB92 Super Sports, Yamaha Sports 250S YDS-1, Ducati 200 Elite et Honda RC142 ; douze attestations annuelles sans doublons, dont la Bonneville T120 existante. Les quatre nouvelles fiches sont illustrées avec trois vues de galerie, soit sept photos Commons locales. Le catalogue atteint **316 véhicules**. [Sources, droits et réserves](docs/inventories/1959.md).

## Lot 1960

Quatre nouvelles fiches : BMW R69S, BMW R27, Honda Dream CB72 Super Sport et Ariel Arrow ; treize continuités sans doublons, six photos Commons locales. R50S documentée au registre de recherche, sans photo substituée. La photo Arrow est une illustration de famille dont la sous-version n’est pas certifiée. Total : **320 véhicules**. [Sources, crédits et limites](docs/inventories/1960.md).

## ⚖️ Mentions légales & responsabilité

Les informations historiques, techniques, chronologiques, photographiques et bibliographiques fournies dans MotoPedia le sont **« en l’état »**, à titre informatif et documentaire. L’auteur et éditeur de l’application **n’est pas responsable** des éventuelles erreurs, omissions, imprécisions ou de l’usage des données présentées. Les photographies issues de Wikimedia Commons conservent les licences et attributions de leurs auteurs respectifs.

## 🧭 Prochaines étapes

1. Compléter les **88 fiches sans photo validée** et améliorer les correspondances approximatives, avec contrôle de chaque fichier et de chaque licence.
2. Reprendre les pistes documentaires ouvertes, en particulier les lots anciens ; ne pas recréer les familles existantes. Les **108 pistes de 1923** font encore partie de ce registre.
3. Préparer le lot **1976** selon le processus documenté, puis poursuivre les décennies suivantes ; vérifier aussi les lacunes de couverture de 1927 et 1929.
4. Actualiser les salles éditoriales de l’accueil au-delà de 1958 et distinguer les modèles datés d’après-guerre des fiches réellement sans date.
5. Recetter le build sur mobile : installation, mises à jour, hors ligne, favoris, galeries, gestes, accessibilité et Lighthouse. Le score 90+ reste un objectif à mesurer.
6. Préparer le chargement par lots/API pour plusieurs milliers de modèles, en conservant une consultation hors ligne cohérente et les sauvegardes des utilisateurs.

La liste complète, les fichiers concernés et les critères de validation figurent dans [CONTEXT.md](CONTEXT.md). Un push GitHub ne constitue pas un déploiement du site ; l’ancienne URL de démonstration n’est pas une preuve de publication de cette version.

## Lot 1961

Quatre nouvelles fiches : Honda Monkey Z100, CB77 Super Hawk 305 (gamme américaine), RC162 et Ariel Arrow Super Sports/Golden Arrow ; douze attestations, huit photos Commons locales. Total après ce lot : **324 véhicules**. Le filtre annuel retourne seize fiches et le compteur de familles quinze, Arrow standard et Super Sports étant liées. [Sources, crédits et réserves](docs/inventories/1961.md).

## Lot 1962

Quatre nouvelles fiches : Yamaha Sports YDS-2, Norton Dominator 650SS, Honda Dream CL72 Scrambler et CR93 Benly Racing ; dix attestations annuelles sans doublons, six photos Commons locales. Total : **328 véhicules**. La vue de groupe YDS-2, le millésime 1965 de la galerie Norton et les configurations course/route de CR93 sont explicités. [Sources, crédits et limites](docs/inventories/1962.md).

## Lot 1963

Quatre nouvelles fiches : Honda Monkey CZ100, Honda 90 C200, Yamaha YG-1 et Triumph Tiger 90 bicylindre ; dix attestations annuelles sans doublons et six photos Commons locales. Total : **332 véhicules**. Construction CZ100 fin 1963 et production 1964, gamme T90 1963 et début de fabrication 1962 restent distincts ; les autres versions ou millésimes photographiés sont signalés. [Sources, crédits et limites](docs/inventories/1963.md).

## Lot 1964

Quatre fiches : Honda CS90/S90, Yamaha YA-6, Yamaha YDS-3 et BSA A65L Lightning Rocket ; dix attestations et six photos locales. Total après ce lot : **336 véhicules**. Les réserves de marché et millésime sont affichées ; CZ100 attestée en production sans doublonner sa construction avant série de 1963. [Rapport, sources et crédits](docs/inventories/1964.md).

## Lot 1965

Quatre fiches : Honda Dream CB450, Yamaha YM1, Suzuki Colleda 250 T20 et Royal Enfield Continental GT 250 ; dix attestations, quatre photos locales, **340 véhicules**. La T20 Suzuki reste distincte de la Triumph T20 ; la GT historique britannique reste distincte des modernes 535/650. [Rapport, sources et crédits](docs/inventories/1965.md).

## Lot 1966

Quatre fiches : Honda Super Cub C50 OHC, Kawasaki 650-W1, Kawasaki A1 Samurai et Yamaha YDS-3C Big Bear Scrambler ; neuf attestations, six photos locales et **344 véhicules**. Le filtre retourne treize fiches pour douze familles, la scrambler étant une variante de la YDS-3. La C50 photographiée aux Pays-Bas reste `approximate` pour la configuration japonaise initiale. [Rapport, sources et crédits](docs/inventories/1966.md).

## Lots 1967–1968

Huit fiches ajoutées et dix attestations annuelles sans doublons, avec **douze photos Commons locales créditées**. Total : **352 véhicules**. Les années de vente, périodes de gamme et configurations photographiées restent distinguées. [Rapport 1967](docs/inventories/1967.md) · [Rapport 1968](docs/inventories/1968.md).

## Lot 1969

Quatre fiches illustrées ajoutées, cinq attestations sans doublons et **356 véhicules**. Cinq photos Commons créditées ; la CB750 existante est documentée pour 1969 et la T350 de course n’est pas utilisée pour représenter une routière de série. [Rapport, sources et crédits](docs/inventories/1969.md).

## Lot 1970

Quatre fiches illustrées, deux attestations sans doublons et **360 véhicules**. Six photos Commons créditées ; dates de gamme BMW 1969–1973 et présence documentaire en 1970 distinguées. La DX250 attend une photo réutilisable validée. [Rapport, sources et crédits](docs/inventories/1970.md).

## Lot 1971

Trois fiches illustrées et **363 véhicules**. Six photos Commons créditées, avec réserves K2 Honda et Ducati 1972 ; cinq attestations dont la production GT 1971, sans doubler son prototype connu en 1970. La HX90 attend une photo validée. [Rapport, sources et crédits](docs/inventories/1971.md).

## 📡 Catalogue hors ligne depuis 1964

Le catalogue intégral de **6 844 409 octets** est conservé et servi sous la même URL. Workbox précache **quatre parties**, chacune sous le plafond inchangé de 6 Mio ; la restitution est contrôlée sans perte. Ce découpage ne remplace pas une future pagination ni les mesures de mémoire et de démarrage. [Architecture, tests et recette réelle à lancer](docs/OFFLINE-CATALOG.md). Le test Chromium n’a pas été exécuté, son lancement ayant été bloqué par la limite du contrôle automatique d’autorisation ; aucun score Lighthouse n’est revendiqué.

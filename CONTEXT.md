# 🧭 CONTEXT — MotoPedia

**État de référence : 24 décembre 2026, Europe/Zurich. Version applicative : v1.1.0. Dernier lot annuel intégré : 1958.** Ce fichier sert à reprendre le projet sans perdre ses choix documentaires, les travaux réalisés ni les tâches restantes. Les détails par modèle restent dans les JSON et rapports liés : les résumer ici ne les remplace pas.

## 1. 🎯 Demande et direction du produit

MotoPedia est une PWA française, mobile-first, consacrée à l’histoire mondiale des motocyclettes. L’intention initiale est une encyclopédie exhaustive de 1885 à aujourd’hui ; le périmètre documentaire a été étendu à 1867 pour les précurseurs. Cette ambition ne signifie pas que toutes les années, tous les pays ou tous les modèles sont déjà couverts.

La photo reste prioritaire : grande image, expérience immersive, interface sobre sur fond sombre, texte secondaire et crédits discrets mais lisibles. La demande initiale vise environ 70 % de l’écran pour la photo et un mode découverte par swipe. La version présente une entrée éditoriale muséale ; la découverte immersive est disponible dans l’Encyclopédie, mais n’est pas le mode d’ouverture par défaut. L’occupation réelle de l’écran et les gestes restent à recetter sur appareils mobiles.

Fonctions demandées et conservées : menu hamburger par catégorie, paramètres système avec dates de sortie/vérification et mises à jour manuelles/forcées/automatiques, onboarding avec mentions légales de non-responsabilité, aide contextuelle et infobulles sur chaque champ, bouton d’installation PWA, nouveau logo/icônes, grille progressive, fiche et galerie, description dépliable, plein écran, favoris, partage, recherche floue et filtres, collections, consultation hors ligne et enrichissement futur à plusieurs milliers de modèles. La fidélité historique, la conservation des données locales et l’absence de doublons priment sur le remplissage artificiel des fiches.

## 2. 📊 État mesuré du dépôt

| Indicateur | Valeur et périmètre |
| --- | --- |
| Version applicative | **v1.1.0** (`package.json`, `dist/version.json`) |
| Véhicules historiques | 312, dans `public/inventory.json` |
| Revue des fiches | 278 `verified`, 7 `in_review`, 27 `unreviewed` |
| Existence documentée | 292 `existence_verified:true` ; ce champ ne signifie pas revue globale terminée |
| Constructeurs / marques | 106 / 107 |
| Sources | 768 |
| Lots de recherche | 39 |
| Attestations annuelles | 257 |
| Références encore ouvertes | 1 156 lignes `pending`, hors lignes `assessment:rejected` ; elles ne correspondent pas à 1 156 modèles uniques |
| Catalogue média `public/motos.json` | 312 lignes : 32 photos principales `exact`, 192 `approximate`, 88 `none` |
| Médias du catalogue photo | 235 utilisations de photos, 232 fichiers sources distincts, 702 chemins WebP distincts |
| Médias inscrits dans le seul inventaire historique | 190 fiches illustrées, 122 sans photo ; 201 utilisations de photos et 600 chemins WebP |
| Catalogue historique compacté en production | 5 859 999 octets ; budget par fichier de 6 Mio (6 291 456 octets) |
| Validation courante | Build PWA + `check-offline-catalog.mjs` + `tests/design-evolution.test.js` (4/4) + recette Playwright (`1440`, `375`, `320` : 0 erreur JS/console, 0 débordement) |

La différence entre les deux compteurs photo est attendue dans l’architecture actuelle : `src/main.jsx` complète les fiches historiques sans photo autorisée avec les médias approuvés de `motos.json`. Une photo historique déjà approuvée reste prioritaire. Ne pas supprimer ce raccordement, ne pas annoncer 122 absences dans l’interface à partir du seul inventaire, et ne pas remplacer globalement les fiches locales pour aligner artificiellement les fichiers.

La progression des lots s’arrête à 1958 ; le catalogue conserve des modèles modernes de la démo d’origine, dont les dates et données n’ont pas toutes été validées. Il ne faut donc pas confondre dernière année de recherche intégrée, année portée par un identifiant, année de présentation et première construction prouvée.

## 3. ✅ Ce qui a été livré

### 3.1 Application et expérience visuelle

- React 19, Vite 6, Tailwind CSS 4, interface française et responsive.
- Refonte éditoriale sous le titre visuel *The Motorcycle Heritage Archive*, tout en conservant le nom de PWA MotoPedia.
- **Logo & icônes PWA refondus** : `public/icon.svg`, `src/components/BrandLogo.jsx`, `public/icon-192.png`, `public/icon-512.png`, `public/icon-maskable-512.png` (zone de sécurité dédiée `purpose: maskable`) et `public/apple-touch-icon.png` (180×180 iOS).
- **Menu Hamburger par catégorie (`HamburgerMenu.jsx`)** : navigation tiroir accessible regroupant Exploration, Collections personnelles (compteurs en direct), Fonds documentaire, Système, Aide, Mentions légales et Installation.
- **Paramètres système (`SystemSettingsModal.jsx`) & mises à jour (`src/pwa/useAppUpdater.js`, `src/sw.js`)** : version et date de sortie injectées au build (`dist/version.json`, exclu du précache Workbox, route `NetworkOnly`), date de dernière vérification persistée, vérification manuelle, mise à jour forcée préservant IndexedDB et `moto-pinned-v2`, et vérifications automatiques périodiques en arrière-plan (démarrage, `visibilitychange`, `online`, toutes les 30 min).
- **Onboarding & mentions légales (`LegalOnboardingModal.jsx`)** : accueil guidé pour novices avec clause explicite de non-responsabilité sur les données fournies, validation persistée à la première visite et relecture accessible depuis le menu, les paramètres et le pied de page.
- **Onboarding contextuel & infobulles (`HelpTooltip.jsx`)** : bandeaux explicatifs fermables par écran (`home`, `catalogue`, `collections`, `chronology`, `manufacturers`, `inventory`) et infobulles `?` hover/focus/tactile sur chaque champ, filtre, sélecteur et commande (réaffichables/désactivables dans les paramètres).
- **Bouton « Installer l’application » (`PWAInstallModal.jsx`, `src/pwa/usePWAInstall.js`)** : gère `beforeinstallprompt`, masque l’action en mode `standalone` et fournit un guide dédié iOS Safari / Android / Desktop en repli.
- Thèmes **Noir Musée** par défaut et **Ivoire d’Archive**, préférence locale et tokens `--mp-*`.
- Accueil avec pièce à la une choisie parmi les fiches vérifiées illustrées, exposition principale et quatre compléments, recherche, chiffres calculés, **8 salles chronologiques symétriques (1867–1958)** (les 21 fiches réellement sans date restent isolées dans la bande hors chronologie), consultations récentes et constructeurs.
- Encyclopédie avec grille, tri éditorial/chronologique/alphabétique, rendu par tranches de dix, `IntersectionObserver` et bouton de chargement supplémentaire.
- Recherche Fuse.js et filtres marque, pays, catégorie, époque (`1946–1952`, `1953–1958`, `1946–1958`, `Construction non datée`), statut ; filtres documentaires plus précis dans l’Inventaire.
- Mode Découverte avec une machine à la fois, gestes horizontaux et flèches clavier.
- Dossier moto avec galerie, plein écran, description dépliable, navigation précédente/suivante, rubriques historiques et techniques, crédits, niveau de confiance et sources.
- Partage natif si disponible, solution de repli, liens `#moto=<id>` et résolution des redirections.
- Annuaire et dossiers de constructeurs, recherche et filtre pays ; les dates juridiques inconnues restent affichées comme non documentées.
- Collections locales **Mes favoris**, **À tester**, **Ma prochaine moto**, collections personnalisées et vingt dernières consultations.
- Édition documentaire locale, sources, assertions, contradictions, revues, détection/fusion de doublons, import/export JSON et CSV complets, sauvegardes et tableau de bord.
- Captures d’écran actuelles enregistrées dans `docs/screenshots/` (hors `public/` afin de ne pas alourdir le précache PWA) et intégrées au `README.md`.

Les audits, choix visuels, comparatifs et validations antérieures sont conservés dans [reports/design-evolution](reports/design-evolution/). Leurs nombres et limites décrivent leur date de réalisation ; par exemple, l’ancien blocage Pillow du rapport de tests ne décrit plus l’environnement courant, où les cinq tests Python réussissent.

### 3.2 Migration et données historiques

Les dix-sept fiches initiales et leurs identifiants ont été conservés avec archive brute. Le schéma 2 distingue six dates, présentation, construction documentée, techniques nullables, structures constructeurs/marques, preuves au champ, fiabilité A–D et contradictions. La migration IndexedDB v1 → v2 n’efface pas les collections.

Les ajouts éditoriaux sont additifs et idempotents : pas de remplacement silencieux des modifications locales. Les sources réévaluées peuvent être versionnées ; les conflits sont conservés et signalés. Les variantes et véhicules apparentés restent distingués des familles de motos à deux roues.

Points historiques à ne pas perdre :

- Copeland Steam Bicycle : datation contradictoire conservée ; le repère Smithsonian vers 1884–1885 n’efface pas l’autre assertion.
- Daimler Reitwagen : identifiant historique `15` conservé.
- Butler Petrol Cycle : projet/présentation 1884 et construction 1888 séparés ; tricycle apparenté, pas une moto à deux roues.
- Références 005–011 : Hildebrand & Wolfmüller, Roper second modèle, De Dion-Bouton, Millet, Excelsior britannique, Werner et Peugeot ; les années demandées ne deviennent pas automatiquement des premières constructions certifiées.
- Peugeot : première moto présentée en 1898, motobicyclette ZL présentée en 1901 ; la référence 1899 incertaine reste documentée sans fusion arbitraire.
- De Dion-Bouton : tricycle à essence de 1895 documenté ajouté conformément au choix de l’utilisateur ; la référence « motorised bicycle » incertaine est conservée séparément.
- Les listes américaines des années 1910 et les variantes Harley-Davidson, Indian, Henderson, Flying Merkel, etc. sont traitées par famille, sources et décisions de recherche, sans création automatique d’un doublon à chaque année citée.
- Les périodes proposées dans les listes historiques peuvent désigner construction, vente ou millésime d’un objet ; elles ne fixent pas toutes le tout premier exemplaire.
- Exemples récents : BMW R7 et Piaggio MP6 restent des prototypes ; la NSU Max conserve sa présérie 1952 et sa série attestée 1953 ; la YA-1 conserve prototype/fabrication 1954 et vente/série 1955.

Références de méthode : [audit](docs/INVENTORY-AUDIT.md), [schéma et migrations](docs/INVENTORY-TECHNICAL.md), [premières références](docs/EARLY-REFERENCES-005-011.md), [Peugeot et De Dion-Bouton](docs/PEUGEOT-DE-DION.md), [journal complet](docs/INVENTORY-CHANGES.md).

### 3.3 Dernières intégrations, à inclure dans cette livraison Git

| Lot | Nouveaux modèles | Continuités et photos |
| --- | --- | --- |
| 1956 | BMW R26, BMW R60, Norton Dominator 99, NSU Supermax, Yamaha YC-1 | 8 continuités ; 4 photos principales et 2 vues de galerie. YC-1 sans photo validée. Rapport [1956](docs/inventories/1956.md). |
| 1957 | Harley-Davidson XL Sportster initiale, Honda Dream C70, Yamaha YD-1, Ducati 175 Sport, Triumph Twenty One | 9 continuités ; 4 photos principales et 3 vues de galerie. Dream C70 sans photo validée. Rapport [1957](docs/inventories/1957.md). |
| 1958 | Honda Super Cub C100, Ariel Leader, BSA C15 Star, Honda Dream CS71 | 9 continuités ; 4 photos principales et 2 vues de galerie. Les quatre nouvelles fiches ont une photo. Rapport [1958](docs/inventories/1958.md). |

Les lots 1956 et 1957 étaient déjà présents localement, non commités à l’ouverture du travail 1958. Ils ont été conservés. Les trois lots ajoutent au total **14 fiches**, **26 attestations**, **12 photos principales** et **7 vues de galerie**, portant le catalogue de 298 à 312 fiches. Le dernier commit antérieur à cette livraison est [a7f6622 — intégration 1954–1955](https://github.com/nouhailler/motopedior/commit/a7f6622014014b8c91b9bdffaa0eced98ba9ff7f).

Réserves à maintenir :

- XL 883 Ironhead initiale distincte de la Sportster 1200 moderne, des XLCH et Evolution.
- Dream C70 bicylindre de la classe 250 distincte du Cub C70 ; sa cylindrée précise reste inconnue dans ce lot.
- Ducati 175 Sport illustrée par d’autres exemplaires que celui du Museo Nicolis documenté ; ne pas recopier les chiffres T/TS/F3.
- Triumph T21 initiale documentée à 348 cm³ ; le chiffre 349 du musée porte sur sa notice d’objet 1962. Photo de 1958 signalée. `Triumph Twenty One 1957.JPG` est rejetée pour identification visuelle inadéquate.
- R60 : sous-version de la photo non certifiée. Norton 99 et Supermax : autres millésimes explicités.
- C100 : première génération OHV, 49 cm³ et trois rapports ; les Super Cub OHC, à injection et de plus forte cylindrée ne la remplacent pas.
- Leader : début de fabrication juillet 1958 documenté, mais objet muséal 1963 et photo Commons 1961 ; leurs accessoires, masse et dimensions ne sont pas transférés sur la première série.
- C15 : vendue en 1958, premier millésime catalogue 1959. Pas de faux prototype 1958 ni de début de fabrication exact déduit de la vente. Classe 250 nominale, cylindrée numérique laissée inconnue faute de preuve précise retenue.
- CS71 : modèle sportif 1958 de 247 cm³ ; photo propre au modèle, sans substitution des C70, CS76 ou CB72.
- Les bornes closes en 1956 de la Sunbeam S8 et de la BMW R25/3 ne sont pas prolongées. Une borne de fin inconnue ne justifie pas une continuité automatique.

Les neuf continuités de 1958 sont BSA B31, D1 et A10 Golden Flash ; BMW R50, R69, R26 et R60 ; Norton Dominator 99 et NSU Supermax. Elles ne créent pas de nouvelles fiches de millésime.

## 4. 📷 Règles impératives pour les photos

Wikimedia Commons est la source principale ; Wikipédia est complémentaire pour la documentation. L’import utilise l’API Commons, notamment `imageinfo` et `extmetadata`. Pour chaque fichier : miniature, original haute définition, auteur, licence, page originale, description, dimensions et empreinte SHA1 sont conservés.

1. Rechercher constructeur, modèle, variantes de nom et appellations historiques multilingues. Si la recherche renvoie `too busy`, consulter des catégories et titres ciblés ; respecter les erreurs 429 et éviter les requêtes massives répétées.
2. Vérifier le modèle, le millésime annoncé, la version, la présence éventuelle d’une réplique ou d’une restauration et la qualité visuelle. Un score textuel ne vaut pas validation.
3. Inspecter réellement l’image. `exact` signifie modèle identifié, pas certification du millésime, de tous les accessoires ou de la toute première machine construite. Une illustration, réplique ou autre millésime doit être signalé ; employer `approximate` quand approprié.
4. Contrôler les droits fichier par fichier. CC BY et CC BY-SA demandent attribution ; les adaptations BY-SA restent sous les conditions de partage à l’identique. CC0 ou domaine public doivent être explicitement documentés. Les licences NC, ND, inconnues, les restrictions non clarifiées et GFDL seule ne sont pas acceptées par la chaîne actuelle.
5. Ne jamais déduire le domaine public de l’âge de la moto ou de la photographie. Ne pas masquer une identification incertaine sous une licence valide.
6. Conserver les décisions positives et négatives dans `data/photo-reviews.json`, avec justification et date. Un fichier non validé n’est pas livré comme photo du modèle.
7. Générer les WebP locaux en variantes 480/800/1600 sans agrandir artificiellement les petites sources ; ces noms désignent des bornes de redimensionnement. Conserver auteur, licence, original, source et mention de transformation. Prévoir le visuel de secours si le téléchargement échoue.
8. Vérifier les galeries aussi strictement que la vue principale. Ne pas substituer un autre modèle pour éviter une fiche vide.

L’application affiche les crédits, liens de licence et pages sources. Le catalogue contient aussi un média SFO Museum : ses droits et sa provenance relèvent de la notice du musée et ne sont pas automatiquement réévalués par l’API Commons. Le fichier `public/photo-credits.json` fournit les attributions publiées ; `public/photo-inventory.json` conserve l’audit détaillé, non précaché. Il faut une première connexion pour télécharger les images ; leurs URLs distantes ne suffisent pas à garantir le hors ligne.

## 5. 🧱 Architecture et fichiers de référence

| Emplacement | Rôle |
| --- | --- |
| `src/main.jsx` | Navigation, thèmes, collections, raccordement des médias approuvés et partage |
| `src/components/` | Accueil, grille/découverte, dossier, chronologie et constructeurs |
| `src/photos.jsx` | Validation d’affichage, `srcset`, chargement différé, secours, crédits et conservation des photos |
| `src/style.css`, `src/history/history.css` | Design, responsive et thèmes |
| `src/history/domain.js` | Schéma 2, dates, taxonomies, validations et doublons |
| `src/history/period.js`, `attestations.js` | Filtre annuel, familles, construction et continuités sourcées |
| `src/history/operations.js` | Import, fusion, sources, assertions et revue |
| `src/history/storage.js`, `context.jsx` | IndexedDB, sauvegardes, révisions et contexte applicatif |
| `src/history/seed-update.js`, `research-updates.js` | Ajouts éditoriaux et index de recherche sans écraser les modifications locales |
| `src/history/serialization.js` | Import/export JSON et CSV complets |
| `public/inventory.json` | Source historique livrée à l’application ; ne pas remplacer par le catalogue photo |
| `data/models.json` | Modèles et requêtes de la chaîne iconographique |
| `public/motos.json` | Catalogue média généré, utilisé en complément des médias historiques |
| `data/verified-AAAA.json` | Modèles, preuves, dates, techniques et continuités du lot |
| `data/research-AAAA.json` | Références examinées et décisions, y compris pistes non promues |
| `data/migrations/` | États antérieurs figés et archive initiale ; nécessaires aux contrôles de préservation |
| `data/photo-candidates-AAAA.json` | Candidats Commons et métadonnées brutes des recherches annuelles |
| `data/photo-reviews.json` | Validation éditoriale de chaque fichier sélectionné ou rejeté |
| `public/photo-credits.json`, `photo-inventory.json` | Attribution et audit des médias publiés |
| `public/images/` | WebP locaux approuvés ; ne pas supprimer les anciens assets pendant un nouvel import |
| `scripts/commons_sync.py`, `wikipedia_sync.py` | Collecte Commons et résolution des références Wikipédia/révisions |
| `scripts/add-1911-1920.mjs` | Intégrateur historique générique réutilisé par les années suivantes |
| `scripts/add-AAAA.mjs`, `prepare-*`, `discover-*`, `publish-*` | Préparation, import et publication par lots |
| `tests/` | Domaine, IndexedDB, intégrations, exports, données, droits et non-régressions |
| `src/sw.js`, `vite.config.js` | Workbox, manifest, icônes, précache et build |
| `scripts/offline-catalog-config.mjs`, `check-offline-catalog.mjs` | Budget partagé de 6 Mio et contrôle de l’intégralité/précache |
| `docs/inventories/` | Rapports par lot, sources, réserves et validations datées |

### Invariants documentaires

- Identifiants stables ; constructeur, marque, famille et variante ne sont pas interchangeables.
- Dates indépendantes : conception, brevet, prototype, début/fin de fabrication et commercialisation ; la présentation est distincte. `null` signifie inconnu. Précision exacte, approximative, intervalle ou contradiction explicitée.
- Une date portée par un objet de musée n’est pas automatiquement la première date de la famille.
- Un brevet ou une photo seuls ne prouvent pas une construction datée. Les imports vérifiés exigent les preuves adaptées ; la fiabilité est attribuée aux sources et aux assertions, pas à toute une fiche par simple association.
- Techniques inconnues nullables ; ne pas recopier masse, puissance, équipements ou cylindrée d’une version ultérieure. Ne pas convertir une classe nominale en mesure exacte sans justification.
- Les attestations annuelles ajoutent une preuve dans une période sans réécrire la première fiche. Les caractéristiques d’une première série ne sont pas automatiquement celles de toutes ses années de production.
- Les variantes ne sont pas recomptées avec leur parent dans les statistiques de familles quand les deux sont présents.
- Les réévaluations de sources ne doivent pas écraser les appréciations anciennes ; utiliser le mécanisme de révision et préserver la traçabilité.
- Les importations répétées ne doivent rien ajouter. Les edits, collections, sauvegardes et redirections locaux doivent survivre aux nouveaux lots.

## 6. 📡 PWA, stockage et performances

Stack déclaré : React 19, Vite, Tailwind CSS 4, `idb`, Fuse.js, Workbox via `vite-plugin-pwa`, Python/Pillow pour les médias. Le verrouillage effectif des versions se trouve dans `package-lock.json` ; ne pas confondre les plages déclarées et les versions résolues.

Le manifest définit MotoPedia, langue française, mode standalone, couleurs et icônes 192/512, dont une icône maskable. Le service worker est généré en production seulement, pas en mode développement. HTTPS est nécessaire hors environnement local.

- Précache de l’interface, `inventory.json`, `motos.json`, crédits et assets déclarés. `photo-inventory.json`, volumineux audit éditorial, est exclu du précache.
- Catalogue de production compacté sans perte : le contrôle compare sa structure au JSON source puis vérifie la présence des catalogues dans le service worker.
- Images locales : `CacheFirst`, cache de consultation borné à 90 variantes, 30 jours et purge sur dépassement de quota.
- Cache distinct des collections/récents : maximum 180 variantes. Vérification du stockage disponible ; les images sont téléchargées à la consultation/ajout, et les erreurs sont signalées.
- Conservation de vingt consultations récentes et nettoyage des photos devenues inutiles. Les données IndexedDB ne sont pas supprimées avec les caches d’images.
- Les images en galerie consomment plusieurs variantes ; les nombres 90 et 180 ne signifient pas autant de motos.
- Lazy loading, `decoding=async`, `srcset` et visuels de chargement/secours ; le rendu progressif n’est pas encore un chargement paginé du JSON par réseau.
- Aucune synchronisation multiappareil ou serveur documentaire partagé. Les exports sont le moyen de sauvegarde/transfert.

Le budget de précache par fichier est de 6 Mio, distinct du poids total du précache ou des photos. Ne pas augmenter ce plafond sans étudier partitionnement et démarrage hors ligne. Le catalogue courant approche de ce plafond : conserver cette contrainte dans les prochains lots.

## 7. 🛠️ Procédure de reprise pour 1959 et les lots suivants

### Avant de modifier les données

1. Vérifier branche, changements locaux et état distant. Conserver les travaux déjà présents. Ne pas lancer une régénération initiale sur un inventaire enrichi.
2. Lire le dernier rapport annuel, les tests correspondants et les sources pertinentes. Rechercher les modèles/familles et alias existants avant chaque proposition.
3. Figer l’inventaire courant dans `data/migrations/catalogue-312-before-1959.json`, puis faire lire cet état au test 1958. Ne pas modifier les snapshots anciens pour faire passer un test.
4. Définir une sélection documentée, sans prétendre à l’exhaustivité. Sources de constructeur, archives, musées et littérature spécialisée ; Wikipédia en complément. Consigner aussi les décisions négatives/incertaines.
5. Séparer années de présentation, de prototype, de production, de vente et de millésime. Vérifier la version et les chiffres au champ.

### Préparation et médias

6. Créer les fichiers `verified`, `research`, préparation/import et tests de la nouvelle année, en reprenant le mécanisme existant et en adaptant réellement son périmètre.
7. Dédupliquer les constructeurs, marques et familles. Ajouter une attestation annuelle aux modèles existants seulement si une preuve explicite couvre l’année. Ne pas prolonger une période ouverte par défaut.
8. Découvrir les images Commons via API, archiver les candidats, vérifier visuellement chaque finaliste et ses droits, noter tous les écarts de version/millésime.
9. **Publier dans un répertoire isolé**, par exemple `/tmp/mp1959-media`, puis fusionner avec le catalogue existant. `commons_sync.publish` retire les assets qu’il ne référence plus : l’exécuter directement sur toute la bibliothèque pourrait supprimer des images d’anciens lots.
10. Le staging temporaire n’est pas une archive : conserver candidats, décisions, sources et scripts dans le dépôt. Prévoir une reprise après échec API/téléchargement.
11. Fusionner les données médias puis importer l’historique ; vérifier que les anciennes fiches et leurs assets sont intacts, que les galeries sont créditées et qu’aucune substitution de modèle n’a été faite.

### Validation et livraison

12. Tester préservation, idempotence, bornes de période, rejet de preuves inadéquates, dates particulières, filtre annuel, familles/variantes, mises à jour locales, exports complets et droits/fichiers des photos.
13. Exécuter `npm test`, `npm run build`, le contrôle de fichiers et `git diff --check`. La compilation inclut déjà le contrôle de catalogue/précache ; ne pas annoncer de test mobile ou Lighthouse non exécuté.
14. Actualiser README, CONTEXT, CHANGELOG, journal des inventaires et rapport annuel avec les **comptages réels**. Figer seulement les tests anciens qui dépendent d’un nouvel état courant ; conserver leurs garanties.
15. Faire la recette navigateur quand les outils le permettent, en particulier ajout aux collections, stockage existant, mises à jour du service worker, mode avion, galeries et partage.
16. Quand l’utilisateur demande commit/push : vérifier ce qui sera inclus, commiter les travaux autorisés, récupérer l’état distant, intégrer les changements par avance rapide ou fusion contrôlée, relancer les validations affectées, pousser sans forcer et vérifier la correspondance des commits. Aucune fusion supplémentaire n’est nécessaire si le travail est déjà sur `main` et que GitHub n’a pas divergé.

### Commandes courantes

À lancer depuis la racine du dépôt :

```sh
npm install
python3 -m pip install -r scripts/requirements.txt
npm run dev             # port configuré 3000, ou port suivant si occupé
npm test
npm run build
npm run preview         # servir le build pour la recette PWA
```

Reproduction de 1958 : voir [le rapport](docs/inventories/1958.md). Pour les futurs lots, ajouter explicitement les commandes à `package.json`. `npm run migrate:history` correspond à la migration initiale ; ce n’est pas la commande pour ajouter une année. Les collectes éditoriales distantes ne s’exécutent jamais à l’ouverture de l’application.

## 8. 🧩 Ce qu’il reste à faire

### Priorité A — photos, identification et dossiers ouverts

- Traiter les **88 fiches sans photo validée** listées plus bas. Chercher d’abord Commons, puis musées, archives et contributeurs si leurs droits sont adaptés. Une photo seulement disponible sous restrictions ne clôt pas la tâche.
- Améliorer les **192 correspondances approximatives** du catalogue média : photo exacte du modèle, millésime/version documentés et meilleure qualité quand possible. Une image techniquement nette peut rester historiquement approximative.
- Reprendre les **1 156 références ouvertes** par lot, en évitant les doublons et les conclusions tirées de simples listes de constructeurs. Les **108 de 1923** restent ouvertes dans le registre actuel : la demande antérieure n’est pas considérée comme entièrement résolue.
- Revoir les 34 fiches non entièrement vérifiées, leurs assertions et contradictions, dont les références pionnières incertaines et les données modernes de départ. Une existence documentée ne valide pas toutes les dates et spécifications.
- Compléter les caractéristiques, les informations de constructeur et les liens documentaires uniquement sur preuves adaptées. Maintenir une trace des recherches infructueuses et des refus de licence.

### Priorité B — couverture historique

- Prochain lot chronologique : **1959**, puis poursuite des décennies suivantes selon les demandes et les sources.
- Auditer les années peu couvertes et les pays sous-représentés ; une petite sélection annuelle n’est pas une liste mondiale complète.
- **1927** n’a pas de lot dédié dans le registre courant. Des périodes de modèles peuvent croiser l’année sans constituer un inventaire annuel.
- **1929** possède un importeur inachevé `scripts/add-1929.mjs` et un snapshot, mais pas de lot `verified/research-1929` ni de lot importé enregistré. Le [rapport 1930](docs/inventories/1930.md) le signalait déjà. Certaines familles couvrent 1929 ; ne pas les recréer au moment de compléter l’année.
- Les registres anciens contiennent aussi des variantes, prototypes, machines de compétition et véhicules apparentés ; maintenir leur classement et le comptage distinct des familles.

### Priorité C — expérience et recette mobile

- Étendre les six salles de `HomeView.jsx`, actuellement arrêtées en 1941. Le compteur `undatedCount` y inclut encore les modèles datés à partir de 1942 ; son libellé doit être revu pour séparer après-guerre et absence réelle de date.
- Réexaminer la demande de découverte immersive par défaut face à l’accueil éditorial actuel ; ne pas annoncer qu’elle est déjà appliquée.
- Mesurer la part de l’écran occupée par la photo sur les principaux écrans mobiles ; vérifier recadrage, orientation et lisibilité des crédits. Garder la machine comme sujet principal.
- Recetter le zoom tactile/pinch-to-zoom, le plein écran visuel, le swipe, les gestes de galerie et la navigation clavier. La présence de CSS `touch-action: pinch-zoom` n’est pas une mesure de fonctionnement sur appareil.
- Vérifier les descriptions dépliables, focus de modale, sortie avec Échap, ordre Tab, contrastes des deux thèmes, réduction des animations, lecteurs d’écran et absence de débordement horizontal.
- Tester les recherches floues, alias et suggestions attendues, les filtres d’année exacte versus époque et les états sans résultat ; documenter les écarts entre galerie et inventaire avancé.

### Priorité D — PWA, performance et montée en charge

- Recetter **sur le build de production** : installation Android/iOS, icônes/splash, standalone, premier chargement, rechargement hors ligne, passage à une nouvelle version et conservation des edits/collections.
- Tester les favoris/récents avec photos et galeries en mode avion, échec réseau, quota et éviction ; les limites de cache ne garantissent pas la conservation illimitée de toutes les images.
- Effectuer Lighthouse et des mesures de démarrage/poids sur mobile ; le **90+ demandé reste un objectif non mesuré**, pas une certification acquise. Le contrôle de précache ne remplace pas cette recette.
- Surveiller la marge sous 6 Mio pour `inventory.json` ; prévoir des lots documentaires, index léger et/ou API paginée avant d’atteindre plusieurs milliers de modèles. Conserver un ensemble hors ligne cohérent, les références et l’export complet.
- Étudier une recherche moins coûteuse et une éventuelle virtualisation pour les gros volumes. Le JSON est actuellement chargé intégralement malgré le rendu progressif de la grille.
- Clarifier toute future synchronisation serveur et multiappareil avant de la concevoir ; elle n’existe pas aujourd’hui.
- Ajouter des contrôles navigateur reproductibles et une chaîne de validation continue si souhaité. Aucun script `lint` n’est actuellement configuré.

### Priorité E — exploitation et publication

- Tenir les trois documents de tête et les rapports annuels à jour à chaque lot ; ne pas réécrire les résultats historiques comme s’ils décrivaient l’état courant.
- Vérifier après chaque push la branche distante et l’absence de modifications locales oubliées. Ne pas commiter `node_modules`, `dist`, caches, téléchargements bruts ni journaux temporaires.
- Un push sur GitHub **ne prouve pas un déploiement**. L’ancienne URL de démonstration et les ports locaux 518x de la conversation ne désignent pas nécessairement la version courante. Confirmer hébergeur, domaine, build et HTTPS avant d’annoncer une publication.
- Conserver attribution des médias et licence des adaptations indépendamment de la licence du code. Ne pas inventer une licence globale du projet en l’absence de décision du propriétaire.

## 9. 🔗 Repères Git et validation de cette livraison

Dépôt : [nouhailler/motopedior](https://github.com/nouhailler/motopedior). Branche de travail de cette livraison : `main`. Les récupérations distantes sont faites avant la synchronisation ; ne pas employer de push forcé ni écraser des fichiers locaux.

Validation effectuée le 22 décembre 2026 : **314 tests JavaScript et 5 tests Python**, sans échec ; build PWA et équivalence du catalogue intégral réussis. Les six photos de 1958 et leurs WebP ont été inspectés. Les 582 variantes référencées par l’inventaire avant 1958 sont conservées. Navigateur interactif, installation mobile et Lighthouse n’ont pas été exécutés pour les derniers lots ; aucun score n’est revendiqué.

Les confirmations du commit et du push sont à lire dans l’historique Git, pas dans un hash auto-référentiel écrit dans ce fichier. [CHANGELOG.md](CHANGELOG.md) décrit le contenu livré et [README.md](README.md) fournit l’entrée rapide du projet.

## Annexe A — 📚 Lots enregistrés et pistes encore ouvertes

État calculé depuis `public/inventory.json`. « Ouvertes » exclut les décisions rejetées ; une ligne de recherche peut recouper une autre période ou une famille déjà présente. Les rapports gardent les sources et décisions individuelles.

| Période | Références examinées | Encore ouvertes | Rapport |
| --- | ---: | ---: | --- |
| 1890–1900 | 14 | 3 | [1890–1900](docs/INTEGRATION-1890-1900.md) |
| 1901–1910 | 75 | 54 | [1901–1910](docs/INTEGRATION-1901-1910.md) |
| 1911–1920 | 119 | 98 | [1911–1920](docs/inventories/1911-1920.md) |
| 1921 | 62 | 45 | [1921](docs/inventories/1921.md) |
| 1922 | 138 | 120 | [1922](docs/inventories/1922.md) |
| 1923 | 114 | 108 | [1923](docs/inventories/1923.md) |
| 1924 | 92 | 87 | [1924](docs/inventories/1924.md) |
| 1925 | 107 | 102 | [1925](docs/inventories/1925.md) |
| 1926 | 149 | 142 | [1926](docs/inventories/1926.md) |
| 1928 | 151 | 143 | [1928](docs/inventories/1928.md) |
| 1930 | 145 | 120 | [1930](docs/inventories/1930.md) |
| 1931 | 193 | 134 | [1931](docs/inventories/1931.md) |
| 1932 | 28 | 0 | [1932](docs/inventories/1932.md) |
| 1933 | 23 | 0 | [1933](docs/inventories/1933.md) |
| 1934 | 20 | 0 | [1934](docs/inventories/1934.md) |
| 1935 | 18 | 0 | [1935](docs/inventories/1935.md) |
| 1936 | 19 | 0 | [1936](docs/inventories/1936.md) |
| 1937 | 21 | 0 | [1937](docs/inventories/1937.md) |
| 1938 | 18 | 0 | [1938](docs/inventories/1938.md) |
| 1939 | 20 | 0 | [1939](docs/inventories/1939.md) |
| 1940 | 17 | 0 | [1940](docs/inventories/1940.md) |
| 1941 | 15 | 0 | [1941](docs/inventories/1941.md) |
| 1942 | 7 | 0 | [1942](docs/inventories/1942.md) |
| 1943 | 9 | 0 | [1943](docs/inventories/1943.md) |
| 1944 | 9 | 0 | [1944](docs/inventories/1944.md) |
| 1945 | 8 | 0 | [1945](docs/inventories/1945.md) |
| 1946 | 7 | 0 | [1946](docs/inventories/1946.md) |
| 1947 | 6 | 0 | [1947](docs/inventories/1947.md) |
| 1948 | 7 | 0 | [1948](docs/inventories/1948.md) |
| 1949 | 8 | 0 | [1949](docs/inventories/1949.md) |
| 1950 | 8 | 0 | [1950](docs/inventories/1950.md) |
| 1951 | 10 | 0 | [1951](docs/inventories/1951.md) |
| 1952 | 10 | 0 | [1952](docs/inventories/1952.md) |
| 1953 | 12 | 0 | [1953](docs/inventories/1953.md) |
| 1954 | 11 | 0 | [1954](docs/inventories/1954.md) |
| 1955 | 10 | 0 | [1955](docs/inventories/1955.md) |
| 1956 | 13 | 0 | [1956](docs/inventories/1956.md) |
| 1957 | 14 | 0 | [1957](docs/inventories/1957.md) |
| 1958 | 13 | 0 | [1958](docs/inventories/1958.md) |

## Annexe B — 📷 Les 88 fiches du catalogue média sans photo validée

Liste calculée depuis `public/motos.json` après 1958, à traiter avec les critères de correspondance et de droits de la section 4. Elle inclut des références incertaines : clarifier l’identité avant de rechercher une image de remplacement. Les anciens chiffres « 43 fiches restantes » de la conversation ne décrivent plus le catalogue agrandi.

| Identifiant stable | Constructeur | Modèle à documenter |
| --- | --- | --- |
| `20` | De Dion-Bouton | Motorised bicycle (identification à confirmer) |
| `22` | Excelsior (Royaume-Uni) | Motor Bicycle (1896) |
| `24` | Peugeot | Motobicyclette (référence 1899 à confirmer) |
| `25` | Peugeot | Première moto — présentée en 1898 |
| `29` | Roy C. Marks | Motor Bicycle — identification à confirmer |
| `34` | Louis S. Clarke | Gasoline Tricycle |
| `1901-enfield-motor-bicycle` | Royal Enfield | Royal Enfield Motor-Bicycle — type 1901 |
| `1907-indian-single` | Indian | Single Camel Back — évolution 1907 |
| `1902-norton-energette` | Norton | Energette — type 1902 |
| `1903-laurin-klement-bz` | Laurin & Klement | BZ — exemplaire du musée 1903 |
| `1905-triumph-3hp` | Triumph | 3 HP — type 1905 |
| `1909-reading-standard-x102` | Reading Standard | X1-02 — type 1909 |
| `1915-iver-johnson-157` | Iver Johnson | Model 15–7 — 1915 |
| `1914-yale-twin` | Yale | Twin — board-track 1914 |
| `1914-magnat-debon-4hp` | Magnat-Debon | 4 HP — exemplaire Malartre 1914 |
| `1918-nimbus-prototype` | Nimbus | Prototype quatre-cylindres — 1918 |
| `1919-nimbus-preserie` | Nimbus | Premières machines — série de neuf, 1919–1920 |
| `1921-bsa-r34` | BSA | R34 — exemplaire de musée 1921 |
| `1921-humber-flat-twin` | Humber | 4½ HP — exemplaire BMCT 1921 |
| `1921-revere-25hp` | Revere | 2½ HP — exemplaire BMCT 1921 |
| `1921-zenith-bradshaw` | Zenith | Bradshaw 3½ HP — exemplaire BMCT 1921 |
| `1921-wanderer-25ps` | Wanderer | 2,5 PS — exemplaire Mühlich 1921 |
| `1921-harley-single-racer` | Harley-Davidson | Single Cylinder Factory Board Track Racer — 1921 |
| `1921-gillet-350` | Gillet-Herstal | 350 à courroie — exemplaire Autoworld 1921 |
| `1922-banshee-269` | Banshee | 269 — exemplaire BMCT 1922 |
| `1922-hazlewood-combination` | Hazlewood | V-twin Combination — exemplaire BMCT 1922 |
| `1922-brough-mark1` | Brough Superior | Mark 1 — exemplaire de musée 1922 |
| `1922-rudge-vtwin` | Rudge-Whitworth | V-twin de records — janvier 1922 |
| `1922-gillet-1000` | Gillet-Herstal | 1000 MAG — exemplaire Campion 1922 |
| `1922-nsu-pony` | NSU | Block 2 PS Pony — exemplaire 1922 |
| `1922-bsa-twin-sidecar` | BSA | Bicylindre avec side-car — objet 1963-321, 1922 |
| `1923-carfield-baby` | Carfield | Baby |
| `1923-new-hudson-combination` | New Hudson | 4½ HP Combination |
| `1923-ace-four` | Ace | Four — exemplaire restauré |
| `1923-douglas-ra` | Douglas | RA — attelage de compétition 598 cm³ |
| `1924-bsa-model-l-sv` | BSA | Model L 2¾ HP — soupapes latérales |
| `1924-ace-sporting-solo` | Ace | Sporting Solo — exemplaire danois |
| `1924-sparkbrook-350` | Sparkbrook | 350 SV |
| `1925-bmw-r37-serie` | BMW | R 37 — série |
| `1925-beardmore-precision-500` | Beardmore-Precision | 500 SV |
| `1925-scott-flying-squirrel` | Scott | Flying Squirrel 498 |
| `1926-rex-acme-tt` | Rex-Acme | 350 OHV TT — exemplaire BMCT |
| `1926-indian-prince` | Indian | Prince — exemplaire danois |
| `1926-monet-goyon-mc` | Monet & Goyon | MC 350 Super Touring |
| `1928-bmw-r47` | BMW | R 47 |
| `1928-bmw-r57` | BMW | R 57 |
| `1928-bmw-r62` | BMW | R 62 |
| `1928-bmw-r63` | BMW | R 63 |
| `1928-moto-guzzi-gt-norge` | Moto Guzzi | GT 500 Norge |
| `1930-sunbeam-10` | Sunbeam | Model 10 |
| `1930-monet-goyon-mt` | Monet & Goyon | MT 250 |
| `1930-monet-goyon-k35` | Monet & Goyon | K35 350 |
| `1930-puch-250-sport` | Puch | 250 Sport |
| `1931-dkw-block300` | DKW | Block 300 |
| `1931-ardie-ss31` | Ardie | SS31 Silberpfeil |
| `1931-henderson-kl-streamline` | Henderson | KL Streamline |
| `1931-terrot-hsst` | Terrot | HSST |
| `1931-terrot-lo` | Terrot | LO |
| `1931-terrot-osse` | Terrot | OSSE |
| `1931-automoto-a17` | Automoto | A17 |
| `1931-monet-goyon-mg35` | Monet & Goyon | MG35 |
| `1931-mgc-350-n3` | MGC | 350 N3 |
| `1931-mgc-500-n3a` | MGC | 500 N3A |
| `1931-gnome-rhone-cm1` | Gnome & Rhône | CM1 |
| `1931-rene-gillet-type-h` | René Gillet | Type H |
| `1931-rene-gillet-type-j` | René Gillet | Type J |
| `1931-soyer-type-08-s8-supersport` | Soyer | Type 08 / S8 Supersport |
| `1931-gilera-500-vl-sei-giorni` | Gilera | 500 VL Sei Giorni |
| `1931-mm-175-exemplaire-pacor` | MM | 175 — exemplaire Pacor |
| `1931-della-ferrera-175` | Della Ferrera | 175 |
| `1931-motosacoche-316` | Motosacoche | 316 |
| `1931-motosacoche-type-712` | Motosacoche | type 712 |
| `1931-cws-m55` | CWS | M55 |
| `1931-simplex-500-ala-doro` | Simplex | 500 Ala d’Oro |
| `1932-enfield-bullet` | Royal Enfield | Bullet — première famille britannique |
| `1932-sertum-175vl` | Sertum | 175 VL |
| `1932-calthorpe-minor` | Calthorpe | Ivory Minor |
| `1933-excelsior-mechanical-marvel` | Excelsior (Royaume-Uni) | Mechanical Marvel 250 |
| `1935-velocette-mss` | Velocette | MSS — moteur fonte |
| `1935-guzzi-s` | Moto Guzzi | S 500 |
| `1936-bsa-y13` | BSA | Y13 |
| `1937-bmw-r6` | BMW | R 6 |
| `1939-ariel-red-hunter250` | Ariel | Red Hunter 250 |
| `1943-gilera-marte` | Gilera | Marte — attelage militaire |
| `1945-piaggio-mp6` | Piaggio | MP6 — prototype de la Vespa |
| `1953-piaggio-vespa125u` | Piaggio | Vespa 125 U — Utilitaria |
| `1956-yamaha-yc1` | Yamaha | YC-1 |
| `1957-honda-dream-c70` | Honda | Dream C70 — bicylindre 250 |

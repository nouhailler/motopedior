# 🧭 CONTEXT — MotoPedia

**État de référence : 2 janvier 2027, Europe/Zurich. Version applicative : v1.1.0. Dernier lot annuel intégré : 1990.** Ce fichier sert à reprendre le projet sans perdre ses choix documentaires, les travaux réalisés ni les tâches restantes. Les détails par modèle restent dans les JSON et rapports liés : les résumer ici ne les remplace pas.

## 1. 🎯 Demande et direction du produit

MotoPedia est une PWA française, mobile-first, consacrée à l’histoire mondiale des motocyclettes. L’intention initiale est une encyclopédie exhaustive de 1885 à aujourd’hui ; le périmètre documentaire a été étendu à 1867 pour les précurseurs. Cette ambition ne signifie pas que toutes les années, tous les pays ou tous les modèles sont déjà couverts.

La photo reste prioritaire : grande image, expérience immersive, interface sobre sur fond sombre, texte secondaire et crédits discrets mais lisibles. La demande initiale vise environ 70 % de l’écran pour la photo et un mode découverte par swipe. La version présente une entrée éditoriale muséale ; la découverte immersive est disponible dans l’Encyclopédie, mais n’est pas le mode d’ouverture par défaut. L’occupation réelle de l’écran et les gestes restent à recetter sur appareils mobiles.

Fonctions demandées et conservées : menu hamburger par catégorie, paramètres système avec dates de sortie/vérification et mises à jour manuelles/forcées/automatiques, onboarding avec mentions légales de non-responsabilité, aide contextuelle et infobulles sur chaque champ, bouton d’installation PWA, nouveau logo/icônes, grille progressive, fiche et galerie, description dépliable, plein écran, favoris, partage, recherche floue et filtres, collections, consultation hors ligne et enrichissement futur à plusieurs milliers de modèles. La fidélité historique, la conservation des données locales et l’absence de doublons priment sur le remplissage artificiel des fiches.

## 2. 📊 État mesuré du dépôt

| Indicateur | Valeur et périmètre |
| --- | --- |
| Version applicative | **v1.1.0** (`package.json`, `dist/version.json`) |
| Véhicules historiques | 437, dans `public/inventory.json` |
| Revue des fiches | 403 `verified`, 7 `in_review`, 27 `unreviewed` |
| Existence documentée | 417 `existence_verified:true` ; ce champ ne signifie pas revue globale terminée |
| Constructeurs / marques | 106 / 107 |
| Sources | 1150 |
| Lots de recherche | 71 |
| Attestations annuelles | 412 |
| Références encore ouvertes | 1 164 lignes `pending`, hors lignes `assessment:rejected` ; pistes non uniques |
| Catalogue média `public/motos.json` | 437 lignes : 90 photos principales `exact`, 259 `approximate`, 88 `none` |
| Médias du catalogue photo | 424 utilisations de photos, 421 fichiers sources distincts, 1269 chemins WebP distincts |
| Médias inscrits dans le seul inventaire historique | 315 fiches illustrées, 122 sans photo ; 390 utilisations de photos et 1167 chemins WebP |
| Catalogue historique compacté en production | 8 171 020 octets ; 4 parties précachées, maximum 2 322 284 octets par partie, sous 6 Mio (6 291 456 octets) |
| Validation courante | 512 tests JavaScript + 5 tests Python réussis ; compilation et vérification du précache réussies |

La différence entre les deux compteurs photo est attendue dans l’architecture actuelle : `src/main.jsx` complète les fiches historiques sans photo autorisée avec les médias approuvés de `motos.json`. Une photo historique déjà approuvée reste prioritaire. Ne pas supprimer ce raccordement, ne pas annoncer 122 absences dans l’interface à partir du seul inventaire, et ne pas remplacer globalement les fiches locales pour aligner artificiellement les fichiers.

La progression des lots s’arrête à 1990 ; le catalogue conserve des modèles modernes de la démo d’origine, dont les dates et données n’ont pas toutes été validées. Il ne faut donc pas confondre dernière année de recherche intégrée, année portée par un identifiant, année de présentation et première construction prouvée.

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

### 3.3 Livraison 1956–1958, conservée dans l’historique Git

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

### 3.4 Lot 1959 — 23 décembre 2026

Quatre nouvelles fiches : **Honda Benly CB92 Super Sports**, **Yamaha Sports 250S YDS-1**, **Ducati 200 Elite** et **Honda RC142**. Douze attestations annuelles, sept photos Commons (quatre principales et trois de galerie), aucun nouveau constructeur ni marque. Rapport, sources, crédits et procédure : [1959](docs/inventories/1959.md).

- La **Bonneville T120 existe déjà sous l’identifiant `4`** : aucune nouvelle fiche n’est créée. Une preuve annuelle constructeur/musée documente 1959, sans modifier sa revue globale ni valider ses anciens chiffres. Sa photo existante d’un autre millésime est conservée.
- `attestedVehicle` reconnaît maintenant l’existence d’un modèle ancien non vérifié dans la seule année attestée par une preuve A/B valide. Cette vue est temporaire ; le véhicule, les modifications locales et les techniques d’origine restent intacts. Une source absente, insuffisante ou hors période ne produit pas ce résultat. Ne pas étendre cette validation à toutes les dates de la famille.
- Continuités : BSA B31, D1, A10 et C15 Star ; BMW R50, R69, R26 et R60 ; Norton99, NSU Supermax, Honda Super Cub C100 et Triumph T120. Le début des exportations américaines de la C100 en 1959 ne déplace pas les premières ventes japonaises de 1958.
- CB92 : 124 cm³ précis, classe 125 ; C92 et RC142 distinctes. Photo de musée sans millésime individuel certifié et vue 1961 explicitée.
- YDS-1 : routière 246 cm³, cinq rapports et 20 PS. La photo intitulée `YAMAHA YDS-1 1959 Yamaha Communication Plaza.jpg`, classée YDS1R et montrant une configuration de course, est rejetée pour cette fiche. La vue routière de Rikita est retenue.
- Elite : famille documentée à partir de 1959, 204 cm³ ; les photos 1960 ne certifient pas les variantes de la première année ni la provenance de fabrication. Mototrans et Super Sport restent distinctes.
- RC142 : usage compétition, petite série d’usine, pas de date de vente inventée ni de quantité totale déduite. Les puissances publiées différentes ne sont pas forcées dans un seul chiffre. Les vues restaurées/reconstituées ne sont pas présentées comme la preuve d’un original intact de 1959.

Le snapshot avant ce lot est `data/migrations/catalogue-312-before-1959.json` ; le test 1958 y est figé. Les six tests 1959 couvrent aussi la Bonneville et les limites de sa validation annuelle. Les anciennes fiches et les 600 variantes qu’elles référencent sont préservées. Le dernier commit de référence avant ce travail est [fff5f56 — lots 1956–1958 et documentation](https://github.com/nouhailler/motopedior/commit/fff5f5650323aa5badba47bf30e52caac258a794).

### 3.5 Lot 1960 — 23 décembre 2026

Quatre nouvelles fiches : **BMW R69S**, **BMW R27**, **Honda Dream CB72 Super Sport** et **Ariel Arrow**. Treize attestations annuelles, six photos locales (quatre principales et deux de galerie). Total : **320 véhicules**, avec réutilisation des constructeurs et marques. [Rapport 1960](docs/inventories/1960.md).

- R27 : successeur documenté de R26, sans fusion ; R69S distincte de R69. Les anciens modèles restent attestés en 1960 lorsque leurs périodes bornées le permettent.
- CB72 : présentation octobre, fabrication novembre et vente décembre 1960 ; les dates annuelles restent séparées. Cylindrée 247 cm³ documentée au Collection Hall, classe 250 et chiffre 24 PS du lancement. C72 utilitaire, CB77 et versions japonaises/américaines restent distinctes.
- Arrow : sortie 1960 confirmée par le Science Museum et objet acheté neuf en août 1960 ; annonce fin 1959 rapportée séparément. Pas de transfert des culasses, puissance et équipements de la Golden Arrow de 1961 sur la première série.
- Photo Arrow : illustration de famille donnée comme 1961 ; **sous-version standard/Super Sports non certifiée**, statut `approximate` et réserve affichée. Il reste à obtenir une photo réutilisable validée de l’Arrow standard initiale.
- R69S : photos 1966 et 1963, autres millésimes explicites. R27 : modèle identifié, millésime individuel inconnu. CB72 : description explicite du modèle 1960 malgré le titre abrégé C72 du fichier.
- Rejets conservés : R69S transformée en attelage de compétition à Solitude ; R27 Athènes à identification contestée ; Arrow Special datée 1959 sans preuve suffisante.
- **R50S** : sources BMW et collection Rudolf Bald conservées, mais intégration différée faute de photo réutilisable validée. Référence `pending` au registre 1960, identité documentaire `confirmed` et champs normalisés de candidate non promue conservés à null/non vérifiés. Ne pas lui attribuer une photo de R50 ou R50/2. La référence doit être révisée avec traçabilité lorsque l’iconographie sera validée.
- Continuités : BSA B31, D1, A10 et C15 ; BMW R50, R69, R26 et R60 ; Norton99, NSU Supermax, C100, Ducati Elite et Bonneville T120 `4`. La fabrication de C100 à Suzuka en 1960 ne déplace pas son lancement 1958.

Snapshot : `data/migrations/catalogue-316-before-1960.json`, test 1959 figé ; les travaux 1959 déjà présents localement sont préservés. Les six tests 1960 portent sur les preuves, dates, relations, candidats, sauvegardes locales, exports et décisions photographiques. Les 316 véhicules et leurs anciennes photos restent intacts. Le dernier commit de référence reste fff5f56 ; ces ajouts ne constituent pas à eux seuls un déploiement.

### 3.6 Lot 1961 — 23 décembre 2026

Quatre nouvelles fiches : **Honda Monkey Z100**, **CB77 Super Hawk 305 (gamme américaine)**, **RC162** et **Ariel Arrow Super Sports/Golden Arrow** ; douze attestations et huit photos locales. Total après ce lot : **324 véhicules**. [Rapport, sources et crédits](docs/inventories/1961.md).

- Z100 : machines de parc construites en 1961, sans vente routière inventée. Les vingt machines envoyées en Europe en 1962 ne deviennent pas un total de production 1961 ; cylindrée numérique inconnue malgré la classe nominale 50. Deux photos de l’exemplaire de Neckarsulm avec phare de CZ100 ajouté, `approximate`. Le don de 1964 ne date pas la première fabrication.
- La photo Z100 Collection Hall sous **CC BY-SA 2.1 Japon** est rejetée uniquement parce que cette version n’est pas reconnue par le pipeline actuel ; la licence n’est pas qualifiée de restrictive. Deux vues CC BY-SA 4.0 retenues.
- CB77 : Honda montre un modèle dès 1960 ; la date commerciale 1961 désigne les États-Unis. Ne pas annoncer un premier lancement mondial 1961. 305 cm³ distincts de CB72 ; galerie 1963 explicitée.
- RC162 : 249 cm³, quatre cylindres DOHC ; compétition/petite série, pas de vente ni quantité inventée. Vues de musée sans garantie de chaque pièce d’origine. Auteur Beaulieu conservé sous son identifiant public.
- Golden Arrow : variante sportive de l’Arrow standard, 247 cm³/deux-temps/quatre rapports ; pas de bhp assimilés aux chevaux métriques. Galerie carénée signalée. Le catalogue Ariel dont le nom porte 1961 ne prouve pas la Super Sports : il ne montre que Leader/Arrow et sa date interne n’est pas validée.
- Douze continuités : BSA D1/A10/C15, BMW R69S/R27, Bonneville `4`, C100 (production par composants à Taïwan), Ducati Elite, Norton99, NSU Supermax, CB72 américaine et Arrow standard. Ne pas prolonger B31 ni les anciennes BMW arrêtées en 1960.
- Le filtre annuel retourne **seize fiches**, mais `periodStats` compte **quinze familles**, car Arrow et Golden Arrow sont liées par `variant_of`.

Snapshot `catalogue-320-before-1961.json` ; test 1960 figé. Le test 1961 est figé à son tour sur `catalogue-324-before-1962.json`. Scripts et six tests dédiés ; les données locales, anciennes fiches et photos restent intactes.

### 3.7 Lot 1962 — 23 décembre 2026

Quatre nouvelles fiches : **Yamaha Sports YDS-2**, **Norton Dominator 650SS**, **Honda Dream CL72 Scrambler** et **CR93 Benly Racing** ; dix attestations annuelles et six photos locales. Total : **328 véhicules** ; quatorze modèles documentés dans le filtre annuel. [Rapport, sources et crédits](docs/inventories/1962.md).

- YDS-2 : 1962 constructeur, successeur de YDS-1 ; 246 cm³, 23 PS/16,9 kW et 21 Nm documentés. Masse 156 kg sans qualification inventée ; pas de boîte déduite du modèle précédent. Photo **de groupe**, YD2 grise de 1959 au premier plan et YDS2 blanc/bleu derrière, partiellement masquée ; `approximate` avec réserve affichée. Rechercher une vue isolée ; ne pas substituer YDS-1 ou YDS-3.
- 650SS : période de gamme 1962–1968 selon le Norton Owners Club ; elle ne prouve pas le premier assemblage, des témoignages évoquant 1961. Classe nominale 650, cylindrée précise inconnue ; ni Manxman, Mercury, Atlas ou 99SS fusionnées. Principale de musée donnée 1962, profil 1962 de 631 pixels sans agrandissement en galerie, puis autre millésime 1965 explicitement `approximate`. Mercury présente dans la catégorie Commons rejetée.
- CL72 : lancement 1962, cadre et suspensions hors route spécifiques, moteur issu de CB72. Relation `related_to`, sans fusion ni copie de performances ou cylindrée précise ; classe nominale 250. Traversée de Basse-Californie 1962 et Baja 1000 créée en 1967 distinctes. Photo 1962 Collection Hall.
- CR93 : une fiche de famille, versions course et équipée sécurité recensées parmi les lancements 1962 ; archive HTML de la routière annoncée en mars. Photo en configuration compétition, sans certifier l’équipement routier. Chiffres techniques inconnus plutôt que mélangés ; pas de premier prototype inventé. Chronologie PDF vérifiée par index textuel, téléchargement direct en 403 ; aucune photo de cette publication réutilisée.
- Continuités : BSA D1/A10/C15, BMW R69S/R27, Bonneville `4`, Ducati Elite, Norton99, NSU Supermax et C100 OHV documentée par Honda en 1962 avant les générations OHC. Les ventes de gamme ne deviennent pas un total produit pour une configuration. Pas de prolongation automatique des modèles 1961 sans preuve applicable.

Snapshot `catalogue-324-before-1962.json`, test 1961 figé ; scripts et six tests dédiés. **Les travaux 1959–1962 sont locaux, conservés ensemble, sans commit/push demandé pour ces lots.** Ne pas confondre présence locale, synchronisation Git et déploiement.

### 3.8 Lot 1963 — 23 décembre 2026

Quatre nouvelles fiches : **Honda Monkey CZ100**, **Honda 90 C200**, **Yamaha YG-1** et **Triumph Tiger 90 bicylindre** ; dix attestations annuelles et six photos locales, sans nouveaux constructeurs ou marques. Total : **332 véhicules** ; quatorze modèles documentés pour 1963. [Rapport, sources et crédits](docs/inventories/1963.md).

- CZ100 : le récit détaillé Honda situe l’achèvement vers décembre 1963, avant la production 1964. Statut `pre_production` pour la construction de 1963, premier prototype et commercialisation inconnus. La notice d’exposition 2017 porte 1962 dans sa colonne année d’annonce : divergence de repère conservée, sans en faire une première fabrication. Relation `successor_of` vers Z100 ; aucune fusion. Photo Mk2 ultérieure de 800 × 600 pixels, `approximate`, sans agrandissement artificiel. Ne pas substituer la Z100 avec phare de CZ100.
- C200 : archive Honda datée du 20 mai 1963 ; présentation annuelle renseignée, dates de première fabrication et vente non déduites. Classe commerciale 90, techniques laissées inconnues plutôt que copiées de CA200/CT200/C201 ou d’une autre année. Photo C200 1965, explicitement `approximate`.
- YG-1 : modèle de série 1963 selon Yamaha, 75 cm³ monocylindre deux-temps à distributeur rotatif, 6,5 PS/4,8 kW et 6,9 Nm. Masse 70 kg sans qualification inventée. Deux photos Collection Hall/Communication Plaza données comme 1963, sans garantie de chaque pièce d’origine.
- T90 : gamme 1963, fabrication débutée le 24 septembre 1962 selon TOMCC, arrêt en 1968. Pas de faux prototype 1963. 349 cm³, bicylindre OHV, quatre rapports ; puissance en bhp non copiée en chevaux métriques et valeurs web manquantes/zéro écartées. Relation `related_to` vers Twenty One/3TA ; la Tiger 90 monocylindre d’avant-guerre reste distincte. Catalogue original, pages 4 et 11, rendu et inspecté ; aucun visuel du catalogue publié dans l’app.
- Photos T90 de famille, `approximate` : vue Ilkeston 2025 sans millésime certifié, clignotants/pneus/absence du carénage initial non certifiés pour 1963 ; galerie de musée sans année individuelle. La plaque ne devient pas une date certaine. Tiger 90 de 1937 et préparation de compétition rejetées.
- Continuités : BSA D1/A10/C15, BMW R69S/R27, Norton 650SS, Ducati Elite, NSU Supermax, Bonneville `4` et Twenty One/3TA. Le catalogue 1963 atteste les Triumph existantes sans certifier leurs anciennes spécifications. La Norton99 bornée à 1962 n’est pas prolongée ; la Supermax bornée à 1963 ne doit pas être automatiquement reportée en 1964.

Snapshot `catalogue-328-before-1963.json`, test 1962 figé ; scripts de préparation/import/publication isolée et six tests dédiés. Les travaux locaux **1959–1963** sont conservés ensemble, sans nouveau commit/push ou déploiement dans cette intégration.

### 3.9 Lot 1964 — 23 décembre 2026

Quatre fiches : **Honda Benly CS90/S90**, **Yamaha YA-6**, **Yamaha YDS-3** et **BSA A65L Lightning Rocket** ; dix attestations et six photos locales, total **336 véhicules**. [Rapport et crédits](docs/inventories/1964.md).

- CS90 : introduction Honda 1964 et archive janvier ; Wikipédia uniquement pour les appellations de famille. Photos S90 export 1965, `approximate`, sans transférer tous les équipements japonais ni les puissances de fin de décennie/CB90 1970. Classe 90, cylindrée numérique inconnue.
- YA-6 : modèle 1964, 125 cm³ deux-temps à distributeur rotatif/Autolube, 11 PS/8,1 kW, 12,3 Nm, 120 kg sans qualification inventée. Photo 1965 et coffre ajouté signalés.
- YDS-3 : troisième génération 1964, 246 cm³, 24 PS/17,6 kW, 22,6 Nm ; relation `successor_of` vers YDS-2. Changement d’emblème au bout de six mois selon Yamaha. Photo routière 1966 explicitement `approximate` ; pas de substitution YDS-3C ou Batcycle.
- Lightning Rocket : A65L documentée au registre et dans la gamme américaine 1964 ; classe 650, pas de cylindrée mesurée ou de performances copiées de Lightning ultérieures. Deux vues données 1964 au NMM, dont détail. Lightning 1970 rejetée.
- Continuités : BSA D1/C15, BMW R69S/R27, Norton650SS, Tiger90, Elite, Bonneville `4`, Twenty-one/3TA et CZ100. Cette dernière passe à `production` dans la seule vue annuelle 1964, sa fiche 1963 `pre_production` restant intacte. A10, Supermax et Norton99 non prolongées.
- Recherches exploratoires C65/CT200 archivées sans promotion : intitulé Honda 65 ambigu, CT110/CT250 et Cub modernes non substituées. Poursuivre avec correspondance et droits validés.

Snapshot `catalogue-332-before-1964.json`, test 1963 figé ; test 1964 ensuite figé sur `catalogue-336-before-1965.json`. Six tests annuels et six tests de partitionnement. Le catalogue dépasse 6 Mio : découpage de la copie de précache, sans perte, hausse de plafond ou changement de format IndexedDB ; voir section 6. Au stade 1964 : 356 tests JavaScript + cinq Python, build 6 359 137 octets, quatre parties sous 6 Mio. Test réel Chromium non lancé, contrôle automatique d’autorisation indisponible à sa limite d’utilisation.

### 3.10 Lot 1965 — 23 décembre 2026

Quatre fiches : **Honda Dream CB450, première série**, **Yamaha YM1**, **Suzuki Colleda 250 T20** et **Royal Enfield Continental GT 250 britannique** ; dix attestations et quatre photos locales, total **340 véhicules**. [Rapport et crédits](docs/inventories/1965.md).

- CB450 : lancement 1965 selon Honda, bicylindre quatre-temps DOHC à air et 43 PS ; classe 450, cylindrée numérique inconnue. Refondue en 1968 : ne pas copier les K5, Nighthawk ou chiffres de CB77. Photo donnée 1965 au Collection Hall. Rejet Bonhams : titre 1966 mais description K5 1972. Pas de revendication de première moto DOHC mondiale.
- YM1 : modèle 1965 constructeur, bicylindre deux-temps 305 cm³, cinq rapports, 27 PS/19,9 kW, 27,5 Nm et 163 kg sans qualification inventée. Photo donnée 1965 ; distincte de YDS et YM2.
- T20 : rubrique japonaise 1965 de Suzuki Digital Library, 247 cm³, six rapports, 25 PS/18,4 kW, 23,7 Nm, 145 kg. Ne pas mélanger les tableaux TA/TB/T10/GT250 de la même page, ni les 30,5 PS de GT250. Aucun doublon avec la **Triumph T20 Tiger Cub** d’un autre constructeur. Photo donnée 1965 au Suzuki History Museum.
- Continental GT : modèle historique de la classe 250 documenté pour 1965, lancement promotionnel décrit en 1964 par Royal Enfield. Pas de premier prototype ou de nouvelle commercialisation 1965 inventés. **Origine Royaume-Uni et fabricant historique Enfield Cycle Co., Redditch, au niveau du véhicule** ; le constructeur de démo attribué à l’Inde reste inchangé. Aucun transfert des moteurs/châssis modernes 535/650. Photo de 1966 carénée, `approximate`, accessoires signalés ; moderne 535 rejetée.
- Dix continuités : BSA D1/C15, BMW R69S/R27, Norton650SS, Tiger90, Elite, Bonneville `4`, Twenty-one/3TA et CZ100. Cette dernière documentée par sa production commencée en 1964 sur trois ans ; aucun total annuel précis inventé. Ne pas prolonger Elite en 1966 sans preuve nouvelle.

Snapshot `catalogue-336-before-1965.json`, test 1964 figé ; six tests dédiés. Les travaux **1959–1965 sont locaux et conservés ensemble**, sans nouveau commit/push ou déploiement dans ces intégrations.

### 3.11 Lot 1966 — 23 décembre 2026

Quatre fiches : **Honda Super Cub C50 OHC**, **Kawasaki 650-W1 routière**, **Kawasaki 250 A1 Samurai routière** et **Yamaha YDS-3C Big Bear Scrambler** ; neuf attestations, six photos locales et **344 véhicules**. Le filtre annuel retourne treize fiches, le compteur douze familles : la YDS-3C est une variante de la YDS-3 également présente. [Rapport, sources et crédits](docs/inventories/1966.md).

- C50 : modèle OHC de 49 cm³ et ventes en 1966 documentés par Honda ; liée à la C100 OHV sans fusion, chiffres C65 et générations ultérieures non transférés. Photo néerlandaise, `approximate`, configuration japonaise initiale et millésime individuel non certifiés ; licence CC BY-SA 3.0 choisie parmi les licences offertes. CA100 et vue d’instruments rejetées.
- W1 : annonce 1965 de la chronologie industrielle et lancement 1966 de Kawasaki Heritage distingués. Bicylindre parallèle à air ; classe 650 nominale, cylindrée précise inconnue dans le lot. Pas de premier prototype ou début de production inventés. Photos entière et détail du Japan Mobility Show 2025, correspondant à la W1 ; date de photo distincte de l’année historique. W175 moderne rejetée.
- A1 : PDF Kawasaki du 4 mars 2016, prototype essayé aux États-Unis en février 1966 et série livrée quelques mois plus tard. La date du tout premier prototype reste inconnue. Tableau de deuxième page inspecté : 247 cm³, deux cylindres deux-temps à distributeurs rotatifs, air, cinq rapports, kick, tambours. Colonnes A7/Ninja distinctes ; masse et puissance inconnues. Photo de musée identifiée A1 malgré le titre « AI », A1R de course non substituée et A1 carénée modifiée rejetée.
- YDS-3C : scrambler export 1966 de Yamaha, 246 cm³, Autolube, 28,8 PS/21,2 kW, 24,5 Nm et 159 kg sans qualification inventée, usages route et tout-terrain. Deux photos données 1966, accessoires/restauration signalés. Le même fichier YDS-3C rejeté pour la routière de 1964 est approuvé pour cette variante ; l’ancienne décision reste intacte.

Continuités : C15 Star (ligne 1966 du registre BSA), Bonneville existante `4`, Twenty-one/3TA, CZ100, YDS-3 routière révisée en 1966, BMW R69S/R27, Norton 650SS et Tiger 90. Les 24 PS de la YDS-3 initiale restent sur sa fiche ; la vue annuelle ne récupère ni ses anciens chiffres ni les 28,8 PS de la scrambler. CZ100 avant série conservée globalement, statut annuel production. **D1 Bantam et Elite non prolongées en 1966** ; les entrées D7 du registre ne prouvent pas D1. **R27, Twenty-one/3TA et CZ100 ne sont pas à reporter automatiquement en 1967**.

Snapshot `catalogue-340-before-1966.json`, test 1965 figé, six tests dédiés. Archives API, miniatures, originaux, crédits et décisions conservés ; publisher isolé `/tmp/mp1966-media` puis fusion. Les anciens modèles, marques, constructeurs et médias restent identiques. Les travaux **1959–1966 restent locaux**, sans commit/push ou déploiement dans ces intégrations. Étape suivante à ce stade : **1967**.

### 3.12 Lot 1967 — 24 décembre 2026

Quatre fiches : **Honda Monkey Z50M**, **Yamaha DS5-E**, **Yamaha AS1-D** et **Kawasaki A7SS Avenger Street Scrambler** ; cinq attestations et six photos locales. Total après le lot : **348 véhicules**, 881 sources, 48 lots, 348 attestations. Neuf fiches/familles documentées pour l’année. [Rapport, sources et crédits](docs/inventories/1967.md).

- Z50M : commercialisation japonaise 1967, monocylindre quatre-temps OHC, embrayage centrifuge et trois rapports. Classe nominale 50, cylindrée précise inconnue dans le lot. Relation avec CZ100 sans fusion, pas de date du tout premier prototype déduite de la vente au Japon. Photo principale Holger Sahlmann déclarée dans le domaine public par le titulaire, pas par l’âge de la moto ; galerie Z50M F donnée 1968 et explicitement approximative.
- DS5-E : Yamaha série 1967, 247 cm³ deux-temps à air, Autolube, démarreur électrique, tambours, 29,5 PS/21,7 kW, 27 Nm, 145 kg sans qualification inventée. Boîte inconnue dans le lot ; parenté de succession YDS conservée. Photo musée donnée 1967, modèle exact.
- AS1-D : notice constructeur 1967, 124 cm³, cinq rapports, 15 PS/11 kW, 12,7 Nm, 98 kg sans qualification inventée. Les deux photos légendées AS1-DX restent `approximate` tant que la finition D/DX n’est pas démontrée identique. La photo AS1 Racing n’est pas substituée.
- A7SS : période de gamme 1967–1971 documentée chez Dumas, distincte du titre de l’exemplaire décrit en 1968. Le tableau Kawasaki A7 a été rendu et inspecté ; 338 cm³, deux-temps à air, cinq rapports, kick et tambours corroborés pour A7SS. Les 42 ch de 1969 et chiffres A1/Ninja ne sont pas transférés. L’image Commons donnée A7 de 1968 montre des échappements relevés de Street Scrambler ; elle a conduit à sélectionner A7SS et reste `approximate`, sous-version et numéros non certifiés par la légende générique. A7RS de course rejetée.

Continuités : C15 Star (ligne 1967 C15G.101), Bonneville existante `4`, BMW R69S, Norton 650SS et Tiger 90. R27, Twenty-one/3TA et CZ100 ne sont pas prolongées après 1966 ; D1 et Elite non prolongées. La recherche YR-1/R1 n’est pas publiée dans ce lot et ne doit pas être fusionnée avec la YZF-R1 moderne. Snapshot `catalogue-344-before-1967.json`, test 1966 figé ; test 1967 ensuite figé sur le snapshot des 348 fiches. Six tests dédiés, sources et décisions photographiques archivées.

### 3.13 Lot 1968 — 24 décembre 2026

Quatre fiches : **Honda Dream CB250 génération 1968**, **Yamaha DT-1**, **Yamaha HS1** et **Suzuki T500** ; cinq attestations et six photos locales. Total **352 véhicules**, 318 revues terminées, 892 sources, 49 lots et 353 attestations. Neuf fiches/familles documentées pour l’année. [Rapport, sources et crédits](docs/inventories/1968.md).

- CB250 : lancement Honda 1968, succession CB72, bicylindre redressé et cadre semi-double berceau, 30 PS. Classe nominale 250 ; cylindrée précise, boîte, masse et kW laissés inconnus. Version Export légèrement différente, CB350 et CB250T 1973/RS/Nighthawk/Super Dream distinctes. Photo K3/K4 ultérieure, explicitement `approximate`, pas une configuration initiale japonaise certifiée.
- DT-1 : série 1968, usages route/tout-terrain, monocylindre deux-temps 246 cm³ à air, 18,5 PS/13,6 kW, 22,6 Nm et 112 kg sans qualification inventée. Chiffres du tableau de collection, pas de transfert d’un document export ou d’un kit course. Deux photos de musée données 1968, modèle exact ; pas de revendication de première moto tout-terrain mondiale.
- HS1 : série 1968, bicylindre deux-temps 89 cm³ dans la classe 90, Autolube, cinq rapports, 10,5 PS/7,7 kW, 5,9 Nm et 89 kg sans qualification inventée. Photo de musée donnée 1968. La photo AS1-DX admise pour sa propre famille 1967 reste rejetée ici ; décisions par modèle conservées.
- T500 : rubrique Suzuki **1968** séparée des tableaux 1969/GT500/GT550 : 492 cm³ deux-temps à air, cinq rapports, 47 PS/34,6 kW, 53,9 Nm et **193 kg**, pas les 190 kg de 1969. Pas de première vente mondiale déduite du millésime. Photo musée donnée « 1968 Suzuki Scrambler T500 », famille identifiée mais configuration initiale incertaine : `approximate`, aucune nouvelle variante technique créée à partir de cette légende. Galerie T500 donnée 1972 également approximative. Une réponse 429 sur l’original a nécessité le repli sur sa miniature autorisée, sans agrandissement.

Continuités : Bonneville `4`, BMW R69S, Norton 650SS, Tiger 90 et A7SS (période close 1967–1971). Vue annuelle avec spécifications inconnues, sans copie du millésime initial. C15 n’est pas prolongée après sa ligne 1967 ; R27/3TA/CZ100 restent hors du lot. **Norton 650SS et Tiger 90 ne doivent pas être reportées en 1969 sans nouvelle preuve**, leurs bornes actuelles se terminant en 1968.

Snapshot `catalogue-348-before-1968.json`, six tests dédiés, ancien lot 1967 figé ; sources, candidats, crédits et décisions conservés. Les douze photos 1967–1968 et leurs WebP ont été inspectés. Validation commune : **380 tests JavaScript + cinq Python**, build et restitution intégrale du catalogue de **6 645 184 octets** depuis quatre parties sous 6 Mio chacune. Pas de nouvelle recette navigateur/mobile/Lighthouse. Les travaux **1959–1968 restent locaux**, sans commit/push ni déploiement dans ces intégrations. Étape suivante à ce stade : **1969**.

### 3.14 Lot 1969 — 24 décembre 2026

Quatre fiches : **Kawasaki H1 Mach III**, **Yamaha DS6 routière**, **Yamaha AT-1 Trail 125** et **Yamaha FS-1 sportive 50** ; cinq attestations, cinq photos locales et **356 véhicules**. Neuf fiches/familles documentées ; dix références au registre, dont une en attente. [Rapport, sources et crédits](docs/inventories/1969.md).

- H1 : Kawasaki 1969, trois cylindres deux-temps à air et allumage électronique. Classe 500 nominale ; cylindrée précise et puissance métrique inconnues dans le lot. Les 60 bhp ne deviennent pas 60 PS ; disque avant ultérieur, chiffres H1R/KH500 et records non généralisés. Photo donnée 1969 au Barber Museum. Le recadrage par Ligabo du cliché de Mike Schinkel n’est pas une seconde photo indépendante et n’est pas ajouté en galerie.
- DS6 : Yamaha série 1969, 246 cm³, 30 PS/22,1 kW, 28,6 Nm et 145 kg sans qualification inventée. Boîte et démarrage inconnus, pas de copie des 247 cm³/29,5 PS/démarreur de DS5-E. Routière distincte de DS6-C scrambler ; musée et autre exemplaire donné 1969 à Hill End, top-case et bagages non généralisés à la livraison.
- AT-1 : série 1969, trail 125 de 123 cm³, monocylindre deux-temps à air, cinq rapports, 11,5 PS/8,5 kW, 11,5 Nm et 95 kg sans qualification inventée. Relation de concept avec DT-1 250 sans fusion. Photo de musée donnée 1969 ; DT-1 visible à proximité non confondue.
- FS-1 : série 1969, sportive 50 de 49 cm³, monocylindre deux-temps à air, 6 PS/4,4 kW, 4,9 Nm et 70 kg sans qualification inventée. Pas de chiffres bridés, pédales ou classification d’une FS1-E export ultérieure transférés. Photo de musée donnée 1969 ; HS1 90 rejetée pour cette fiche, sa propre décision positive restant intacte.

Continuités : **CB750 Four existante `2`**, Bonneville `4`, T500, BMW R69S et A7SS. Honda distingue prototype exposé en octobre 1968, exportations États-Unis/Canada en avril 1969 et vente japonaise en août ; aucune seconde CB750 ni revue globale de ses anciennes données. Statuts globaux des fiches de démo inchangés. Révision T500 attestée sans remplacer les 193 kg initiaux par 190 kg ; chiffres annuels inconnus. Norton 650SS et Tiger 90 non prolongées après 1968. **R69S ne doit pas être reportée en 1970 sans nouvelle preuve**, sa borne actuelle étant 1969.

**T350 reste au registre, `pending` et `assessment:confirmed`, hors du catalogue** : tableau Suzuki 1969 confirmé, 315 cm³, six rapports, 33,5 PS/24,6 kW, 30,7 Nm et 141 kg à sec, distincts de GT350 1971/154 kg. La seule candidate T350 trouvée et inspectée représente une préparation de course : rejet archivé dans `photo-candidates-1969.json`, photo routière à rechercher. Total ouvert **1 158**, sans augmenter les 88 fiches publiées sans photo. La FS-1 illustrée complète la sélection.

Snapshot `catalogue-352-before-1969.json`, test 1968 figé, six tests dédiés ; cinq nouvelles vues inspectées avant et après conversion. Sources, candidats, crédits et décisions conservés ; publisher isolé `/tmp/mp1969-media`. **386 tests JavaScript + cinq Python** réussis, build et catalogue intégral **6 712 144 octets**, quatre parties sous 6 Mio. Pas de nouvelle recette navigateur/mobile/Lighthouse. Travaux **1959–1969 locaux**, sans commit/push ni déploiement dans ces intégrations. Étape suivante à ce stade : **1970**.

### 3.15 Lot 1970 — 24 décembre 2026

Quatre fiches : **Yamaha XS1**, **Yamaha RT-1**, **BMW R75/5** et **BMW R60/5** ; deux attestations, six photos locales et **360 véhicules**. Six fiches/familles documentées, sept références dont une en attente. [Rapport, sources et crédits](docs/inventories/1970.md).

- XS1 : Yamaha série 1970, première quatre-temps de série de la marque ; bicylindre OHC à air, 653 cm³, 53 PS/39 kW, 53,9 Nm et 185 kg sans qualification inventée. Pas de démarreur électrique ou disque avant de XS2/TX650/Special transférés ; boîte/démarrage/freins inconnus dans le lot. Photo de musée donnée 1970 ; XS650 Special 1978 rejetée.
- RT-1 : trail de série 1970, classe 360 mais **351 cm³**, monocylindre deux-temps à air, 30 PS/22,1 kW, 35,3 Nm et 119 kg sans qualification inventée. Relation avec DT-1 sans fusion. Kit motocross et engagement en classe 500 non généralisés à la série ; photo de musée donnée 1970, DT-1 rejetée pour cette fiche tout en restant admise pour la sienne.
- R75/5 et R60/5 : **production 1969–1973**, donc construction documentée en 1970 mais pas lancement 1970. BMW Classic et rétrospective PressClub Berlin ; boxer 745 cm³/37 kW pour R75/5, 599 cm³ pour R60/5. Champ ch R75/5 inconnu sans transposition du libellé anglais hp. **Puissance R60/5 inconnue** : 40 hp/29,5 kW chez Classic, 42 hp dans le communiqué 2009, divergence à clarifier avant validation d’un chiffre. R60 initiale, /2, /6, /7 et R75 militaire distinctes.

Deux photos principales BMW et deux détails de galerie sont `approximate` : millésime individuel, réservoirs, instruments et accessoires non certifiés pour 1970. Photo de face partielle R75/5 réservée à la galerie, domaine public déclaré par son titulaire Hendrike ; autres vues BMW sous CC BY-SA 4.0, auteurs Addvisor, Ghostwriter123 et Llann Wé². Principales Yamaha par Rainmaker47 sous CC BY-SA 4.0, modèles exacts sans certification de chaque pièce d’origine.

Continuités : Bonneville existante `4` et A7SS, sans copie des chiffres initiaux dans la vue annuelle. **R69S non prolongée après 1969** ; anciennes bornes Norton/Tiger/R27/3TA/CZ100/C15 conservées. La sélection ne conclut pas à l’absence des autres modèles en 1970 : seules les continuités vérifiées dans ce lot sont attestées.

**DX250 confirmée au registre, intégration différée faute de photo correspondante validée** : Yamaha 1970, 247 cm³, 30 PS/22,0 kW, 28,6 Nm et 138 kg sans qualification inventée. Aucune DS6/RX350, DX100 ou image de synthétiseur DX substituée. `pending` avec `assessment:confirmed`, hors du catalogue ; total ouvert **1 159**, 88 fiches publiées sans photo inchangées. La piste T350 de 1969 reste intacte.

Snapshot `catalogue-356-before-1970.json`, test 1969 figé, six tests dédiés, anciens modèles/marques/constructeurs/sources/médias conservés. Six vues inspectées avant et après conversion ; staging `/tmp/mp1970-media`, sources, candidats et décisions archivés. **392 tests JavaScript + cinq Python**, build et catalogue intégral **6 780 462 octets** depuis quatre parties sous 6 Mio. Pas de nouvelle recette navigateur/mobile/Lighthouse. Travaux **1959–1970 locaux**, sans commit/push ni déploiement dans ces intégrations. Étape suivante à ce stade : **1971**.

### 3.16 Lot 1971 — 24 décembre 2026

Trois fiches : **Honda Dream CB500 Four**, **Suzuki GT750** et **Ducati 750 GT**, six photos locales et **363 véhicules**. Cinq attestations : quatre continuations de fiches existantes et une preuve de série GT en 1971 distincte de son prototype de 1970. Sept fiches/familles documentées pour l’année ; huit références dont une en attente. [Rapport, sources et crédits](docs/inventories/1971.md).

- CB500 Four : Honda série 1971, première série montrée à Hamamatsu vers mars ; quatre cylindres OHC à air, 48 PS et **184 kg à sec** confirmés par le japonais. Le texte anglais répète CB750 dans la phrase comparative : aucun chiffre 67 PS/736 cm³ transféré, cylindrée précise inconnue dans le lot. CB550, Twin et modernes distinctes. Photo principale K2 ultérieure sous CC0, galerie de tableau de bord donnée 1971 ; modifications de l’exemplaire associées à d’autres vues signalées, pas des pièces de livraison.
- GT750 : Suzuki 1971, trois cylindres deux-temps **738 cm³ à liquide**, cinq rapports, 67 PS/49,3 kW, 75,5 Nm, **235 kg équipée/Wet**, pas à sec. Le tableau anglais dit air-cooled, mais son texte et la notice japonaise confirment le liquide ; coquille non copiée. Deux photos de musée données 1971 sous CC BY-SA 3.0, modèle à tambour identifié ; exemplaire ultérieur à disques rejeté.
- 750 GT : Ducati production **1971**, 748 cm³, bicylindre en L à couples coniques, 60 cv et **185 kg à sec**. Le constructeur français documente un **premier prototype à l’hiver 1970** et distingue les machines de course Desmo de la GT routière. Deux photos de Dennis Bratland données **1972**, `approximate`, sans les présenter comme le prototype ou la livraison initiale 1971. Super Sport mal classée dans la catégorie Commons GT rejetée.

**Date canonique Ducati : prototype 1970**, `documented_construction` absent selon la règle actuelle de l’importeur ; début de série 1971 indépendant. Une attestation `construction-1971-1971-ducati-750gt` fait apparaître la même fiche dans le filtre 1971 sans second modèle ni seconde référence de recherche. Les spécifications de série restent sur la fiche globale ; la vue annuelle les laisse inconnues. **Ne pas ajouter de bloc technique à une attestation** : le domaine le refuse, une configuration différente nécessiterait une variante sourcée. Le tri global reste fondé sur la première construction connue, pas sur l’identifiant du lot.

Autres attestations : Bonneville `4`, BMW R75/5 et R60/5 (1969–1973), A7SS (1967–1971). Les anciennes fiches restent inchangées et les vues annuelles ne copient pas leurs chiffres. **A7SS ne doit pas être prolongée en 1972 sans nouvelle preuve**.

**HX90 confirmée mais différée faute de photo validée** : Yamaha modèle 1971, production jusqu’en 1974, 89 cm³, 10,5 PS/7,72 kW, 9,41 Nm et 95 kg sans qualification inventée ; HS1 et AT90 non substituées. Total ouvert **1 160** ; T350 et DX250 restent au registre, 88 fiches publiées sans photo inchangées.

Snapshot `catalogue-360-before-1971.json`, test 1970 figé, six tests dédiés, sources/candidats/décisions archivés et anciens modèles/médias conservés. Six vues inspectées avant et après conversion ; publisher isolé `/tmp/mp1971-media`. **398 tests JavaScript + cinq Python**, build et catalogue complet **6 844 409 octets** depuis quatre parties sous 6 Mio chacune. Pas de nouvelle recette navigateur/mobile/Lighthouse. Travaux **1959–1971 locaux**, sans commit/push ni déploiement dans ces intégrations. Prochaine année de recherche : **1972**.


### 3.17 Lot 1972 — 24 décembre 2026

Quatre fiches : **Honda Dream CB350 Four**, **Suzuki GT380**, **Kawasaki 750 H2 Mach IV** et **Yamaha TX750**, six photos locales et **367 véhicules**. Trois continuités Bonneville/BMW /5, sept fiches/familles pour l’année et sept références traitées. [Rapport, sources et crédits](docs/inventories/1972.md).

- CB350 Four : commercialisation **juin 1972** selon Honda, quatre cylindres OHC à air, **34 PS**, **184 kg sans qualification sèche/équipée**. Classe nominale 350 sans cylindrée précise inventée ; distincte de CB350 Twin/Senior/Export et des modernes monocylindres. La légende mars 1972 de la même page concerne les bicylindres. Relation avec CB500 Four sans fusion. Deux vues de la CB350F donnée 1972, badges et moteur contrôlés.
- GT380 : Suzuki modèle 1972, trois cylindres deux-temps **371 cm³ à air/Ram Air**, six rapports, **38 PS/27,9 kW**, **37,3 Nm**, **183 kg Wet**. Le **disque avant apparaît dès avril 1972**, pas forcément en 1973 ; la vue retenue à disque est cohérente. Tambour initial et disque non généralisés à tout le millésime, freinage structuré laissé inconnu. Vue entière et détail de moteur crédités ; pas de liquide transféré depuis GT750.
- 750 H2 : vente **1972** explicite chez Kawasaki, trois cylindres deux-temps à air, disque avant/allumage électronique/amortisseur de direction documentés dans les notes. Cylindrée précise, puissance, masse et boîte laissées inconnues : le nom 750 ne fixe pas un chiffre exact. **Ninja H2 moderne `7` conservée sans fusion ni réévaluation**, H2R de course distincte. Une photo donnée 1972 ; vue avec pilote non retenue pour sa composition, pas pour sa licence.
- TX750 : Yamaha modèle de série **1972**, bicylindre quatre-temps SOHC à air **743 cm³**, **63 PS/46,3 kW**, **68,6 Nm**, **210 kg sans qualification**. Carter sec et balancier documentés ; pas d’assertion de fiabilité ni de début de fabrication/vente mondiale déduits du millésime. Photo sous **CC BY-SA 3.0**, donnée **juin 1973 en rénovation**, `approximate`, légende incrustée et cadrage conservés ; pas une TX650 ni une XS750. Vue sombre de groupe Z650/TX750 rejetée, métadonnées 1976 de la Kawasaki non transférées à la Yamaha.

Photos Honda, Suzuki et Kawasaki sous **CC BY 2.0**, auteur **SG2012** selon `extmetadata` ; TX750 par **Robertfranky**. API par modèle, catégories et titres ; catégorie **Yamaha TX 750** avec espace trouvée après échec de TX750. Aperçus puis six WebP inspectés, 18 variantes sans agrandissement et attributions/originaux/licences conservés. `exact` ne certifie pas chaque pièce restaurée.

Continuités : Bonneville `4`, R75/5 et R60/5 de période close **1969–1973**. Vues annuelles sans copie des chiffres ; **A7SS non prolongée après 1971**, périodes ouvertes des autres familles non extrapolées. T350/DX250/HX90 restent au registre ; **1 160 pistes ouvertes**, 88 fiches publiées sans photo inchangées.

Snapshot `catalogue-363-before-1972.json`, test 1971 figé, six tests dédiés, sources/candidats/décisions archivés, 363 modèles antérieurs et leurs médias conservés. Publisher isolé `/tmp/mp1972-media`. **404 tests JavaScript + cinq Python**, build et catalogue complet **6 912 352 octets** depuis quatre parties sous 6 Mio chacune. Pas de nouvelle recette navigateur/mobile/Lighthouse. Travaux **1959–1972 locaux**, sans commit/push ni déploiement dans ces intégrations. Prochaine année de recherche : **1973**.

### 3.18 Lot 1973 — 24 décembre 2026

Trois fiches : **BMW R90S, Yamaha RD350 à air et Honda Elsinore CR250M**, cinq photos locales, trois continuités et **370 véhicules**. [Sources, crédits et décisions](docs/inventories/1973.md). Six fiches/familles pour l’année, huit références dont deux différées.

- R90S : production 1973–1976, présentation 1973 séparée, 898 cm³/49,3 kW selon Classic ; notice marquée comme créée avec IA, corroborée par communiqué constructeur allemand pour 1973 et **67 PS**. Pas de chiffres R12S moderne, masse/boîte inconnues. Photo Daytona Orange de **1975** sous CC BY-SA 2.0 DE, réserve explicite ; préparation de course rejetée.
- RD350 : Yamaha atteste l’année 1973 ; Wikipédia C complète architecture/cylindrée **347 cm³**, bicylindre deux-temps à air. Puissance, masse et boîte non généralisées entre marchés ; LC et Rajdoot distinctes. Trois vues, dont détail réservé à la galerie, millésimes individuels inconnus.
- CR250M : chronologie Honda par millésime **1973**, vente japonaise **26 septembre 1972** selon communiqué original, dates conservées séparément sans inventer prototype ni lancement mondial 1973. Spécifications initiales 1972 non transférées en bloc à chaque configuration 1973 ; champs inconnus conservés. Tout-terrain/compétition, photo de la première famille au musée, pas la moderne 1996 malgré le titre Commons.
- Bonneville `4`, BMW R75/5 et R60/5 réutilisées. **Les deux /5 atteignent leur borne de 1973 : pas de report en 1974 sans preuve nouvelle**. T140 750 non fusionnée avec T120. RD250 et TX500 confirmées mais différées faute de photo fiable ; T350/DX250/HX90 restent au registre. Total ouvert **1 162**, 88 fiches publiées sans photo inchangées.

Un téléchargement complémentaire a été refusé par le contrôle automatique pour **limite d’utilisation**, sans conclusion d’insécurité. Cinq aperçus et leurs `extmetadata` étaient déjà téléchargés ; conversion entièrement locale avec requêtes interdites et réévaluation des licences enregistrées. Cinq photos / 15 WebP, **960 px de côté maximal réel**, sans agrandissement, URL haute définition conservée. Remplacer par les originaux quand une collecte autorisée sera disponible. Ne pas présenter les variantes nommées 1600 comme des fichiers effectivement de cette largeur. `publish-1973-media.py --offline-previews` décrit les entrées locales requises ; la PWA ne dépend pas du staging.

Snapshot des 367 véhicules, test 1972 figé, six tests dédiés, anciens modèles et médias conservés. **410 tests JavaScript et cinq Python**, build complet **6 973 240 octets** depuis quatre parties précachées sous 6 Mio. Version applicative v1.1.0 conservée après fusion ; prochaine année demandée : **1974**. Pas de nouvelle recette navigateur/mobile/Lighthouse.

### 3.19 Lot 1974 — 24 décembre 2026

Quatre fiches : **Honda Dream CB400 Four 408, Ducati 750 SS Green Frame, Yamaha TZ750 A, Kawasaki KZ400 Twin**, six photos et **374 véhicules**. Une continuité **R90S**, cinq fiches/familles documentées pour l’année. Six références, dont une décision de ne pas attester T120 en 1974. [Rapport détaillé, sources et crédits](docs/inventories/1974.md).

- Honda : communiqué 3 décembre, vente japonaise **4 décembre 1974**, 408 cm³/quatre cylindres OHC à air/37 PS/six rapports, 185 kg sans qualification inventée, kick et démarreur, disque avant/tambour arrière. Pas les 398 cm³ des versions japonaises ultérieures, pas CB400 moderne. Relation sourcée avec CB350 Four. Deux photos de musée, principale donnée 1974 et galerie sans millésime individuel certifié.
- Ducati : preuve de construction 1974 par notice de collection Stuart Parr/The Vintagent (B), **présentation à Milan novembre 1973** par Ducati français (A). 748 cm³, Desmo bicylindre quatre-temps, **72 cv/187 kg à sec** constructeur ; les chiffres 70 hp/397 lbs de la collection ne sont pas mélangés. Série de 401 documentée dans les notes. Paramètre optionnel **`presentation_source_key`** dans l’importeur partagé, source de présentation/`confirmed_fields` testée ; ancien comportement inchangé en son absence. Photo donnée 1974 et détail de réservoir ; pas de Formula de course, GT ou Supersport moderne transférée.
- Yamaha : compétition client **TZ750 A 1974**, **694 cm³**, quatre cylindres deux-temps à liquide, six rapports, **90 PS/66,2 kW**. La notice précise chiffres client ; la 0W19 usine, les 748 cm³ et Monocross/OW31/TZ750F ultérieures restent distincts. Photo TZ750 A Paris 2016 ; licence CC BY-SA 4.0. Masse inconnue.
- Kawasaki : modèle 1974 documenté par Heritage et catalogue pièces, Wikipédia C seulement pour **398 cm³/deux cylindres**. Puissance, refroidissement, boîte/masse non déduits du tableau Z400J quatre cylindres de la même page. Origine de marque Japon distincte du lieu de montage d’un exemplaire ; repère d’usine américaine non transformé en première production mondiale. Photo personnelle de **Zshutterbug prise et donnée 1974**, domaine public déclaré ; original **499 × 380 px**, sans agrandissement, y compris fichiers nommés 800/1600. Meilleure vue exacte à chercher.

Les six originaux ont été importés et licences réévaluées ; 18 WebP locaux. Cinq images permettent des variantes proches de 1500–1600 px ; ne pas promettre cette définition pour KZ400. Aperçus et WebP inspectés, attributions et URLs originales conservées. Rejets CB400 titrée 1971, Formula Ducati course, 0W19 pour configuration client, Z400J et autre KZ400 peu définie/modifiée archivés.

**R75/5 et R60/5 non prolongées après 1973. T120 non reportée en 1974** : la notice de musée dit début des années 1970 et T140 en 1973 sans borne prouvant T120 en 1974. Décision référencée sur la fiche 4, sans nouvelle attestation ; auditer les anciennes attestations T120 de début 1970 sans réécrire les snapshots. R90S seule réutilisée (1973–1976), vue annuelle sans recopier ses chiffres. Les 1 162 pistes et 88 fiches publiées sans photo restent inchangées.

Snapshot des 370 véhicules, test 1973 figé, six tests dédiés. **416 tests JavaScript + cinq Python**, build et catalogue de **7 044 506 octets** restitué depuis quatre parties sous 6 Mio. Version applicative v1.1.0, 374 motos ; pas de nouvelle recette navigateur/mobile/Lighthouse. Les travaux jusqu’à 1973 ont été poussés (`4476de9`, fusion `f88bf8d`, puis `0aaf5b4`) avant les ajouts 1974, initialement locaux et inclus dans la livraison Git suivante. Prochaine année : **1975**.

### 3.20 Lot 1975 — 24 décembre 2026

**Honda Gold Wing GL1000, Suzuki RE-5 et Ducati 900 SS**, cinq photos locales et **377 véhicules**. Une continuité R90S, quatre fiches/familles documentées pour l’année, cinq références dont une différée. [Rapport détaillé](docs/inventories/1975.md).

- GL1000 : Honda documente présentation septembre **1974**, moteurs et série des motos complètes décembre **1974**, vente américaine **1975**. Quatre cylindres à plat quatre-temps OHC à liquide, **999 cm³** via l’histoire des 75 ans, transmission par arbre via la fiche modèle. Premier prototype inconnu, M1 six-cylindres non transféré ; puissance/boîte/masse laissées inconnues. Grand carénage non installé en série sur le premier modèle ; pas de données GL1100/1500/1800. Deux vues données 1975, Barber et Seattle.
- RE-5 : Suzuki 1975, **Wankel monorotor 497 cm³** à liquide, cinq rapports, **62 PS/45,6 kW**, **74,5 Nm**, **230 kg à sec**. `cylinders:null`, pas un rotor compté comme cylindre ni convention zéro inventée. Arrêt « environ un an après » non converti en année de fin exacte. Deux vues M avec instrumentation spécifique ; type A 1976 et légende dite 1974 mais montrant le type ultérieur non assimilés à la première génération.
- 900 SS : Ducati précise **864 cm³**, bicylindre en L Desmo à couples coniques, carters carrés, adoption sur 900 SS en **1975**. Le prototype du **moteur** 860 de Montjuïc en 1973 ne date pas le premier prototype de la **moto** : `prototype_year` inconnu. Rappel français résumant 860 distinct de la précision 864 ; aucun chiffre Superlight moderne 904 cm³, masse/puissance ou NCR transféré. Relation avec 750 SS sans fusion.

R90S seule réutilisée selon période 1973–1976, vue annuelle sans copier ses chiffres. /5 et T120 non reportées par défaut ; audit T120 conservé. **TT500 confirmée par Yamaha pour 1975 mais différée faute de photo validée**, distincte de XT500 1976, TT125/250 et TT600. Les autres pistes restent au registre ; **1 163 références ouvertes**, 88 fiches sans photo inchangées.

Cinq originaux Commons importés et inspectés avant/après conversion ; 15 WebP de plus grand côté **1600 px** sans agrandissement. Silosarg, Dennis Bratland, Gtregs75 et Calreyn88 crédités ; licences CC BY-SA 3.0/4.0 contrôlées individuellement. Une requête 429 et recherche saturée ont nécessité reprises et catégories exactes. Aucun droit déduit de l’âge. Images données 1975 sans certification des numéros/restaurations ; légende GL1000 mêlant données modernes, NCR 1978 et type A 1976 écartés.

Snapshot des 374 véhicules, test 1974 figé, six tests dédiés ; anciens modèles et médias conservés. **422 tests JavaScript + cinq Python**, build et catalogue intégral de **7 100 644 octets** depuis quatre parties sous 6 Mio (maximum 2 366 190 octets). Métadonnées v1.1.0 / 377 motos, pas de nouvelle recette navigateur/mobile/Lighthouse. Dépôt déjà propre et synchronisé sur **603cf8c** au début de la demande de commit/push, aucun commit vide ; 1975, initialement local après l’ajout, est inclus dans la livraison Git suivante. Prochaine année : **1976**.

### 3.21 Lot 1976 — 24 décembre 2026

**Yamaha XT500, Suzuki GS750, BMW R100RS et Yamaha GX750/XS750**, six photos locales et **381 véhicules**. Une continuité R90S, cinq fiches/familles documentées, cinq références sans nouvelle piste différée. [Sources, crédits et limites](docs/inventories/1976.md).

- XT500 : Yamaha documente la série et le lancement **1976**, 499 cm³, monocylindre OHC à air, 30 PS/22 kW, 38,2 Nm, 139 kg sans qualification sèche/équipée inventée. TT500 de 1975 reste distincte et différée ; pas de préparation de rallye ultérieure transférée. Deux vues données 1976 au Yamaha Communication Plaza.
- GS750 : seul tableau Suzuki **1976**, 748 cm³, quatre cylindres DOHC deux soupapes à air, cinq rapports, 68 PS/50 kW, 58,8 Nm, **221 kg à sec**. Ne pas copier GSX750E 1980/1983. Double disque janvier 1978 et roues moulées GS750E juillet 1978 séparés ; illustration GS750E de musée approximative, pas preuve de la configuration initiale. Colleda CO 1954 déjà quatre-temps.
- R100RS : communiqué constructeur allemand, présentation IFMA **1976**, production **1976–1984**, Boxer 980 cm³, **70 PS/51 kW**. Pas de 84 PS Nardò ni 60 PS Monolever ultérieure ; premier prototype, masse, boîte/refroidissement laissés inconnus. Photo donnée **1977** annotée approximative ; notice Classic marquée IA non utilisée comme preuve principale.
- GX750 : série japonaise Yamaha **1976**, trois cylindres DOHC à air, 747 cm³, arbre, **60 PS/44,1 kW**, 58,8 Nm, 229 kg non qualifiés. **GX750II 67 PS et 3-en-2 l’année suivante**, pas première série. Alias XS750 d’export documenté par Wikipédia C pour éviter un doublon, sans transférer ses chiffres. Vue XS750 export à jantes moulées approximative ; galerie GX à gauche/Kawasaki W1 SA à droite partiellement masquée, dates non mélangées.

R90S seule continuité : **ne pas prolonger après 1976 sans preuve nouvelle**. /5 et T120 non reportées ; anciennes pistes et audit T120 conservés. **1 163 références ouvertes**, 88 fiches publiées sans photo inchangées. Chercher des vues isolées des premières configurations GS750/GX750 et de R100RS 1976.

Six originaux importés et inspectés avant/après conversion, **18 WebP**, côté maximal 1600 px sans agrandissement. Rainmaker47, PekePON, Coup final, JanH015, Piero at Dutch Wikipedia et 先従隗始 crédités. BY-SA 3.0/4.0, domaine public GS750E et CC0 groupe contrôlés individuellement ; aucun droit déduit de l’âge. Rejets de GS modifiée, cadrage dominé par bâtiment et demi-vue XS archivés.

Snapshot des **377 véhicules**, test 1975 figé ; anciens modèles, sources, médias et 900 chemins historiques/1002 chemins média préservés. **428 tests JavaScript + cinq Python**, build et restitution de **7 171 140 octets**, quatre parties sous 6 Mio (maximum 2 362 084). Métadonnées v1.1.0 / 381 motos, pas de nouvelle recette navigateur/mobile/Lighthouse. **1975 commité et poussé sur main dans 83dbdaf avant 1976** ; ajouts 1976, initialement locaux, inclus dans la livraison Git avant 1977, aucun déploiement annoncé. Prochain lot : **1977**.

### 3.22 Lot 1977 — 30 décembre 2026

**Honda Hawk II CB400T, Suzuki GS550, Kawasaki Z650 B1 et Yamaha Passol S50**, sept photos locales et **385 véhicules**. Deux continuités, six fiches/familles et six références sans nouvelle piste différée. [Sources, crédits et limites](docs/inventories/1977.md).

- Hawk II : communiqué Honda japonais **12 mai 1977**, vente **25 mai**, 395 cm³, bicylindre OHC à air trois soupapes, cinq rapports, **40 PS**, **181 kg de masse véhicule**, sans qualification sèche inventée. Couple original 3,2 kg-m noté, pas converti automatiquement en Nm ; kW inconnus. Comstar corroborées dans Honda CB Models ; pas de CB400 Four quatre-cylindres/408 cm³ ni de CB400A automatique transférée. Deux photos CB400T manuelles, marché/millésime non certifiés, `approximate` ; Hawk III/CB400N et Super Four rejetées.
- GS550 : tableau Suzuki **1977**, 549 cm³, quatre cylindres DOHC deux soupapes à air, six rapports, **51 PS/37,5 kW**, **198 kg à sec**, **41,2 N-m**. La prose anglaise écrit 41,1 kg-m : archive japonaise donnant 4,2 kg-m dans prose/tableau et deux soupapes utilisée pour recouper le tableau anglais, aucune conversion inventée. GS550E à roues moulées donnée 1978, versions E/ES/GSX non généralisées. Vue principale entière à rayons, millésime inconnu, et détail moteur 1977 en galerie seulement.
- Z650 B1 : Kawasaki Heritage modèle **1977**, **64 horsepower**, kW inconnus ; Old Bike B documente 652 cm³, quatre cylindres DOHC deux soupapes à air, cinq rapports, chaîne et **211 kg à sec**, période **1976–1983**. Mention Tokyo fin 1975 non recoupée, présentation structurée et prototype inconnus ; lancement presse 1976 et millésime 1977 distincts. Pas la Z650 moderne bicylindre 649 cm³. B1 photographiée en 2008, donnée 1976/1977, accessoires non certifiés.
- Passol S50 : Yamaha série **1977**, scooter **thermique** monocylindre deux-temps à air 49 cm³, **2,3 PS/1,7 kW**, 3,6 Nm, **45 kg non qualifiés**, embrayage centrifuge automatique ; nombre de rapports inconnu. Ne pas copier Passola SA50 1978 (2,8 PS, deux rapports, 51 kg) ni Passol électriques 2000. Deux vues données 1977 au musée, électrique Passol-L 2005 rejeté.

R100RS réutilisée selon sa période **1976–1984**. Yamaha confirme GX750II l’année suivant 1976 : attestation **1977** mentionnant **67 PS et 3-en-2**, sans nouveau modèle ni remplacement des **60 PS** de la GX750 japonaise initiale. Vue annuelle sans caractéristiques structurées héritées. **R90S non prolongée après 1976** ; /5 et T120 non reportées, audit T120 et anciennes pistes conservés. **1 163 références ouvertes**, 88 fiches sans photo inchangées.

Sept originaux inspectés et importés, **21 WebP sans agrandissement**. joel, Maestro_AU, NESR, Matthew Newton, Daveymat, Rainmaker47 et baku13 crédités selon les métadonnées ; licences BY 2.0 et BY-SA 2.0/2.5/3.0/4.0. Bornes réelles : Honda 1200/1024 px, détail moteur 800 px, Passol orange 1152 px ; trois autres sources atteignent 1600 px. Dates de numérisation non assimilées à une date de photographie ; aucun droit déduit de l’âge. Préférer ultérieurement des vues des configurations japonaises initiales et une GS550 1977 mieux documentée.

Snapshot des **381 véhicules**, test 1976 figé ; anciens modèles, sources, médias et **918 chemins historiques/1020 chemins média** préservés. **434 tests JavaScript + cinq Python**, build et restitution de **7 246 821 octets** depuis quatre parties sous 6 Mio (maximum 2 357 626). Métadonnées v1.1.0 / 385 motos, pas de nouvelle recette navigateur/mobile/Lighthouse. **1976 commité et poussé sur main dans d41676b avant 1977** ; ajouts 1977, initialement locaux, inclus dans la livraison Git avant 1978, aucun déploiement annoncé. Prochain lot : **1978**.

### 3.23 Lot 1978 — 30 décembre 2026

**Honda CBX 1000, Yamaha SR500, Suzuki GS1000 et Kawasaki Z1-R**, six photos locales et **389 véhicules**. Quatre continuités, huit fiches/familles et huit références sans nouvelle piste différée. [Sources, crédits et limites](docs/inventories/1978.md).

- CBX : Honda Brésil atteste lancement début **1978**, production **1978–1982**, six cylindres DOHC et **105 CV**. Le nom 1050 est nominal, **1047 cm³** corroborés par Honda Italia et le National Motor Museum, notices titrées **1979**. Moteur quatre-temps à air/24 soupapes confirmé dans Honda Italia ; histoire Pro-Link **1981**, masse 247 kg, boîte et couple de cette page non attribués à la configuration 1978. Pas de conversion 105 CV/105 bhp musée, kW inconnus ; prototype inconnu et RC166/CBX400/550 distinctes. Deux vues données 1978, domaine public déclaré de l’une, pas déduit de l’âge.
- SR500 : Yamaha série **1978**, monocylindre quatre-temps SOHC deux soupapes à air **499 cm³**, **32 PS/23,5 kW**, 36,3 Nm, **158 kg non qualifiés**. Routière distincte de XT500 et SR400 ; boîte/prototype inconnus, freinage non généralisé entre marchés. Vue entière sans millésime certifié `approximate`, préparations café racer/modifiée rejetées.
- GS1000 : seul tableau Suzuki **1978**, **997 cm³**, quatre cylindres DOHC deux soupapes à air, cinq rapports, **87 PS/64 kW**, 83,4 Nm, **234 kg à sec**. Tableau GSX1100E 1980, chiffres Yoshimura de course et arbre de GS1000G non transférés. Vue GS1000S au musée Barber signalée comme autre version de famille, `approximate` ; chercher une GS1000 routière initiale sans tête de fourche.
- Z1-R : Kawasaki Heritage gamme **1978**, **90 horsepower**, kW inconnus ; source Kawasaki polonaise **1015 cm³**, JUST BIKES B pour quatre cylindres DOHC à air/cinq rapports/chaîne. Sortie fin 1977 dans cette revue distinguée du millésime constructeur ; présentation/prototype/début exact inconnus. Ne pas recopier son tableau incohérent compression/couple/carburateurs, masse laissée inconnue. Réservoir initial 13 l distinct des 20 l ultérieurs, Z1R-TC turbo distincte. Vue principale Rikita donnée 1978 en 1600 px, vue latérale Massabossa de type D1 en galerie seulement (640 px).

R100RS **1976–1984** et Z650 **1976–1983** réutilisées. GS750 : double disque **janvier 1978**, GS750E à roues moulées **juillet 1978** ; GS550E attestée **1978**. Ces évolutions de famille ne créent pas de doublons ni de réécriture des chiffres initiaux ; vues annuelles sans techniques héritées. **R90S non prolongée après 1976, GX750II non reportée après sa preuve 1977**. /5/T120 et audit T120 conservés, anciennes pistes inchangées : **1 163 références ouvertes**, 88 fiches publiées sans photo.

Six originaux inspectés et importés, **18 WebP sans agrandissement**. Andrés Teixidó, Calreyn88, Addvisor, Mike Schinkel, Rikita et Massabossa crédités ; domaine public déclaré, BY 2.0, BY-SA 3.0/4.0. CBX principale 1024 px, Z1-R latérale 640 px en galerie ; quatre autres sources atteignent 1600 px. Conversions et réserves publiées, aucun droit déduit de l’âge.

Snapshot des **385 véhicules**, test 1977 figé ; anciens modèles, sources, médias et **939 chemins historiques/1041 chemins média** préservés. **440 tests JavaScript + cinq Python**, build et restitution de **7 320 949 octets** depuis quatre parties sous 6 Mio (maximum 2 353 422). Métadonnées v1.1.0 / 389 motos, pas de nouvelle recette navigateur/mobile/Lighthouse. **1977 commité et poussé sur main dans 809e74d avant 1978** ; ajouts 1978, initialement locaux, inclus dans la livraison Git avant 1979, aucun déploiement annoncé. Prochain lot : **1979**.

### 3.24 Lot 1979 — 30 décembre 2026

**Honda CB900F, Kawasaki Z1300, Ducati 500 Pantah et Yamaha TZ350 de compétition-client**, sept photos et **393 véhicules** ; trois continuités, sept références sans nouvelle piste différée. [Sources, crédits et limites](docs/inventories/1979.md).

- CB900F : Honda modèle européen **1979** ; Dumas B pour **901 cm³**, quatre cylindres quatre-temps DOHC 16 soupapes à air, **95 ch**, cinq rapports, chaîne, **232 kg à sec** distincts de 250 kg avec les pleins. Ligne 1979–1980 de cette version non assimilée à la fin de toute la famille ; fin/prototype/présentation, kW et couple inconnus. Ni Hornet 919 moderne, ni TRAC/F2/RCB ultérieures. Photo principale non datée et galerie **1982** signalées approximatives.
- Z1300 : Heritage gamme **1979**, six cylindres à liquide, arbre et trois carburateurs double corps ; musée allemand B pour **1286 cm³**, DOHC quatre-temps et cinq rapports, exemplaire reçu neuf et jamais utilisé. **100 PS/106 Nm/317 kg concernent le marché allemand**, 120 PS possibles et 130 PS injectés ailleurs distincts ; Heritage parle de 120 bhp sur une évolution injectée. Puissance/masse/couple génériques inconnus, sans moyenne ni conversion arbitraire. Photo musée 1979 exacte, pas de Voyager ou turbo transférés.
- Pantah : Ducati documente **1979**, **498,9 cm³**, bicylindre en L Desmo à courroies/deux soupapes, **45 hp**, **180 kg à sec**. MOTORRAD B : rouge en série 1979, bleu clair 1980, quatre-temps à air/cinq rapports/chaîne. Pas de 46 PS allemands, 202 kg ou 50–53 PS de l’exemplaire préparé copiés. Prototype/présentation inconnus ; 600/650 et TT2 distinctes. Deux vues de 500 bleue, donc autre livrée/millésime, approximatives.
- TZ350 : Yamaha version **1979 client de compétition**, **347 cm³**, deux cylindres deux-temps à liquide, six rapports, **58 PS/42,7 kW**, power jets ; masse/couple inconnus. 1979 ne date pas le début de famille, prototype/bornes inconnus. Pas de YZR usine/RD routière/TZ250/TZ750 ni chiffres de la photo **1977, 349 cm³/63 HP** transférés. Galerie donnée 1978 ; couleurs/logos de la moto exposée reproduits selon Yamaha, pas preuve d’origine conservée.

R100RS 1976–1984, Z650 1976–1983 et CBX 1978–1982 réutilisées, sans techniques héritées dans la vue annuelle. R90S/GX/GS750E/GS550E non reconduites sans preuve ; anciennes pistes et audit T120 conservés : **1 163 références ouvertes**, 88 fiches sans photo.

Sept sources photo inspectées : **six originaux + un aperçu TZ350** après dépassement de la limite de taille (`curl 63`), URL haute définition conservée. **21 WebP sans agrandissement** : deux Pantah à 1280 px, galerie TZ350 à 960 px, quatre autres à 1600 px. Reg Mckenna, Mr.choppers, Zweiradmuseum Neckarsulm, elenchos (deux mentions), Neozoon et Thesupermat crédités ; BY/BY-SA contrôlées individuellement. Rejets de composite Honda, Z1300 1984, Pantah600/TT2, TZ250 incertaine et YZR350 usine archivés. Aucun droit déduit de l’âge.

Snapshot des **389 véhicules**, test 1978 figé ; anciens modèles, sources, médias et **957 chemins historiques/1059 chemins média** préservés. **446 tests JavaScript + cinq Python**, build et restitution de **7 399 616 octets**, quatre parties sous 6 Mio (maximum 2 348 558). Métadonnées v1.1.0 / 393 motos, pas de nouvelle recette navigateur/mobile/Lighthouse. **1978 commité et poussé dans 52845fc avant 1979** ; ajouts 1979 initialement locaux, inclus dans la livraison Git avant 1980, aucun déploiement annoncé. Prochain lot : **1980**.

### 3.25 Lot 1980 — 30 décembre 2026

**Honda CB250RS, Yamaha RZ250, Suzuki GSX1100E et Yamaha XT250**, six nouvelles photos et **397 véhicules**. Six attestations sur des fiches existantes, dix fiches/familles et dix références sans nouvelle piste différée. [Sources, crédits et limites](docs/inventories/1980.md).

- CB250RS : communiqué japonais **27 février 1980**, vente **1er mars**, 248 cm³, monocylindre quatre-temps à air, **25 PS**, cinq rapports, kick, **128 kg à sec** distincts de 139 kg en ordre de marche. Couple original 2,2 kg-m non converti, kW inconnus ; colonne CB650 Custom non copiée. RS-Z 1981 **26 PS/démarreur électrique** séparée, pas de RFVC 30 PS/CB250T bicylindre transféré. Deux vues données 1980.
- RZ250 : Yamaha série **1980**, 247 cm³, bicylindre deux-temps à liquide, **35 PS/25,7 kW**, 29,4 Nm, **139 kg non qualifiés**. History21 : présentation Tokyo **1979**, vente japonaise **août 1980**, RZ350 **mars 1981**. Présentation sourcée séparément, prototype inconnu ; pas de 350 cm³/45 PS, YPVS/RZ250R ou chiffres TZ. Deux vues données 1980 ; légende photo RD250 non assimilée à la RD250 à air ancienne.
- GSX1100E : seuls tableaux **1980**, 1074 cm³, quatre cylindres quatre-temps DOHC quatre soupapes à air, TSCC, cinq rapports. Prose **105 PS** contre tableau **100 PS/73,6 kW** dans archives anglaise ET japonaise : puissance inconnue. Tableau 266 kg à sec/85,3 Nm et valeurs secondaires C de 243 kg conservés en notes, masse/couple génériques inconnus avant brochure/version précise. Source C utilisée pour alias GS1100E 16-soupapes, pas remplacement de la cylindrée A. Pas de GS1000, Katana/GSX-R/1135 cm³/anti-dive ultérieur. Photo musée donnée **1981**, approximative.
- XT250 : Yamaha série **1980**, 249 cm³, monocylindre quatre-temps SOHC deux soupapes à air, **21 PS/15,4 kW**, 19,6 Nm, **114 kg non qualifiés**, Monocross. Boîte/prototype/bornes inconnus ; pas de Serow moderne à injection, XT500 ou DT deux-temps transférés. Vue de musée donnée 1980.

R100RS, Z650 et CBX réutilisées selon périodes fermées. CB900F **1979–1980** attestée par Dumas sans fin inventée de famille ; Pantah bleu clair **1980** par MOTORRAD sans chiffres de préparation copiés. **BMW R80 G/S déjà présente sous identifiant 8 : aucun doublon**. BMW Group atteste sa construction/lancement 1980 ; attestation A ajoutée, photo existante Mr.choppers donnée **1981** conservée. **La fiche brute reste unreviewed, existence_verified:false et dates inchangées ; seule la vue annuelle 1980 devient vérifiée, sans techniques héritées.** Pas de Paralever/Dakar transférés ; collections et modifications locales conservées. Ne pas annoncer 378 existences brutes vérifiées : le compteur reste **377**.

Six originaux inspectés/importés, **18 WebP sans agrandissement** ; RZ principale plafonnée à **1500 px**, cinq autres à 1600 px. Rikita, SG2012, Rainmaker47 et Zweiradmuseum Neckarsulm crédités, BY/BY-SA individuelles. Rejets de RS1984, RZ250R1987, GSX1982 modifiée et XT2008 archivés ; média BMW antérieur inchangé. **1 163 pistes et 88 fiches sans photo** conservées.

Snapshot des **393 véhicules**, test 1979 figé ; anciens modèles/sources/médias et **978 chemins historiques/1080 chemins média** préservés. **452 tests JavaScript + cinq Python**, build et restitution de **7 477 185 octets**, quatre parties sous 6 Mio (maximum 2 343 891). Métadonnées v1.1.0 / 397 motos, pas de nouvelle recette navigateur/mobile/Lighthouse. **1979 commité et poussé dans 7d72368 avant 1980** ; ajouts 1980, initialement locaux, inclus dans la livraison Git avant 1981, aucun déploiement annoncé. Prochain lot : **1981**.

### 3.26 Lot 1981 — 30 décembre 2026

**Honda CBX400F NC07, Suzuki GSX1100S Katana, Yamaha XV750 Special et Kawasaki GPz1100 B1**, cinq photos locales et **401 véhicules**. Trois continuités R100RS/Z650/CBX, sept références, aucune nouvelle piste différée. [Sources, crédits et réserves](docs/inventories/1981.md).

- Honda : communiqué **27 octobre**, vente **17 novembre 1981**, 399 cm³, quatre cylindres quatre-temps DOHC seize soupapes à air, 48 PS, six rapports, démarreur électrique. **173 kg sec distincts de 189 kg en ordre de marche**, couple 3,4 kg-m non converti. Pas de CBX six cylindres, CBX550 ou Integra carénée 1982. Photo principale donnée 1981, seconde vue de famille à millésime non certifié.
- Katana : archive Suzuki section **1981** uniquement, présentation Cologne **1980**, production **1981**, 1074 cm³/quatre cylindres à air/111 PS/81,6 kW/96,1 Nm/cinq rapports/**232 kg sec**. Pas de valeurs des sections 1994/2019, 1000 SZ, 750 à phare escamotable ou GSX1100E nue. Photo musée donnée 1981, panneau devant une partie de roue.
- XV750 Special : Yamaha Production Model **1981**, V à 75 degrés OHC deux soupapes à air, **748 cm³/60 PS/44,1 kW/62,8 Nm/212 kg non qualifiés**, arbre et Monocross. Boîte et bornes exactes inconnues ; pas de XV920/1000/1100 ou suspension ultérieure à deux amortisseurs transférée. Photo XV750SE de première génération, millésime non certifié et accessoires signalés.
- GPz1100 : Kawasaki Lime Green **1/2022 p.30**, page rendue et inspectée. IFMA **1980**, B1 de série **1981**, quatre cylindres à air à injection, deux soupapes. 100 PS contextualisés par le marché allemand/91 Nm conservés en notes ; chiffres universels, cylindrée précise, masse et rapports structurés inconnus avant document de version plus précis. **B1 sans petit carénage**, B2 1982 avec pare-vent, ZX1100A 1983 demi-carénage/Unitrak/120 PS distincts ; pas de GPZ1100 liquide des années 1990. Photo Ritzel B1 donnée 1981.

Aucun prototype déduit d’une présentation. Vérification des doublons préalable ; BMW id8, CB900F, Pantah, GX750II, GS750E/GS550E et R90S non reconduites sans preuve nouvelle. **1 163 références ouvertes** et **88 fiches publiées sans photo** conservées.

Cinq originaux importés ; Katana récupérée après délai réseau pour remplacer l’aperçu provisoire. **15 WebP sans agrandissement** : Honda principale 1500 × 1595, seconde Honda/Katana/Yamaha 1600 px de large, Kawasaki 1440 × 1080. Aperçus et WebP inspectés ; crédits Rikita, Rainmaker47, MenowinXXL, Ritzel et licences BY/BY-SA individuels. Fichier Kawasaki à licence non autorisée et variantes Integra/Yoshimura/ZX A2 rejetés. Collecte Commons interrompue une fois par 429 puis reprise ; pas de requêtes d’image à l’ouverture de la PWA.

Snapshot des **397 véhicules**, test 1980 figé ; anciens véhicules/marques/constructeurs/sources/médias, **996 chemins historiques et 1098 chemins média** préservés. **458 tests JavaScript + cinq Python**, build et restitution de **7 543 068 octets**, quatre parties sous 6 Mio (maximum 2 339 487). Métadonnées v1.1.0 / 401 motos ; pas de nouvelle recette navigateur/mobile/Lighthouse. **1980 commité et poussé sur main dans 1b60ac8 avant 1981** ; ajouts **1981, initialement locaux, inclus dans la livraison Git avant 1982**, aucun déploiement annoncé. Prochain lot : **1982**.

### 3.27 Lot 1982 — 31 décembre 2026

**Honda VF750S Sabre, Honda CX500 Turbo, Yamaha XJ650 Turbo, BMW R80 ST**, 5 photos locales, 3 continuités et **405 véhicules**. Sabre japonaise séparée de Magna/V65 ; masses sèches et équipées distinguées. XJ650 Turbo à carburateurs et marché export 1982 distincts des chiffres photo 1983. CX datée par exemplaire de musée, première fabrication inconnue et contradictions documentées. R80 ST distincte de G/S id8, notice BMW avec mention IA recoupée par un club indépendant. [Rapport complet : preuves, contradictions, crédits et limites](docs/inventories/1982.md). Les assertions détaillées et champs inconnus sont conservés dans `data/verified-1982.json`, jamais remplacés par ce résumé.

**405 véhicules**, 371 revues terminées, 385 existences vérifiées dans les fiches brutes ; 106 constructeurs, 107 marques, **1061 sources**, **63 lots**, **395 attestations**. Catalogue média : **317 fiches illustrées**, **88 sans photo**, 85 principales exactes et 232 approximatives ; **377 utilisations**, **374 fichiers sources**, **1128 chemins WebP**. Historique seul : 283 fiches illustrées, 122 sans photo, 343 utilisations, 341 fichiers et 1026 chemins.

Snapshot des 401 véhicules, test 1981 figé, 5 originaux et 15 WebP inspectés sans agrandissement. Les 1011 chemins historiques et 1113 chemins média antérieurs sont conservés. **464 tests JavaScript + cinq Python**, 69 modules sans double comptage du test ciblé. Build et restitution intégrale de **7 612 363 octets**, quatre parties précachées, maximum **2 334 786 octets** sous 6 Mio par ressource. Métadonnées v1.1.0 / 405 motos. Pas de nouvelle recette navigateur/mobile/Lighthouse ni score annoncé.

**1981 poussé sur main dans 76add63 avant 1982**. Ajouts 1982, initialement locaux, inclus dans la livraison Git avant 1983. Prochain lot : **1983**.

### 3.28 Lot 1983 — 31 décembre 2026

**Honda MVX250F, Suzuki RG250 Gamma, Yamaha RZ250R, BMW K100**, 5 photos locales, 3 continuités et **409 véhicules**. MVX V3 routière distincte de NS500 usine ; RG250 Gamma initiale et RZ250R YPVS distinguées des générations voisines ; K100 nue à quatre cylindres longitudinaux distincte des RS, K75 et versions seize soupapes. Dates, marchés et réserves photographiques conservés. [Rapport complet : preuves, contradictions, crédits et limites](docs/inventories/1983.md). Les assertions détaillées et champs inconnus sont conservés dans `data/verified-1983.json`, jamais remplacés par ce résumé.

**409 véhicules**, 375 revues terminées, 389 existences vérifiées dans les fiches brutes ; 106 constructeurs, 107 marques, **1072 sources**, **64 lots**, **398 attestations**. Catalogue média : **321 fiches illustrées**, **88 sans photo**, 87 principales exactes et 234 approximatives ; **382 utilisations**, **379 fichiers sources**, **1143 chemins WebP**. Historique seul : 287 fiches illustrées, 122 sans photo, 348 utilisations, 346 fichiers et 1041 chemins.

Snapshot des 405 véhicules, test 1982 figé, 5 originaux et 15 WebP inspectés sans agrandissement. Les 1026 chemins historiques et 1128 chemins média antérieurs sont conservés. **470 tests JavaScript + cinq Python**, 70 modules sans double comptage du test ciblé. Build et restitution intégrale de **7 680 732 octets**, quatre parties précachées, maximum **2 330 957 octets** sous 6 Mio par ressource. Métadonnées v1.1.0 / 409 motos. Pas de nouvelle recette navigateur/mobile/Lighthouse ni score annoncé.

**1982 poussé sur main dans 25fdd0d avant 1983**. Ajouts **1983, initialement locaux, inclus dans la livraison Git avant 1984**. Prochain lot : **1984**.

### 3.29 Lot 1984 — 31 décembre 2026

**Honda NS250R, Suzuki GSX750S Katana, Yamaha RZV500R, Kawasaki GPz900R Ninja**, 6 photos locales, 3 continuités et **413 véhicules**. NS250R aluminium distincte de NS250F/NSR ; Katana 750 à phare escamotable distincte de 1982/1100 ; RZV japonaise 64 PS séparée des RD500LC/RZ500 export ; GPz900R 1984 sans chiffres universels tirés de tables 1986/1990. GSX-R400 confirmée mais différée faute de photo initiale attribuable. [Rapport complet : preuves, contradictions, crédits et limites](docs/inventories/1984.md). Les assertions détaillées et champs inconnus sont conservés dans `data/verified-1984.json`, jamais remplacés par ce résumé.

**413 véhicules**, 379 revues terminées, 393 existences vérifiées dans les fiches brutes ; 106 constructeurs, 107 marques, **1085 sources**, **65 lots**, **401 attestations**. Catalogue média : **325 fiches illustrées**, **88 sans photo**, 89 principales exactes et 236 approximatives ; **388 utilisations**, **385 fichiers sources**, **1161 chemins WebP**. Historique seul : 291 fiches illustrées, 122 sans photo, 354 utilisations, 352 fichiers et 1059 chemins.

Snapshot des 409 véhicules, test 1983 figé, 6 originaux et 18 WebP inspectés sans agrandissement. Les 1041 chemins historiques et 1143 chemins média antérieurs sont conservés. **476 tests JavaScript + cinq Python**, 71 modules sans double comptage du test ciblé. Build et restitution intégrale de **7 755 335 octets**, quatre parties précachées, maximum **2 328 316 octets** sous 6 Mio par ressource. Métadonnées v1.1.0 / 413 motos. Pas de nouvelle recette navigateur/mobile/Lighthouse ni score annoncé.

**1983 poussé sur main dans 6fa9c3c avant 1984**. Ajouts **1984, initialement locaux, inclus dans la livraison Git avant 1985**. Prochain lot : **1985**.

### 3.30 Lot 1985 — 1er janvier 2027

**Honda Rebel 250, Suzuki GSX-R750, Yamaha V-Max 1200 et BMW K75C**, six photos locales, une continuité K100, cinq références et **417 véhicules**. Rebel japonaise MC13 233 cm³ distincte de la MC32 photographiée ; GSX-R japonaise SACS, présentation 1984/vente 1985 séparées ; V-Max américain initial sans chiffres des tableaux 1990/2009 ; K75C distinguée de S/RT/K100 et données de famille contextualisées. [Sources, chiffres et limites](docs/inventories/1985.md). Les notes détaillées restent dans `data/verified-1985.json`.

K75C : période 1985–1990 recoupée club/BMW, fiche détaillée club inaccessible, notice BMW avec mention IA utilisée avec recoupement. Puissance structurée inconnue avant document C précis ; ne pas copier le tableau familial Wikipédia ou les versions S/RT. V-Max : seul paragraphe rétrospectif sur 1985 dans le communiqué 2008, 1198 cm³ indiqués ; pas tableau 1679, données japonaises 1990 ou 145 PS supposés. Honda : 233 cm³/21 PS/137 kg sec distincts de 147 kg équipée et de l’évolution 22 PS. Suzuki : 749 cm³/77 PS/56,6 kW/179 kg sec de seule section japonaise initiale, pas export ni Limited ultérieure.

Photos : Rebel MC32 1997, K75C 1986, V-Max à année/marché précis non certifiés et galerie Suzuki 1985 gauche/1989 droite explicitement approximatives. Suzuki principale donnée 1985. Six originaux, 18 WebP inspectés sans agrandissement ; BMW 1024 px, cinq autres 1600 px de large. Attribution/licence par fichier, CC0 explicite pour la vue américaine First Krad.

**417 véhicules**, 383 revues terminées, 397 existences vérifiées dans les fiches brutes ; 106 constructeurs, 107 marques, **1097 sources**, **66 lots**, **402 attestations**. Catalogue média : **329 fiches illustrées**, **88 sans photo**, 90 principales exactes et 239 approximatives ; **394 utilisations**, **391 fichiers sources**, **1179 chemins WebP**. Historique seul : 295 fiches illustrées, 122 sans photo, 360 utilisations, 358 fichiers et 1077 chemins.

Snapshot des 413 véhicules, test 1984 figé ; anciennes fiches/sources/médias et 1059 chemins historiques/1161 chemins média conservés. R100RS/R80 ST non prolongées après 1984 ; anciennes pistes et GSX-R400 différée conservées, **1 164 références ouvertes**. **482 tests JavaScript + cinq Python**, 72 modules sans double comptage du test ciblé. Build et restitution intégrale de **7 824 919 octets**, quatre parties précachées, maximum **2 324 925 octets** sous 6 Mio par ressource. Métadonnées v1.1.0 / 417 motos. Pas de nouvelle recette navigateur/mobile/Lighthouse ni score annoncé.

**1984 commité et poussé sur main dans [ce31182](https://github.com/nouhailler/motopedior/commit/ce31182) avant 1985**. Ajouts **1985, initialement locaux, inclus dans la livraison Git avant 1986**. Aucun déploiement annoncé. Prochain lot : **1986**.

### 3.31 Lot 1986 — 1er janvier 2027

**Honda VFR750F RC24, Suzuki GSX-R1100, Yamaha FZX750 et Kawasaki GTR1000**, six photos locales, deux continuités K100/K75C, six références et **421 véhicules**. VFR750F japonaise distincte des colonnes VFR400 ; GSX-R1100 1052 SACS à cinq rapports séparée des 1127 et versions à liquide ; FZX initiale à six rapports distinguée du modèle exposé 1990 ; GTR1000 à cardan distincte de GPz1000RX et 1400GTR. [Sources, chiffres et limites](docs/inventories/1986.md). Les notes détaillées restent dans `data/verified-1986.json`.

Honda : communiqué du 20 mars, vente 1er avril, 748 cm³/77 PS/six rapports et 199 kg sec distincts des 221 kg véhicule ; colonne NC21 exclue. Suzuki : seule section 1986 de 1052 cm³, 130 PS/95,6 kW/101 Nm/197 kg sec et cinq rapports ; marché non indiqué, pas généralisation ni données 1989/1993. Yamaha : première boîte six rapports, modèle exposé 1990 à cinq rapports ; tableau export 87 PS/226 kg/75,5 Nm ambigu, chiffres structurés inconnus avant brochure initiale. Kawasaki : 997 cm³/quatre cylindres/liquide/six rapports avec complément Wikipédia ; puissance, couple, masse et bornes exactes de production inconnus, carrière 1986–2006 conservée en note.

Photos : VFR de musée à année/marché non certifiés, galerie RC24 1987 avec échappements/clignotants adaptables ; GSX-R et FZX données 1987 ; seconde FZX et GTR sans millésime précis. Six vues approximatives pour la version 1986, six originaux et 18 WebP inspectés, tous plafonnés à 1600 px de large, crédits BY/BY-SA individuels.

**421 véhicules**, 387 revues terminées, 401 existences vérifiées dans les fiches brutes ; 106 constructeurs, 107 marques, **1108 sources**, **67 lots**, **404 attestations**. Catalogue média : **333 fiches illustrées**, **88 sans photo**, 90 principales exactes et 243 approximatives ; **400 utilisations**, **397 fichiers sources**, **1197 chemins WebP**. Historique seul : 299 fiches illustrées, 122 sans photo, 366 utilisations, 364 fichiers et 1095 chemins.

Snapshot des 417 véhicules, test 1985 figé ; anciens véhicules/sources/médias et 1077 chemins historiques/1179 chemins média conservés. R100RS/R80 ST non prolongées, anciennes pistes et GSX-R400 différée conservées, **1 164 références ouvertes**. **488 tests JavaScript + cinq Python**, 73 modules sans double comptage du test ciblé. Build et restitution intégrale de **7 893 999 octets**, quatre parties précachées, maximum **2 322 284 octets** sous 6 Mio par ressource. Métadonnées v1.1.0 / 421 motos. Pas de nouvelle recette navigateur/mobile/Lighthouse ni score annoncé.

**1985 commité et poussé sur main dans [720c7d8](https://github.com/nouhailler/motopedior/commit/720c7d8) avant 1986**. Ajouts **1986, initialement locaux, inclus dans la livraison Git avant 1987**. Aucun déploiement annoncé. Prochain lot : **1987**.

### 3.32 Lot 1987 — 1er janvier 2027

**Honda VFR750R RC30, Suzuki GSX-R250, Yamaha FZR1000 Genesis et Kawasaki KLR650**, six photos locales, deux continuités K100/K75C, six références et **425 véhicules**. RC30 japonaise à 77 PS distincte des versions export/course ; GSX-R250 quatre cylindres distincte de la 250R 1989 et du bicylindre moderne ; FZR Genesis 989 séparée des EXUP ultérieures ; KLR650A à carburateur distinguée de Tengai, diesel et injection. [Sources, chiffres et limites](docs/inventories/1987.md). Notes détaillées dans `data/verified-1987.json`.

RC30 : communiqué 24 juillet, vente japonaise 31 août, 748 cm³/77 PS/six rapports ; 180 kg sec distincts de 201 kg véhicule, plan annuel 1000 non total mondial. GSX-R250 : seule section 1987, 248 cm³/quatre cylindres/45 PS/33,1 kW/24,5 Nm/138 kg sec/six rapports ; pas 143 kg/25,5 Nm de 1989 ni bicylindre 2017. FZR : export Genesis 989 cm³, 135 PS/99,3 kW/102 Nm, masse 229 kg non qualifiée ; ne pas appeler poids sec, rapports inconnus. KLR : A 652 cm³/monocylindre/liquide/DOHC/quatre soupapes/cinq rapports ; chiffres de performances et bornes exactes inconnus, Wikipédia seulement complément familial.

RC30 de musée sans millésime/marché certifiés ; GSX-R250 donnée 1987 mais équipée et partiellement cadrée, galerie GJ72A à année inconnue ; FZR donnée 1988 ; deux KLR A à millésime non certifié. Six vues approximatives pour les configurations initiales 1987. Six originaux et 18 WebP inspectés ; galerie Suzuki 768 px, FZR 1322 px, quatre autres 1600 px maximum sans agrandissement. Licence BY-SA 3.0 DE de Tam conservée, auteur manquant/ambigu et photos de variantes exclus.

**425 véhicules**, 391 revues terminées, 405 existences vérifiées dans les fiches brutes ; 106 constructeurs, 107 marques, **1119 sources**, **68 lots**, **406 attestations**. Catalogue média : **337 fiches illustrées**, **88 sans photo**, 90 principales exactes et 247 approximatives ; **406 utilisations**, **403 fichiers sources**, **1215 chemins WebP**. Historique seul : 303 fiches illustrées, 122 sans photo, 372 utilisations, 370 fichiers et 1113 chemins.

Snapshot 421 et test 1986 figé ; anciennes fiches/sources/médias et 1095 chemins historiques/1197 chemins média conservés, **1 164 références ouvertes** dont GSX-R400 toujours différée. **494 tests JavaScript + cinq Python**, 74 modules sans double comptage du test ciblé. Build et restitution intégrale de **7 963 477 octets**, quatre parties précachées, maximum **2 322 284 octets** sous 6 Mio par ressource. Métadonnées v1.1.0 / 425 motos. Pas de nouvelle recette navigateur/mobile/Lighthouse ni score annoncé.

**1986 commité et poussé sur main dans [998f5eb](https://github.com/nouhailler/motopedior/commit/998f5eb) avant 1987**. Ajouts **1987, initialement locaux, inclus dans la livraison Git avant 1988**. Aucun déploiement annoncé. Prochain lot : **1988**.

### 3.33 Lot 1988 — 1er janvier 2027

**Honda Africa Twin XRV650, Honda Gold Wing GL1500, Suzuki RGV250 Gamma et Yamaha TDR250**, six photos locales, deux continuités K100/K75C, six références et **429 véhicules**. XRV650 RD03 distincte de la XRV750 existante ; GL1500 six cylindres fabriquée en Ohio avec chiffres de l’import japonais ; RGV VJ21 à 90° séparée des RG parallèles et VJ23 ; TDR de série distincte du prototype de rallye. [Sources, chiffres et limites](docs/inventories/1988.md). Notes détaillées dans `data/verified-1988.json`.

RD03 : communiqué 12 mai/vente japonaise 20 mai, 647 cm³/V2/52 PS/195 kg sec contre 221 kg véhicule/cinq rapports ; 500 ventes japonaises ne sont pas le total mondial. GL1500 : annonce 8 avril/vente japonaise 9 avril, 1520 cm³/six cylindres OHC/97 PS SAE/360 kg sec contre 391 kg véhicule, cinq rapports avant et marche arrière électrique, carburateurs PGM distincts de PGM-FI ; tableau Accord exclu. RGV : seule section 1988, 249 cm³/V2 90°/45 PS/33,1 kW/37,3 Nm/128 kg sec/six rapports ; pas 247 cm³ de RG1983, Wolf nue ou VJ23 à 70°. TDR : 249 cm³/bicylindre parallèle deux-temps/45 PS/33,1 kW/35,3 Nm, masse 134 kg non qualifiée, rapports et première date de prototype inconnus.

Africa Twin donnée 1988 avec grille de phares de type export ; GL1500 donnée 1988 à marché précis non certifié ; RGV VJ21A et galerie de musée à millésime inconnu ; TDR d’exposition sans année et galerie donnée 1990. Six vues approximatives pour les configurations initiales 1988. Six originaux et 18 WebP inspectés ; Africa Twin 1500 px, galerie TDR 1103 px, quatre autres 1600 px maximum sans agrandissement. Crédits et licences individuels, GFDL seule et confusion GL1200/1500 exclues.

**429 véhicules**, 395 revues terminées, 409 existences vérifiées dans les fiches brutes ; 106 constructeurs, 107 marques, **1129 sources**, **69 lots**, **408 attestations**. Catalogue média : **341 fiches illustrées**, **88 sans photo**, 90 principales exactes et 251 approximatives ; **412 utilisations**, **409 fichiers sources**, **1233 chemins WebP**. Historique seul : 307 fiches illustrées, 122 sans photo, 378 utilisations, 376 fichiers et 1131 chemins.

Snapshot 425 et test 1987 figé ; anciennes fiches/sources/médias et 1113 chemins historiques/1215 chemins média conservés, **1 164 références ouvertes** dont GSX-R400 toujours différée. **500 tests JavaScript + cinq Python**, 75 modules sans double comptage du test ciblé. Build et restitution intégrale de **8 034 041 octets**, quatre parties précachées, maximum **2 322 284 octets** sous 6 Mio par ressource. Métadonnées v1.1.0 / 429 motos. Pas de nouvelle recette navigateur/mobile/Lighthouse ni score annoncé.

**1987 commité et poussé sur main dans [81a71bf](https://github.com/nouhailler/motopedior/commit/81a71bf) avant 1988**. Ajouts **1988, initialement locaux, inclus dans la livraison Git avant 1989**. Aucun déploiement annoncé. Prochain lot : **1989**.

### 3.34 Lot 1989 — 1er janvier 2027

**Honda CB-1, Suzuki Bandit 400, Yamaha XTZ750 Super Ténéré, BMW K1**, 6 photos locales, 2 continuités et 433 véhicules. [Sources, techniques, crédits et limites](docs/inventories/1989.md). Les assertions détaillées restent dans `data/verified-1989.json`.

Honda CB-1 — première version japonaise NC27 : Communiqué 6 mars, vente 10 mars 1989 au Japon : type NC27, moteur NC23E, 399 cm³ quatre cylindres quatre-temps DOHC quatre soupapes à liquide, 57 PS à 11500, six rapports, 168 kg À SEC distincts des 183 kg véhicule. Couple 4,0 kg-m à 9500 non converti, kW inconnus. Plan annuel japonais 10000, pas production mondiale totale. Pas chiffres Type II 1991, CB400 Super Four 1992, CBR400 de course ou Honda CB1 125. Premier prototype, présentation et bornes exactes de fabrication inconnus.

Suzuki Bandit 400 — première génération japonaise : Seule section 1989 : 398 cm³, quatre cylindres quatre-temps DOHC/liquide, carburateurs Slingshot, 59 PS/43,4 kW à 12000, 38,2 Nm à 10500, 168 kg À SEC et six rapports. Ne pas transférer VC et 172 kg de 400V 1991, 165/167 kg et 53 PS/39 kW de 1995, injection GSR400 ou chiffres Bandit 250/600/1200. Version japonaise de l’archive, pas généralisation aux homologations export. Premier prototype, jour de vente, présentation et bornes exactes inconnus.

Yamaha XTZ750 Super Ténéré — première génération export : Notice 1989 / Production Model, modèle export : 749 cm³, bicylindre parallèle quatre-temps DOHC cinq soupapes à liquide, vilebrequin 360°, 70 PS/51,5 kW à 7500, 66,7 Nm à 6750, masse 195 kg NON QUALIFIÉE par la notice anglaise. Ne pas certifier poids sec ou équipé sur ce seul texte. Pas XT600/XTZ660 monocylindres, YZE750 de rallye, YZE850 ou XT1200Z moderne. Rapports, premier prototype, première présentation et bornes de fabrication inconnus avant document précis.

BMW K1 — exemplaire BMW NA Classic de 1989 : Musée B : exemplaire 1989 numéro 6365053, quatre cylindres 987 cm³, culasse quatre soupapes et électronique moteur ; 100 hp à 8000 et 570 lb curb conservés ici sans conversion ni généralisation à toutes les homologations. MOTORRAD B complète architecture quatre-temps/liquide et présentation IFMA en 1988, distincte de l’exemplaire 1989 ; son tableau rétrospectif concerne une machine essayée en 1990 (100 PS à 7500, masse 259 kg plein), pas certification de cet exemplaire. Puissance, kW, couple, masse et rapports structurés inconnus avant brochure de marché précise. Pas données K100 deux soupapes/90 hp/LE-Jetronic/Monolever affichées dans une fiche club K1 incohérente. Bornes exactes et premier prototype inconnus ; dessin Racer 1984 ne devient pas date de prototype construit.

**433 véhicules**, 399 revues terminées, 413 existences vérifiées dans les fiches brutes ; 106 constructeurs, 107 marques, **1140 sources**, **70 lots**, **410 attestations**. Catalogue média : **345 fiches illustrées**, **88 sans photo**, 90 principales exactes et 255 approximatives ; **418 utilisations**, **415 fichiers sources**, **1251 chemins WebP**. Historique seul : 311 fiches illustrées, 122 sans photo, 384 utilisations, 382 fichiers et 1149 chemins.

**506 tests JavaScript + cinq Python**, 76 modules sans double comptage du test ciblé. Build et restitution intégrale de **8 103 132 octets**, 4 parties précachées, maximum **2 322 284 octets** sous 6 Mio par ressource. Métadonnées v1.1.0 / 433 motos. Pas de nouvelle recette navigateur/mobile/Lighthouse ni score annoncé. Snapshot 429, test 1988 figé, anciens modèles/sources/médias et pistes conservés.

**1988 commité et poussé sur main dans [8039a2d](https://github.com/nouhailler/motopedior/commit/8039a2d) avant 1989**. Ajouts **1989, initialement locaux, inclus dans la livraison Git avant 1990**. Aucun déploiement annoncé. Prochain lot : **1990**.

### 3.35 Lot 1990 — 2 janvier 2027

**Honda NSR250R, Suzuki VX800, Yamaha R1-Z, Kawasaki ZZR1100**, 6 photos locales, 2 continuités et 437 véhicules. [Sources, techniques, crédits et limites](docs/inventories/1990.md). Les assertions détaillées restent dans `data/verified-1990.json`.

Honda NSR250R — MC21 standard japonaise de 1990 : Communiqué japonais 19 janvier, vente 13 février 1990 : MC21 standard, moteur MC16E 249 cm³ V2 90° deux-temps à liquide, carburateurs TA22/gestion PGM-III, 45 PS à 9500, six rapports, kick, embrayage HUMIDE, 132 kg À SEC contre 151 kg véhicule. Couple 3,7 kg-m à 8500 non converti et kW inconnus. Ne pas lire PGM-III comme injection. Pas MC16/MC18 antérieures, SP 1990 à embrayage sec/roues magnésium, SE 1991, MC28 à monobras/carte PGM-IV ou moto NSR250 GP. Premier prototype et bornes exactes de fabrication inconnus.

Suzuki VX800 — première version documentée par Suzuki : Archive 1990 : cylindrée réelle 805 cm³, V2 quatre-temps SOHC à liquide malgré ailettes décoratives, 57 PS/41,9 kW à 6500, 68,6 Nm à 4500, 213 kg À SEC et cinq rapports, transmission finale par arbre. Valeurs du tableau de l’archive japonaise, pas chiffres universels de tous les marchés. Ne pas copier puissance export, moteur Intruder/VS ou refroidissement à air déduit de l’aspect. Premier prototype, jour de vente et bornes exactes inconnus.

Yamaha R1-Z — première génération deux-temps : Notice 1990 / Production Model : 249 cm³, bicylindre parallèle deux-temps à liquide, 45 PS/33,1 kW à 9500, 36,3 Nm à 8500, masse 133 kg NON QUALIFIÉE dans la notice anglaise. Ne pas la présenter comme poids sec/équipé sur ce seul texte. Cadre treillis et deux silencieux à droite ; moteur de base TZR adapté à la route. Pas YZF-R1 quatre-temps quatre cylindres, RZ250R ou TZR carénée. Rapports, premier prototype et bornes exactes inconnus ; longévité de plus de dix ans non transformée en bornes de production.

Kawasaki ZZR1100 — première génération C / Ninja ZX-11 : Kawasaki Heritage, section 1990 : 1052 cm³, quatre cylindres en ligne quatre-temps seize soupapes à liquide, admission Ram-Air, puissance indiquée 97 kW au lancement. Marché/homologation non détaillés : conserver cette portée, ne pas imposer une valeur universelle ni convertir arbitrairement en 145/147 ch. Puissance ch, couple, masse et rapports inconnus avant brochure précise. Ne pas copier ZZR1100D 1993, ZZR1200/1400, GPz1000RX ou GTR1000 à cardan. Premier prototype, présentation précise et bornes exactes inconnus.

**437 véhicules**, 403 revues terminées, 417 existences vérifiées dans les fiches brutes ; 106 constructeurs, 107 marques, **1150 sources**, **71 lots**, **412 attestations**. Catalogue média : **349 fiches illustrées**, **88 sans photo**, 90 principales exactes et 259 approximatives ; **424 utilisations**, **421 fichiers sources**, **1269 chemins WebP**. Historique seul : 315 fiches illustrées, 122 sans photo, 390 utilisations, 388 fichiers et 1167 chemins.

**512 tests JavaScript + cinq Python**, 77 modules sans double comptage du test ciblé. Build et restitution intégrale de **8 171 020 octets**, 4 parties précachées, maximum **2 322 284 octets** sous 6 Mio par ressource. Métadonnées v1.1.0 / 437 motos. Pas de nouvelle recette navigateur/mobile/Lighthouse ni score annoncé. Snapshot 433, test 1989 figé, anciens modèles/sources/médias et pistes conservés.

**1989 commité et poussé sur main dans [938ec5e](https://github.com/nouhailler/motopedior/commit/938ec5e) avant 1990**. Ajouts **1990, initialement locaux, inclus dans la livraison Git avant 1991**. Aucun déploiement annoncé. Prochain lot : **1991**.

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

- Précache de l’interface, index `catalog/index.json` et parties du catalogue, `motos.json`, crédits et assets déclarés. `inventory.json` intégral reste servi au réseau et est reconstitué par le service worker actif depuis les parties. `photo-inventory.json`, volumineux audit éditorial, est exclu du précache.
- Catalogue de production compacté sans perte : le contrôle compare le JSON complet et la réponse reconstruite à la source, puis vérifie index, parties et catalogue média au précache, ainsi que le budget de chaque ressource.
- Images locales : `CacheFirst`, cache de consultation borné à 90 variantes, 30 jours et purge sur dépassement de quota.
- Cache distinct des collections/récents : maximum 180 variantes. Vérification du stockage disponible ; les images sont téléchargées à la consultation/ajout, et les erreurs sont signalées.
- Conservation de vingt consultations récentes et nettoyage des photos devenues inutiles. Les données IndexedDB ne sont pas supprimées avec les caches d’images.
- Les images en galerie consomment plusieurs variantes ; les nombres 90 et 180 ne signifient pas autant de motos.
- Lazy loading, `decoding=async`, `srcset` et visuels de chargement/secours ; le rendu progressif n’est pas encore un chargement paginé du JSON par réseau.
- Aucune synchronisation multiappareil ou serveur documentaire partagé. Les exports sont le moyen de sauvegarde/transfert.

Le budget de précache **par ressource** reste de 6 Mio, distinct du poids total du précache ou des photos. Depuis 1964, `scripts/offline-catalog-build.mjs` partitionne le texte UTF-8 du catalogue en portions de 2 Mio, encodées en chaînes JSON, avec noms dépendant du contenu et index révisionné. `src/offline-catalog.js` reconstitue `/inventory.json` via le seul `matchPrecache` actif, sans mélange d’anciennes versions ni catalogue partiel ; une erreur renvoie 503. `HistoryProvider` et IndexedDB gardent leur format complet. L’installation Workbox doit réussir avant activation de l’ensemble nouveau. [Architecture et procédure](docs/OFFLINE-CATALOG.md).

État 1990 : **8 171 020 octets**, quatre parties, maximum **2 322 284 octets** par partie. Le build compare la restitution complète et la source ; six tests couvrent Unicode, pertes, parties manquantes/tronquées, index invalides et générations différentes. Ce découpage ne réduit pas la mémoire ni ne crée une pagination ; le poids total et les quotas restent à mesurer.

`npm run test:pwa` prépare une recette Chromium avec profil jetable, ancien catalogue de 332 fiches, note et favoris, coupure réseau et partie manquante. **Cette recette réelle n’a pas été exécutée** : le contrôle automatique d’autorisation a signalé une limite d’utilisation, sans conclure à un risque. Ne pas contourner cette étape ni revendiquer un succès navigateur. Son code a seulement été vérifié syntaxiquement.

## 7. 🛠️ Procédure de reprise pour 1991 et les lots suivants

### Avant de modifier les données

1. Vérifier branche, changements locaux et état distant. Conserver les travaux déjà présents. Ne pas lancer une régénération initiale sur un inventaire enrichi.
2. Lire le dernier rapport annuel, les tests correspondants et les sources pertinentes. Rechercher les modèles/familles et alias existants avant chaque proposition.
3. Pour le prochain lot, figer l’inventaire courant dans `data/migrations/catalogue-437-before-1991.json`, puis faire lire cet état au test 1990. Ne pas modifier les snapshots anciens pour faire passer un test.
4. Définir une sélection documentée, sans prétendre à l’exhaustivité. Sources de constructeur, archives, musées et littérature spécialisée ; Wikipédia en complément. Consigner aussi les décisions négatives/incertaines.
5. Séparer années de présentation, de prototype, de production, de vente et de millésime. Vérifier la version et les chiffres au champ.

### Préparation et médias

6. Créer les fichiers `verified`, `research`, préparation/import et tests de la nouvelle année, en reprenant le mécanisme existant et en adaptant réellement son périmètre.
7. Dédupliquer les constructeurs, marques et familles. Ajouter une attestation annuelle aux modèles existants seulement si une preuve explicite couvre l’année. Ne pas prolonger une période ouverte par défaut.
8. Découvrir les images Commons via API, archiver les candidats, vérifier visuellement chaque finaliste et ses droits, noter tous les écarts de version/millésime.
9. **Publier dans un répertoire isolé**, par exemple `/tmp/mp1991-media`, puis fusionner avec le catalogue existant. `commons_sync.publish` retire les assets qu’il ne référence plus : l’exécuter directement sur toute la bibliothèque pourrait supprimer des images d’anciens lots.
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

Reproduction du dernier lot : voir [1990](docs/inventories/1990.md). Pour les futurs lots, ajouter explicitement les commandes à `package.json`. `npm run migrate:history` correspond à la migration initiale ; ce n’est pas la commande pour ajouter une année. Les collectes éditoriales distantes ne s’exécutent jamais à l’ouverture de l’application.

## 8. 🧩 Ce qu’il reste à faire

### Priorité A — photos, identification et dossiers ouverts

- **Suivi 1990** : chercher les configurations initiales précisément datées et compléter les champs encore inconnus sur documents de marché. Conserver toutes les réserves de version, d’exemplaire et d’unités du [rapport 1990](docs/inventories/1990.md), ainsi que les anciennes pistes.

- **Suivi 1989** : chercher les configurations initiales précisément datées et compléter les champs encore inconnus sur documents de marché. Conserver toutes les réserves de version, d’exemplaire et d’unités du [rapport 1989](docs/inventories/1989.md), ainsi que les anciennes pistes.

- **Suivi 1988** : chercher une RD03 japonaise sans équipement export, une GL1500 avec marché précis, une VJ21 datée 1988 et une TDR initiale plutôt que 1990. Compléter rapports et qualification des 134 kg TDR sur document précis, ainsi que la première date de prototype sans la déduire du rallye. Lire une section ou édition accessible de la publication technique Yamaha avant de reprendre ses tableaux indexés. Ne pas généraliser chiffres SAE/import japonais ou nombres de ventes locaux à tous les marchés.

- **Suivi 1987** : chercher des photos des configurations initiales datées, une GSX-R250 mieux cadrée sans accessoire masquant et une galerie plus grande, une FZR Genesis 1987 au-delà de 1322 px et une KLR A précisément datée. Clarifier masse et boîte FZR sur brochure 1987 ; compléter performances/masse KLR par marché avant de copier les tableaux familiaux. Ne pas généraliser RC30 export/course ou plan annuel japonais à sa production mondiale.

- **Suivi 1986** : chercher les configurations initiales datées 1986 pour les quatre modèles, sans masquer les réserves 1987 ou les équipements adaptés. Compléter FZX750 sur brochure initiale de marché précis avant de valider puissance/masse/couple ; compléter GTR sur brochure initiale avant de fixer ces chiffres et les bornes exactes. Ne pas reprendre le modèle FZX exposé 1990 ni les évolutions GTR1994/1400.

- **Suivi 1985** : chercher une Rebel MC13 japonaise 1985, une K75C précisément datée 1985 en meilleure définition et un V-Max américain initial sans modification. Conserver les réserves MC32 1997/K75C1986 et les indications de marché. Compléter le V-Max sur brochure américaine et la puissance/masse K75C sur source de version précise ; pas de copie des tableaux 1990/2009 ou K75 générique. La GSX-R400 différée et toutes les anciennes pistes restent ouvertes.

- **GSX-R400 1984** : trouver une photo routière initiale avec auteur vérifiable. Captures CC BY de YouTube sans auteur explicite et motos de course 1986/1987 exclues ; spécifications officielles déjà relevées, fiche différée. Améliorer la Katana à phare escamotable (vue stock datée et galerie au-delà de 720 px), certifier le millésime de la RZV japonaise et compléter la GPz900R sur une brochure 1984 de marché. La chronologie Kawasaki a une révision éditoriale dédiée à 1984 : conserver la preuve W1 de 1965 antérieure.

- **Suivi 1984** : améliorer les photos dont le millésime diffère et compléter les champs laissés inconnus selon le [rapport 1984](docs/inventories/1984.md). NS250R aluminium distincte de NS250F/NSR ; Katana 750 à phare escamotable distincte de 1982/1100 ; RZV japonaise 64 PS séparée des RD500LC/RZ500 export ; GPz900R 1984 sans chiffres universels tirés de tables 1986/1990. GSX-R400 confirmée mais différée faute de photo initiale attribuable.

- **Suivi 1983** : améliorer les photos dont le millésime diffère et compléter les champs laissés inconnus selon le [rapport 1983](docs/inventories/1983.md). MVX V3 routière distincte de NS500 usine ; RG250 Gamma initiale et RZ250R YPVS distinguées des générations voisines ; K100 nue à quatre cylindres longitudinaux distincte des RS, K75 et versions seize soupapes. Dates, marchés et réserves photographiques conservés.

- **Suivi 1982** : améliorer les photos dont le millésime diffère et compléter les champs laissés inconnus selon le [rapport 1982](docs/inventories/1982.md). Sabre japonaise séparée de Magna/V65 ; masses sèches et équipées distinguées. XJ650 Turbo à carburateurs et marché export 1982 distincts des chiffres photo 1983. CX datée par exemplaire de musée, première fabrication inconnue et contradictions documentées. R80 ST distincte de G/S id8, notice BMW avec mention IA recoupée par un club indépendant.

- Obtenir une **XV750 Special japonaise 1981** à millésime certifié et une seconde CBX400F précisément datée ; conserver les réserves de photo XV750SE/accessoires et Honda galerie. Compléter **GPz1100 B1** sur brochure de marché pour cylindrée, puissance, couple, masse et boîte ; ne pas transférer valeurs B2/ZX1100A/1990s. Conserver Katana présentation1980/série1981 et chiffres de la seule section1981, Honda 173 kg sec/189 kg équipée et dates annonce/vente. Pas de prototype déduit.

- Recouper les **spécifications GSX1100E 1980** sur une brochure/marché précis : prose 105 PS, tableau 100 PS/73,6 kW/266 kg sec, secondaire 243 kg. Chercher une photo 1980 plutôt que 1981. Préserver Honda RS25 PS/kick/128 kg sec face à RS-Z26 PS/électrique, RZ présentation1979/vente1980 face à RZ3501981, et XT250 historique face à Serow. **Réutiliser BMW R80 G/S id8**, jamais recréer une fiche : sa preuve annuelle 1980 ne termine pas sa revue globale, photo 1981 à améliorer et anciennes valeurs encore à auditer.

- Obtenir des vues **CB900F européenne 1979, Pantah rouge 1979 et TZ350 client 1979** ; reprendre l’original TZ350 de galerie dépassant la limite d’import si utile. Conserver les réserves 1982/bleu 1980/1977–1978 et les unités par marché. Vérifier explicitement CB900F 1980 sur la plage de version Dumas et Pantah 1980 sur la chronologie MOTORRAD avant attestation ; pas de report automatique des périodes ouvertes.

- Trouver une **GS1000 routière initiale 1978** sans substituer S/G/R, et une **SR500 1978** certifiée. Améliorer les vues CBX 1024 px et Z1-R latérale 640 px tout en conservant leurs réserves/droits. Approfondir unités et chiffres CBX/Z1-R sur des documents de première version ; ne pas copier Pro-Link 1981, masse de notice 1979 ni turbo. Évolutions GS750E/GS550E attestées 1978 sans réécrire 1976/1977 ; une nouvelle preuve reste nécessaire pour GX750II au-delà de 1977.

- Obtenir des vues certifiées **Hawk II japonaise de mai 1977** et **GS550 initiale 1977**, sans substituer Hondamatic, Hawk III, Super Four ou GS550E. Approfondir chronologie Z650 (Tokyo 1975 mentionné sans recoupement, lancement presse 1976, gamme 1977), unités de puissance et variantes ; conserver la distinction Passol thermique/électrique et Passola. Évolution GX750II attestée en 1977 sans reporter ses 67 PS sur 1976.

- Améliorer les premières configurations **GS750, GX750/XS750 et R100RS 1976**. Conserver les réserves E/1977/export, la distinction GX750 60 PS/GX750II 67 PS et l’identification gauche/droite de la galerie. **R90S ne se prolonge pas en 1977 par défaut** ; R100RS garde sa période propre 1976–1984.

- Rechercher une photo réutilisable de **TT500 lancée en 1975**, confirmée au registre, sans substituer une XT500 de 1976 ou une TT600. Approfondir les spécifications GL1000 et 900 SS au champ ; ne pas confondre cylindre et rotor RE-5 ou prototype de moteur et premier prototype de moto.

- Trouver une **KZ400 initiale 1974 plus définie** que le tirage de 499 px, conserver le domaine public déclaré et la provenance personnelle. Améliorer la galerie CB400 Four ; ne pas substituer 398 cm³, Z400J ou 0W19 aux configurations retenues. **Auditer les attestations T120 de début 1970** : la notice musée ne fixe pas une borne précise et ne permet pas de la prolonger en 1974.

- Reprendre les **originaux haute définition des cinq photos 1973**, les trois finitions/millésimes initiaux et les photos routières **RD250/TX500**. Préserver les réserves Daytona Orange 1975 et vente japonaise CR250M 1972. Les deux BMW /5 ne se prolongent pas après 1973 par défaut.

- Rechercher une meilleure photo de **TX750 de série 1972** ; garder la réserve juin 1973/rénovation de l’illustration actuelle. Documenter la cylindrée précise CB350 Four et H2, les masses et variantes au champ avant enrichissement. Ne pas prolonger A7SS en 1973 sans preuve nouvelle.

- Rechercher une photo de **HX90 1971**, une CB500 Four initiale japonaise et une 750 GT de série 1971 certifiée ; préserver les réserves K2/1972. Conserver les sources japonaises qui clarifient la puissance/masse CB500 et le refroidissement liquide GT750.

- Rechercher une photo réutilisable de **DX250 1970**, confirmer les configurations BMW /5 photographiées pour 1970, et clarifier la puissance R60/5 (40 hp/29,5 kW dans Classic contre 42 hp dans le communiqué 2009). Préserver les réserves tant que les sources ne permettent pas de trancher.

- Rechercher une photo routière réutilisable de **T350 1969** : référence confirmée au registre mais non publiée, candidate de course rejetée. Conserver le tableau initial (141 kg à sec), distinct de GT350 1971.

- Traiter les **88 fiches sans photo validée** listées plus bas. Chercher d’abord Commons, puis musées, archives et contributeurs si leurs droits sont adaptés. Une photo seulement disponible sous restrictions ne clôt pas la tâche.
- Améliorer les **229 correspondances approximatives** du catalogue média : photo exacte du modèle, millésime/version documentés et meilleure qualité quand possible. Une image techniquement nette peut rester historiquement approximative.
- Reprendre les **1 164 références ouvertes** par lot, en évitant les doublons et les conclusions tirées de simples listes de constructeurs. Les **108 de 1923** restent ouvertes dans le registre actuel : la demande antérieure n’est pas considérée comme entièrement résolue.
- Revoir les 34 fiches non entièrement vérifiées, leurs assertions et contradictions, dont les références pionnières incertaines et les données modernes de départ. Une existence documentée ne valide pas toutes les dates et spécifications.
- Améliorer les vues 1964–1966 : obtenir des photos documentées de C50 OHC dans sa configuration japonaise initiale de 1966, de CS90 japonaise initiale, de YA-6/YDS-3 de première série et de Continental GT 250 non carénée de 1965. Reprendre les explorations C65/CT200 avec des fichiers réellement identifiés, sans substituer une Honda 65 ambiguë ou une CT110.
- Améliorer les vues 1967–1968 : AS1-D de finition exacte, A7SS certifiée 1967, CB250 initiale de 1968 et T500 de configuration initiale documentée. Conserver les réserves D/DX, les autres millésimes et la légende « Scrambler » de la T500 jusqu’à clarification. Une licence autorisée ne démontre pas l’identité exacte.
- Améliorer les vues du lot 1963 : CZ100 initiale plutôt que Mk2 de 800 pixels, C200 du premier millésime et T90 en configuration 1963. Les illustrations actuelles restent correctement identifiées et annotées.
- Obtenir une vue isolée réutilisable de la YDS-2 : la vue de groupe actuelle est documentée, mais partiellement masquée. Préserver la décision précédente lors de son remplacement.
- Résoudre la photo de R50S en attente au registre 1960 et obtenir une vue certifiée de l’Arrow standard initiale ; conserver les décisions précédentes dans l’historique.
- Compléter les caractéristiques, les informations de constructeur et les liens documentaires uniquement sur preuves adaptées. Maintenir une trace des recherches infructueuses et des refus de licence.

### Priorité B — couverture historique

- Prochain lot chronologique : **1991**, puis poursuite des décennies suivantes selon les demandes et les sources.
- Auditer les années peu couvertes et les pays sous-représentés ; une petite sélection annuelle n’est pas une liste mondiale complète.
- **1927** n’a pas de lot dédié dans le registre courant. Des périodes de modèles peuvent croiser l’année sans constituer un inventaire annuel.
- **1929** possède un importeur inachevé `scripts/add-1929.mjs` et un snapshot, mais pas de lot `verified/research-1929` ni de lot importé enregistré. Le [rapport 1930](docs/inventories/1930.md) le signalait déjà. Certaines familles couvrent 1929 ; ne pas les recréer au moment de compléter l’année.
- Les registres anciens contiennent aussi des variantes, prototypes, machines de compétition et véhicules apparentés ; maintenir leur classement et le comptage distinct des familles.

### Priorité C — expérience et recette mobile

- Étendre les huit salles de `HomeView.jsx` au-delà de 1958. La fusion v1.1.0 distingue les fiches sans date des modèles postérieurs aux salles ; ne pas réintroduire l’ancien regroupement après-guerre/sans date.
- Réexaminer la demande de découverte immersive par défaut face à l’accueil éditorial actuel ; ne pas annoncer qu’elle est déjà appliquée.
- Mesurer la part de l’écran occupée par la photo sur les principaux écrans mobiles ; vérifier recadrage, orientation et lisibilité des crédits. Garder la machine comme sujet principal.
- Recetter le zoom tactile/pinch-to-zoom, le plein écran visuel, le swipe, les gestes de galerie et la navigation clavier. La présence de CSS `touch-action: pinch-zoom` n’est pas une mesure de fonctionnement sur appareil.
- Vérifier les descriptions dépliables, focus de modale, sortie avec Échap, ordre Tab, contrastes des deux thèmes, réduction des animations, lecteurs d’écran et absence de débordement horizontal.
- Tester les recherches floues, alias et suggestions attendues, les filtres d’année exacte versus époque et les états sans résultat ; documenter les écarts entre galerie et inventaire avancé.

### Priorité D — PWA, performance et montée en charge

- Recetter **sur le build de production** : installation Android/iOS, icônes/splash, standalone, premier chargement, rechargement hors ligne, passage à une nouvelle version et conservation des edits/collections.
- Tester les favoris/récents avec photos et galeries en mode avion, échec réseau, quota et éviction ; les limites de cache ne garantissent pas la conservation illimitée de toutes les images.
- Effectuer Lighthouse et des mesures de démarrage/poids sur mobile ; le **90+ demandé reste un objectif non mesuré**, pas une certification acquise. Le contrôle de précache ne remplace pas cette recette.
- Maintenir le contrôle de poids de chaque partie sous 6 Mio et l’équivalence avec l’inventaire intégral. Surveiller le poids total du précache, les quotas et la mémoire ; préparer index léger et/ou API paginée pour plusieurs milliers de modèles, avec références et exports complets.
- Étudier une recherche moins coûteuse et une éventuelle virtualisation pour les gros volumes. Le JSON est actuellement chargé intégralement malgré le rendu progressif de la grille.
- Clarifier toute future synchronisation serveur et multiappareil avant de la concevoir ; elle n’existe pas aujourd’hui.
- Exécuter la recette reproductible `npm run test:pwa` lorsque le contrôle d’autorisation le permet, puis installation et mode avion réels ; ajouter une chaîne de validation continue si souhaité. Aucun script `lint` n’est actuellement configuré.

### Priorité E — exploitation et publication

- Tenir les trois documents de tête et les rapports annuels à jour à chaque lot ; ne pas réécrire les résultats historiques comme s’ils décrivaient l’état courant.
- Vérifier après chaque push la branche distante et l’absence de modifications locales oubliées. Ne pas commiter `node_modules`, `dist`, caches, téléchargements bruts ni journaux temporaires.
- Un push sur GitHub **ne prouve pas un déploiement**. L’ancienne URL de démonstration et les ports locaux 518x de la conversation ne désignent pas nécessairement la version courante. Confirmer hébergeur, domaine, build et HTTPS avant d’annoncer une publication.
- Conserver attribution des médias et licence des adaptations indépendamment de la licence du code. Ne pas inventer une licence globale du projet en l’absence de décision du propriétaire.

## 9. 🔗 Repères Git et validation actuelle

Dépôt : [nouhailler/motopedior](https://github.com/nouhailler/motopedior). Branche de travail de cette livraison : `main`. Les récupérations distantes sont faites avant la synchronisation ; ne pas employer de push forcé ni écraser des fichiers locaux.

Validation effectuée le 2 janvier 2027 : **512 tests JavaScript + cinq Python**, 77 modules sans double comptage du test ciblé. Build et restitution intégrale de **8 171 020 octets**, 4 parties précachées, maximum **2 322 284 octets** sous 6 Mio par ressource. Métadonnées v1.1.0 / 437 motos. Pas de nouvelle recette navigateur/mobile/Lighthouse ni score annoncé. Photos et WebP inspectés ; anciens véhicules/sources/médias et pistes préservés ; limites et pistes antérieures conservées.

Les confirmations d’un commit et d’un push sont à lire dans l’historique Git. Le 24 décembre, le travail 1959–1972 a été commité (`4476de9`) puis fusionné avec le commit GitHub `31149df` (interface v1.1.0). Les conflits documentaires, service worker et configuration ont été résolus en conservant les deux apports. Build, métadonnées 367 motos, précache, quatre tests d’interface et six tests hors ligne revérifiés après fusion. Le lot 1973 a ensuite été commité et poussé le 24 décembre (`0aaf5b4`) ; la branche était propre et synchronisée avant de commencer 1974. Le lot 1974 a été commité et poussé dans `603cf8c`. À l’ouverture de la demande suivante, fetch/comparaison/push ont confirmé un dépôt propre et synchronisé (aucun commit vide). Le lot 1975, avec données, photos, scripts, tests et documentation, a été commité et poussé sur `main` dans **83dbdaf** avant les ajouts 1976. Le lot 1976 a été commité et poussé sur `main` dans **d41676b** avant de commencer 1977. Le lot 1977 a été commité et poussé sur `main` dans **809e74d** avant de commencer 1978. Le lot 1978 a été commité et poussé sur `main` dans **52845fc** avant de commencer 1979. Le lot 1979 a été commité et poussé sur `main` dans **7d72368** avant de commencer 1980. Le lot 1980 a été commité et poussé sur main dans **1b60ac8** avant de commencer 1981. Les ajouts **1981 sont inclus dans la livraison Git avant 1982**. Le lot 1981 a été commité et poussé sur main dans **76add63** avant 1982. Ajouts 1982, initialement locaux, inclus dans la livraison Git avant 1983. Le lot 1982 a été commité et poussé sur main dans **25fdd0d** avant 1983. Ajouts **1983, initialement locaux, inclus dans la livraison Git avant 1984**. Le lot 1983 a été commité et poussé sur main dans **6fa9c3c** avant 1984. Ajouts **1984, initialement locaux, inclus dans la livraison Git avant 1985**. Le lot 1984 a été commité et poussé sur main dans **ce31182** avant 1985. Les ajouts **1985 sont inclus dans la livraison Git avant 1986**. Le lot 1985 a été commité et poussé sur main dans **720c7d8** avant 1986. Les ajouts **1986 sont inclus dans la livraison Git avant 1987**. Le lot 1986 a été commité et poussé sur main dans **998f5eb** avant 1987. Les ajouts **1987 sont inclus dans la livraison Git avant 1988**. Le lot 1987 a été commité et poussé sur main dans **81a71bf** avant 1988. Les ajouts **1988 sont inclus dans la livraison Git avant 1989**. Le lot 1988 a été commité et poussé dans **8039a2d** avant 1989. Les ajouts **1989 sont inclus dans la livraison Git avant 1990**. Le lot 1989 a été commité et poussé dans **938ec5e** avant 1990. Les ajouts **1990 sont inclus dans la livraison Git avant 1991**. Vérifier l’état distant avant une nouvelle livraison. [CHANGELOG.md](CHANGELOG.md) décrit le contenu livré et [README.md](README.md) fournit l’entrée rapide du projet.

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
| 1959 | 16 | 0 | [1959](docs/inventories/1959.md) |
| 1960 | 18 | 1 | [1960](docs/inventories/1960.md) |
| 1961 | 16 | 0 | [1961](docs/inventories/1961.md) |
| 1962 | 14 | 0 | [1962](docs/inventories/1962.md) |
| 1963 | 14 | 0 | [1963](docs/inventories/1963.md) |
| 1964 | 14 | 0 | [1964](docs/inventories/1964.md) |
| 1965 | 14 | 0 | [1965](docs/inventories/1965.md) |
| 1966 | 13 | 0 | [1966](docs/inventories/1966.md) |
| 1967 | 9 | 0 | [1967](docs/inventories/1967.md) |
| 1968 | 9 | 0 | [1968](docs/inventories/1968.md) |
| 1969 | 10 | 1 | [1969](docs/inventories/1969.md) |
| 1970 | 7 | 1 | [1970](docs/inventories/1970.md) |
| 1971 | 8 | 1 | [1971](docs/inventories/1971.md) |
| 1972 | 7 | 0 | [1972](docs/inventories/1972.md) |
| 1973 | 8 | 2 | [1973](docs/inventories/1973.md) |
| 1974 | 6 | 0 | [1974](docs/inventories/1974.md) |
| 1975 | 5 | 1 | [1975](docs/inventories/1975.md) |
| 1976 | 5 | 0 | [1976](docs/inventories/1976.md) |
| 1977 | 6 | 0 | [1977](docs/inventories/1977.md) |
| 1978 | 8 | 0 | [1978](docs/inventories/1978.md) |
| 1979 | 7 | 0 | [1979](docs/inventories/1979.md) |
| 1980 | 10 | 0 | [1980](docs/inventories/1980.md) |
| 1981 | 7 | 0 | [1981](docs/inventories/1981.md) |
| 1982 | 7 | 0 | [1982](docs/inventories/1982.md) |
| 1983 | 7 | 0 | [1983](docs/inventories/1983.md) |
| 1984 | 8 | 1 | [1984](docs/inventories/1984.md) |
| 1985 | 5 | 0 | [1985](docs/inventories/1985.md) |
| 1986 | 6 | 0 | [1986](docs/inventories/1986.md) |
| 1987 | 6 | 0 | [1987](docs/inventories/1987.md) |
| 1988 | 6 | 0 | [1988](docs/inventories/1988.md) |
| 1989 | 6 | 0 | [1989](docs/inventories/1989.md) |
| 1990 | 6 | 0 | [1990](docs/inventories/1990.md) |

## Annexe B — 📷 Les 88 fiches du catalogue média sans photo validée

Liste calculée depuis `public/motos.json` après 1990, à traiter avec les critères de correspondance et de droits de la section 4. Elle inclut des références incertaines : clarifier l’identité avant de rechercher une image de remplacement. Les anciens chiffres « 43 fiches restantes » de la conversation ne décrivent plus le catalogue agrandi.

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

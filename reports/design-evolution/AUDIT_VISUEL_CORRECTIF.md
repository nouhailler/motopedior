# Audit visuel correctif — MotoPedia (*The Motorcycle Heritage Archive*)

## 1. Constat sur la version issue de la première évolution

La première passe (*Heritage & Engineering*) a assaini l’architecture React (`src/components/*`), sécurisé les données et posé une palette sombre cohérente, **mais n’a pas transformé en profondeur la composition spatiale, la hiérarchie photographique ni le langage visuel**.

L’inspection visuelle des captures réelles (`reports/design-evolution/screenshots/before/`) met en évidence six problèmes majeurs :

| Écran (capture avant) | Problèmes structurels & visuels observés |
| :--- | :--- |
| **01 · Accueil Desktop (`01-accueil-desktop.png`) & Mobile (`07-accueil-mobile.png`)** | • **Sur desktop (`1440×900`)**, l’empilement de `.home-intro` et des 4 boîtes `.home-metrics` consomme ~370 px avant la section héro : **les boutons d’action du héro (`Ouvrir le dossier`, `Parcourir le catalogue`) sont coupés au bas de l’écran**.<br>• **Sur mobile (`375×812`)**, **aucune photographie de moto n’apparaît au-dessus de la ligne de flottaison** : tout le premier écran est occupé par du texte, un champ de recherche et une grille 2×2 de compteurs.<br>• L’omniprésence du vert citron (`#d6f558`) sur le logo, les CTA et les chiffres donne un aspect d’outil SaaS plutôt que d’archive muséale. |
| **02 · Catalogue (`02-catalogue-desktop.png`)** | • Les 3 premières cartes visibles par défaut (`Ducati 916`, `Honda CB750 Four`, `BMW R nineT`) portent toutes la mention *Construction inconnue* et *D À vérifier*, reléguant les fiches historiques vérifiées hors champ initial.<br>• Grille rigide 3 colonnes de rectangles identiques ; pilule encadrée (`Sportive`) + cœur circulaire + boîte *Variante* sur l’image + 4 lignes denses + badge `D À vérifier` en bas de carte : effet catalogue standard et répétitif. |
| **03 · Fiche moto (`03-fiche-moto-desktop.png`)** | • Colonne gauche trop rigide : les archives sur fond clair (ex. *BMW R 42*) flottent au milieu d’un grand vide noir.<br>• Colonne droite dominée par un bouton vert citron massif (`Ajouter aux favoris`) et des encadrés de données techniques compressés en 3 colonnes étroites. |
| **04 · Chronologie (`04-chronologie-desktop.png`)** | • Double rangée de boutons rectangulaires (`.era-pills`) en haut.<br>• Chaque année n’ayant qu’une ou deux constructions (ex. *1881*, *1884*) affiche une petite carte solitaire avec une miniature minuscule (`84×64 px`) perdue sur un tiers de la largeur disponible. |
| **05 · Constructeurs (`05-constructeurs-desktop.png`)** | • **Double en-tête redondant** : `Encyclopédie des machines [99]` immédiatement suivi de `Constructeurs & marques [99]`.<br>• Grille purement textuelle sans aucune mise en scène photographique ni hiérarchie éditoriale ; le bouton `Voir les modèles (21) ↗` passe sur deux lignes. |
| **06 · Inventaire (`06-inventaire-desktop.png`)** | • Empilement vertical des 17 accordéons `ResearchBatch` en tête d’onglet : le véritable outil de recherche, les filtres et le tableau documentaire sont repoussés sous la ligne de flottaison.<br>• Plusieurs couleurs restent codées en dur dans `src/history/history.css`, empêchant un basculement propre vers un thème clair ivoire. |

---

## 2. Audit des actifs photographiques disponibles

L’analyse croisée de `public/inventory.json` et `public/motos.json` confirme la faisabilité immédiate d’une refonte très photographique **sans introduire aucune image non validée** :

- **213 fiches au total**, dont **132 médias approuvés** (`license.status === 'allowed'` et `match` dans `['exact', 'approximate']`).
- **26 correspondances `exact`** (dont **23 photographies** et **3 illustrations/archives**), incluant **9 fiches historiquement vérifiées (`review.status === 'verified'`) avec média exact** (ex. `1926-bmw-r42`, `1921-guzzi-normale`, `1909-harley-5d`, `1910-pierce-four`, `1914-enfield-tt`, `1913-motosacoche-25hp`, `1901-nsu-neckarsulmer`, `1921-neracar-sheffield`, `1921-zundapp-z22`) et **96 fiches vérifiées avec photo `approximate`**.
- Toutes ces images disposent de variantes WebP locales (`480w`, `800w`, `1600w`) dans `public/images/`, utilisables directement en haute définition pour la couverture de l’accueil, les planches vedettes de la galerie, les vignettes de périodes et les dossiers constructeurs.

---

## 3. Vérification de la configuration de déploiement

- **Workspace importé** : le conteneur AI Studio contient une copie statique de travail sans dossier `.git` (les branches Git distantes ne sont donc pas interrogées depuis le sandbox).
- **Déploiement statique (`/.openai/hosting.json`)** : pointe vers `"directory": "dist"` (projet `appgprj_6aeb98579c6c81919db2342ccf1f0662`).
- **Build & PWA (`vite.config.js`)** : `npm run build` génère `dist/`, compacte `inventory.json`, compile le service worker Workbox (`src/sw.js`) et vérifie le précache hors ligne (`scripts/check-offline-catalog.mjs`). Le serveur de développement tourne sur `0.0.0.0:3000` avec `allowedHosts: true`.

---

## 4. Nouvelle direction artistique — *MotoPedia — The Motorcycle Heritage Archive*

### Double thème natif (Noir Musée & Ivoire d’Archive)
Basé exclusivement sur des variables sémantiques CSS (`--mp-*`) sans hack `!important` et avec `@custom-variant dark` dans Tailwind v4 :
1. **Noir Musée (défaut)** : Noir profond (`#080909`), Graphite (`#111314`), Gris acier (`#1b1f21`), Ivoire chaud (`#f2ede2`), Bronze patiné (`#c5965b`), Vert patiné historique (`#6ca080`) en accent secondaire discret.
2. **Ivoire d’Archive (bascule accessible depuis l’interface)** : Papier archival chaud (`#f5f0e5`), Pierre calcaire (`#ebe3d3`), Blanc galeriste (`#fbf8f1`), Encre noire (`#161513`), Bronze foncé (`#8b5e28`), Vert forêt patrimonial (`#27543e`).

### Typographie & discipline visuelle
- Suppression du vert citron saturé (`#d6f558`) sur les boutons, titres et badges.
- Suppression des pilules encadrées sur les métadonnées statiques (`·` typographiques uniquement) et des bordures épaisses superflues.
- Contraste maximal entre les grands titres serif d’exposition, les récits éditoriaux (mesure `65ch`), les tableaux techniques en chasse fixe tabulaire et les crédits photographiques discrets mais intégraux.

---

## 5. Propositions de composition avant implémentation (6 écrans)

### 1. Accueil — *Couverture de revue & Exposition permanente*
```
+------------------------------------------------------------------------+
| [Header 3 zones : MotoPedia | Découvrir · Encyclopédie · Collections · |
|  Inventaire | Bascule Noir/Ivoire · Recherche · Mon garage (0)]        |
+------------------------------------------------------------------------+
|  COUVERTURE ÉDITORIALE (Asymétrique ~76vh, visible d'un seul regard)   |
|  +------------------------------------------+ +----------------------+ |
|  |                                          | | ARCHIVE 1867—AUJOURD | |
|  |   GRANDE PHOTOGRAPHIE PLEINE HAUTEUR     | | The Motorcycle       | |
|  |   (Planche vérifiée 1600w + crédit)      | | Heritage Archive     | |
|  |   [Légende planche + n° 01/08]           | | Accroche & recherche | |
|  |                                          | | [Ouvrir le dossier]  | |
|  +------------------------------------------+ +----------------------+ |
|  BANDEAU D'INDEX MUSÉAL : 213 machines · 179 vérifiées · 99 marques... |
|  EXPOSITION PERMANENTE : 1 grande planche vedette (2 col) + 4 planches |
|  SIX SALLES CHRONOLOGIQUES : Aperçus visuels + comptes réels par ère   |
|  INDEX CONSTRUCTEURS & CONSULTATIONS RÉCENTES + MANIFESTE              |
+------------------------------------------------------------------------+
```

### 2. Catalogue — *Galerie photographique éditoriale*
- **Barre supérieure compacte** : Titre + sélecteur de vue (`Galerie`, `Découverte`, `Chronologie`, `Constructeurs`) + onglets de catégories sans pilules + tiroir dépliable `Filtres & tri` (n’encombrant pas le premier écran).
- **Tri par défaut intelligent** : Mise en avant des fiches vérifiées et illustrées en priorité (*Sélection éditoriale vérifiée*), tout en conservant *Ordre du catalogue*, *Chronologique* et *Alphabétique* à un clic.
- **Grille rythmée** : La 1re pièce (et toutes les 7 fiches) adopte une proportion panoramique élargie (`span 2` sur desktop, ratio `16:10`) pour briser la monotonie des 3 colonnes ; cadre photo sans bordure de pilule, typographie serif épurée en dessous.

### 3. Fiche moto — *Monographie & Notice de musée*
- **Scène photographique muséale** : Passe-partout adapté (noir ou ivoire selon le thème, et fond clair encadré proprement pour les archives sur papier clair), bouton plein écran, planche contact des vues additionnelles et crédit complet toujours visible.
- **Monographie structurée en chapitres `01`–`10`** : Identité monumentale en tête, registre technique en tableau à filets fins, ligne temporelle visuelle pour les 6 dates typées + attestations, sources, confiance `A`–`D` et contradictions conservées.

### 4. Chronologie — *Galeries d’époque & Rail de décennies*
- **Suppression du double titre redondant** lorsque la vue Chronologie ou Constructeurs est active dans l’Encyclopédie.
- **Bandeau visuel des périodes historiques** avec aperçu photographique représentatif et **rail collant de navigation par décennie** (`1880` → `1930`).
- **Planches annuelles équilibrées** : Grande année typographique à gauche (`1881`, `1921`…) + grille de cartes photographiques généreuses à droite (évitant l’îlot isolé sur 1/3 de largeur), distinguant clairement première construction et attestations annuelles.

### 5. Constructeurs — *Index du patrimoine industriel*
- **Monographie vedette** du constructeur sélectionné avec photo représentative de son modèle phare, faits documentés (`Création / dissolution : Non documentée` si `null`), sources et galerie complète des modèles associés.
- **Cartes constructeurs enrichies** : Vignette photographique de la machine emblématique du constructeur (si approuvée) ou monogramme typographique sobre, sans chevauchement de pilules.

### 6. Inventaire — *Banc d’archives unifié*
- Regroupement des 17 accordéons `ResearchBatch` dans **un seul tiroir synthétique** (`Registres de recherche · 17 lots`) afin de rendre immédiatement accessibles la barre de recherche, les filtres historiques et le tableau des preuves dès l’ouverture de l’onglet `Inventaire`.
- Alignement intégral de `src/history/history.css` sur les variables des thèmes Noir Musée et Ivoire d’Archive.

# Comparatif visuel Avant / Après — *MotoPedia — The Motorcycle Heritage Archive*

Ce document compare les captures réelles réalisées avant (`reports/design-evolution/screenshots/before/`) et après (`reports/design-evolution/screenshots/after/`) la refonte graphique et structurelle, en environnement Chromium sans tête (`1440×900` desktop et `375×812` mobile, thèmes **Noir Musée** et **Ivoire d’Archive**).

---

## 1. Synthèse transversale

| Axe | Avant (*Heritage & Engineering* v1) | Après (*The Motorcycle Heritage Archive*) |
| :--- | :--- | :--- |
| **Palette** | Fond anthracite uniforme + omniprésence du vert citron (`#d6f558`) sur le logo, les chiffres, les liens et les CTA. | Double thème natif via tokens `--mp-*` : **Noir Musée** (`#080909`, bronze patiné `#c5965b`, vert historique `#75a385`) et **Ivoire d’Archive** (`#f5f0e5`, encre `#161513`, bronze foncé `#8a5b24`, vert forêt `#27543e`), basculable à tout moment dans l’en-tête. |
| **Premier écran (Desktop)** | ~370 px de texte et de boîtes métriques avant le héro ; boutons d’action coupés au bas de l’écran. | **Couverture éditoriale asymétrique (`~76vh`)** visible d’un seul regard : planche pleine hauteur à gauche + frontispice, recherche intégrée et actions à droite + bandeau d’index muséal en bas d’écran. |
| **Premier écran (Mobile)** | Aucune photographie visible au-dessus de la ligne de flottaison (`375×812`). | Photographie de couverture immédiatement visible en haut de l’écran mobile avec titre serif, accroche et navigation inférieure épurée. |
| **Métadonnées & cartes** | Pilules encadrées répétées (`Sportive`, badges de statut) sur des grilles uniformes à 3 colonnes. | Zéro pilule sur les métadonnées statiques (`·` typographiques en chasse fixe), hiérarchie verticale claire (`Marque · Pays · Catégorie` → Titre → Date) et cartes panoramiques (`span 2`) tous les 7 véhicules. |

---

## 2. Comparatif écran par écran

### Écran 1 — Accueil (`01-accueil-desktop.png`, `01b-accueil-exposition-desktop.png`, `07-accueil-mobile.png`, `08-accueil-ivoire-desktop.png`)
- **Avant** : En-tête introductif verbeux + 4 boîtes compteurs encadrées repoussant le héro vers le bas ; sur mobile, aucune moto visible à l’ouverture.
- **Après** :
  - Couverture façon magazine spécialisé (`.cover-spread`) mettant en scène les pièces vérifiées à photographie exacte (`BMW R 42`, navigation `01 / 08`) avec titre *The Motorcycle Heritage Archive.*, accroche, actions et barre de recherche (`Modèle, constructeur, année…`).
  - Bandeau de chiffres muséaux sans encadrés lourds (`213 machines cataloguées (179 vérifiées) · 99 constructeurs · 526 sources · 132 photographies Wikimedia autorisées`).
  - Exposition permanente asymétrique (`01b-accueil-exposition-desktop.png`) : 1 grande planche vedette (`Moto Guzzi Normale`) face à 4 planches compagnes (`Harley-Davidson Model 5-D`, `Pierce Four`, `BMW R 5`, `Royal Enfield TT`).
  - Six salles chronologiques illustrées par de véritables photographies représentatives par période, index des constructeurs, consultations récentes et manifeste documentaire.

### Écran 2 — Catalogue (`02-catalogue-desktop.png`, `09-catalogue-ivoire-desktop.png`, `10-catalogue-mobile.png`)
- **Avant** : Tri brut affichant dès la première ligne trois fiches modernes non datées (*Construction inconnue*, *D À vérifier*) dans trois rectangles identiques avec pilules de catégorie.
- **Après** :
  - Tri par défaut éditorial (`curated` : fiches historiquement vérifiées et illustrées en priorité, tout en conservant *Chronologique*, *Alphabétique* et *Ordre brut du catalogue*).
  - Rythme visuel brisant la monotonie de la grille : première carte (et chaque multiple de 7) en **format panoramique `span 2` (`16/9`)**, ex. *NSU Neckarsulmer Motorrad — moteur Zédel (1901)* face à *Harley-Davidson Model 5-D — V-Twin (1909)*.
  - En-tête unifié avec sélecteur de vue (`Galerie`, `Découverte`, `Chronologie`, `Constructeurs`), onglets à soulignement fin et tiroir de filtres replié par défaut.

### Écran 3 — Fiche moto (`03-fiche-moto-desktop.png`, `11-fiche-mobile.png`, `12-fiche-ivoire-desktop.png`)
- **Avant** : Bouton favori vert citron massif et encadrés techniques compressés ; images d’archives sur papier clair flottant sur un grand fond noir.
- **Après** :
  - **Scène photographique muséale** avec passe-partout adapté (`--mp-passepartout`), bouton plein écran, planche contact des vues additionnelles et crédits complets toujours accessibles.
  - **Monographie en 10 chapitres numérotés (`01` à `10`)** : registre technique en tableau à filets fins (`.spec-ledger`), **rail chronologique vertical** (`.chrono-rail`) distinguant conception, brevet, prototype, présentation, fabrication et commercialisation, liens documentaires, niveau de confiance `A`–`D` et contradictions conservées.

### Écran 4 — Chronologie (`04-chronologie-desktop.png`)
- **Avant** : Double barre de pilules en haut et petites miniatures (`84×64 px`) isolées pour les années à 1–2 entrées (*1881*, *1884*).
- **Après** :
  - Barre de périodes à soulignement + **rail collant de saut par décennie** (`1880` → `1930`).
  - Mise en page architecturale à **2 colonnes** : grande année en chiffre serif collante à gauche + grille de planches photographiques à droite, distinguant clairement premières constructions et attestations annuelles.

### Écran 5 — Constructeurs (`05-constructeurs-desktop.png`)
- **Avant** : Double en-tête redondant (`Encyclopédie des machines [99]` + `Constructeurs & marques [99]`) et cartes purement textuelles.
- **Après** :
  - En-tête unique unifié dans `CatalogueView`.
  - Chaque carte constructeur affiche la **photographie représentative approuvée** de sa machine phare (ou un monogramme typographique sobre s’il n’existe pas de média approuvé), et la sélection ouvre une **monographie constructeur vedette** (`.maker-dossier-hero`) avec faits sourcés et modèles rattachés.

### Écran 6 — Inventaire (`06-inventaire-desktop.png`)
- **Avant** : 17 barres dépliables `ResearchBatch` empilées verticalement au-dessus de la barre de recherche et du tableau documentaire ; couleurs codées en dur dans `src/history/history.css`.
- **Après** :
  - Regroupement des 17 lots dans **un seul tiroir synthétique** (`Registres de recherche · 17 lots historiques`) : la recherche, les filtres historiques et le tableau des 213 dossiers sont immédiatement visibles dès l’ouverture.
  - Alignement complet de `src/history/history.css` sur les variables `--mp-*` des thèmes **Noir Musée** et **Ivoire d’Archive**.

---

## 3. Captures de référence conservées

- `reports/design-evolution/screenshots/before/` : `01` à `07` (état initial).
- `reports/design-evolution/screenshots/after/` :
  - Thème **Noir Musée** (`1440×900`) : `01-accueil-desktop.png`, `01b-accueil-exposition-desktop.png`, `02-catalogue-desktop.png`, `03-fiche-moto-desktop.png`, `04-chronologie-desktop.png`, `05-constructeurs-desktop.png`, `06-inventaire-desktop.png`.
  - Thème **Ivoire d’Archive** (`1440×900`) : `08-accueil-ivoire-desktop.png`, `09-catalogue-ivoire-desktop.png`, `12-fiche-ivoire-desktop.png`.
  - **Mobile (`375×812`)** : `07-accueil-mobile.png`, `10-catalogue-mobile.png`, `11-fiche-mobile.png`.

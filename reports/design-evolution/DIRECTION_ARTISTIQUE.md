# Direction Artistique — MotoPedia : Heritage & Engineering

## 1. Positionnement

**MotoPedia — Heritage & Engineering** réunit la rigueur documentaire d’un musée technique, la clarté éditoriale d’un magazine spécialisé et la précision d’un catalogue de collectionneur.

Principes directeurs :
- **La machine et la preuve au premier plan** : les photographies validées et les faits sourcés guident la hiérarchie visuelle.
- **Sobriété curatoriale** : pas d’effets décoratifs gratuits, pas de badges factices ni de compteurs inventés.
- **Lisibilité durable** : typographie hiérarchisée, contrastes maîtrisés sur fond sombre, données tabulaires alignées.
- **Fonctionnement hors ligne intégral** : aucune police ou ressource externe obligatoire (utilisation des polices système haute lisibilité déjà embarquées avec piles typographiques éditoriales/techniques natives, sans requête réseau).

---

## 2. Palette chromatique (Tokens CSS)

Conservation de l’identité sombre existante, affinée avec des surfaces structurées et une touche bronze/cuivre éditoriale :

| Rôle | Token CSS | Valeur | Usage |
|---|---|---|---|
| Fond principal (Anthracite profond) | `--mp-bg` | `#0e100e` | Arrière-plan général |
| Surface élevée 1 (Graphite) | `--mp-surface` | `#161915` | Cartes, panneaux, barre de navigation |
| Surface élevée 2 | `--mp-surface-2` | `#1e221c` | Champs, contrôles segmentés, survols |
| Surface média neutre | `--mp-media-bg` | `#131511` | Cadre des photographies en vue détail |
| Bordure subtile | `--mp-border` | `#2b3026` | Séparateurs fins, contours de cartes |
| Bordure active | `--mp-border-strong` | `#434b3a` | États actifs, focus conteneurs |
| Texte principal (Ivoire) | `--mp-text` | `#f3f1eb` | Titres, texte principal, valeurs clés |
| Texte secondaire (Gris chaud) | `--mp-text-muted` | `#b3b6aa` | Sous-titres, descriptions, légendes |
| Texte tertiaire | `--mp-text-dim` | `#8c9184` | Métadonnées discrètes, crédits |
| Accent principal (Vert citron / patiné) | `--mp-accent` | `#d6f558` | Actions primaires, état actif, repères clés |
| Texte sur accent | `--mp-accent-ink` | `#161c0b` | Contraste élevé sur bouton accent |
| Accent éditorial (Cuivre / Bronze) | `--mp-copper` | `#c89b62` | Repères historiques, prototypes, contradictions, touches éditoriales |
| Fond alerte/contradiction doux | `--mp-copper-bg` | `rgba(200, 155, 98, 0.12)` | Contradictions et mentions de vigilance |

Règle 60-30-10 : 60 % anthracite profond, 30 % graphite et gris chauds, 10 % vert citron / cuivre réservés aux repères éditoriaux et actions clés.

---

## 3. Typographie et échelle

Sans dépendre de polices distantes (préservation hors ligne stricte), trois registres distincts sont établis :
- **Titres éditoriaux (`--font-display`)** : `'Iowan Old Style', 'Palatino Linotype', 'Book Antiqua', Georgia, serif` pour les grands titres d’exposition et titres de dossiers (caractère muséal intemporel, zéro requête réseau), associé à une graisse maîtrisée et `text-wrap: balance`.
- **Interface & corps de texte (`--font-sans`)** : `system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif` pour une lecture fluide des descriptions, filtres et boutons (taille courante 14px–16px, interlignage 1.65).
- **Données techniques & chronologie (`--font-mono`)** : `ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace` avec `font-variant-numeric: tabular-nums` pour les millésimes, cylindrées, numéros de référence et niveaux de confiance.

Correction des tailles minimales : aucune étiquette informative utile ne descend sous `11px` (crédits lisibles à `11px`, métadonnées à `12px`, corps à `14px–15px`).

---

## 4. Photographies et cadrage

- **Aucune image non validée** : passage exclusif par `Photo` et `PhotoCredit` (`src/photos.jsx`) avec repli `/image-unavailable.svg`.
- **Respect des proportions** :
  - Dans les cartes de galerie : `aspect-ratio: 4 / 3` avec `object-fit: cover` pour les photographies contemporaines et `object-fit: contain` sur fond neutre pour les documents/prototypes historiques afin de préserver toute la silhouette de la machine.
  - Dans la modale dossier documentaire : vue principale en `object-fit: contain` sur fond sombre muséal, avec bouton plein écran (`Maximize2`) et vignettes de galerie cliquables.
- **Crédits toujours associés** : auteur, licence (lien), source Wikimedia Commons/musée (lien) clairement visibles sous l’image ou dans le pied de cadre avec contraste garanti.

---

## 5. Architecture des surfaces et espacements

- Rayons sobres et cohérents : `--mp-radius-sm: 4px`, `--mp-radius-md: 8px`, `--mp-radius-lg: 12px`.
- Séparation par respiration et filets hairline `1px solid var(--mp-border)` plutôt que par empilement de boîtes imbriquées.
- Distinction visuelle claire entre :
  - **Modèle de série** (`production`)
  - **Série limitée** (`limited_production`)
  - **Prototype / Expérimental** (`prototype` / `experimental`) — accent cuivre discret
  - **Variante / Compétition / Réédition** (`relationships`) — mention textuelle claire
  - **Non confirmé** (`unconfirmed`) — mention explicite sans fausse validation.

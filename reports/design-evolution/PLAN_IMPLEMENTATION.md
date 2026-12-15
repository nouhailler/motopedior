# Plan d’implémentation — MotoPedia Design Evolution

## Principes de mise en œuvre

- Évolution incrémentale de l’application existante (zéro réécriture, zéro suppression de fonctionnalité, zéro donnée inventée).
- Conservation intégrale de `HistoryProvider`, `domain.js`, `storage.js`, `operations.js`, `serialization.js`, `photos.jsx`, `sw.js` et de la compatibilité PWA hors ligne.
- Validation continue après chaque phase (`npm run test:history`, `compile_applet`).

---

## Phase A — Audit et préparation (Terminée)
- Audit complet de l’architecture, des données réelles (`213` véhicules, `99` constructeurs, `526` sources, `17` lots, `101` attestations), des styles et de la PWA.
- Rédaction de `AUDIT_INITIAL.md`, `DIRECTION_ARTISTIQUE.md`, `PLAN_IMPLEMENTATION.md`.

## Phase B — Système de design, navigation et accueil éditorial
1. **Tokens & CSS (`src/style.css`)** :
   - Centraliser les variables CSS (`--mp-*`) et la hiérarchie typographique (serif éditorial, sans interface, mono tabulaire).
   - Augmenter la lisibilité des métadonnées et garantir les cibles tactiles ($\ge 44\text{px}$ sur mobile), les états `:focus-visible`, et `prefers-reduced-motion`.
   - Harmoniser `src/history/history.css` sur les mêmes tokens sans casser l’espace de travail documentaire.
2. **Composants UI partagés (`src/components/ui.jsx`)** :
   - `SectionHeader`, `StatusTag` (sans sur-usage de pilules), `EmptyState`, `NoticeToast`, `ModalShell`.
3. **Navigation (`src/components/Header.jsx`)** :
   - Conserver les 4 destinations exactes (`Découvrir`, `Encyclopédie`, `Collections`, `Inventaire`) + bouton `Mon garage` avec compteur réel de favoris.
   - Raccourci recherche accessible depuis n’importe quel écran (redirige vers `Encyclopédie` et focalise le champ de recherche).
   - Navigation mobile fixe respectant la hauteur compacte et le safe-area.
4. **Accueil éditorial (`src/components/HomeView.jsx`)** :
   - Remplacer la sélection codée en dur (`data[2]` non vérifié) par un choix éditorial vérifié avec photo exacte validée issue du catalogue réel (ex. une machine vérifiée emblématique avec possibilité de changer/explorer, tout en gardant le `data` intact).
   - Zone principale : photographie immersive via `Photo` + `PhotoCredit`, titre MotoPedia, accroche éditoriale, barre de recherche immédiate, accès rapide aux sections et statistiques **réellement calculées** depuis `inventory` (`vehicles.length`, `verified`, `manufacturers.length`, période couverte `1867–...`).
   - Sections de découverte basées uniquement sur les données réelles :
     - **Machines emblématiques** (sélection de fiches vérifiées `review.status === 'verified'` avec photo validée couvrant différentes époques).
     - **Grandes périodes de l’histoire** (calculées dynamiquement depuis `constructionBounds` et `research_batches` : Pionniers 1867–1900, Naissance de l’industrie 1901–1910, Première maturité 1911–1920, Âge d’or 1921–1930, Années 1931–1936, Machines contemporaines/à vérifier).
     - **Récemment consultées** (si `recent.length > 0`, issues d’IndexedDB).
     - **Grands constructeurs du catalogue** (classés selon le nombre réel de fiches associées).

## Phase C — Refonte de la galerie et des dossiers documentaires
1. **Galerie (`src/components/CatalogueView.jsx` & `src/components/BikeCard.jsx`)** :
   - Conserver vue grille (`IntersectionObserver`), mode découverte (carrousel tactile + clavier), recherche Fuse.js, filtres marque / pays / époque / catégorie, plus tri et filtre optionnel par statut historique / période historique précise (`1867–1900`, `1901–1910`, `1911–1920`, `1921–1930`, `1931–1936`, `Avant 1980`, `1980–1999`, `Depuis 2000`).
   - Corriger le tri `Pionnière` pour placer les dates `null` en fin de liste (aligné sur `chronological()`).
   - Améliorer `BikeCard` : cadrage photo adapté (`.historical-image` / `object-fit: cover`), distinction claire `Prototype`, `Expérimental`, `Série limitée`, `Variante`, badge de fiabilité `Reliability`, crédit photo discret et lisible.
   - Remplacer `prompt()` dans `Collections` par un formulaire inline accessible de création de collection.
2. **Dossier documentaire (`src/components/VehicleModal.jsx` & `src/history/Detail.jsx`)** :
   - Structurer la fiche moto autour des 10 rubriques :
     1. Identité du modèle (constructeur, marque, pays, statut, catégorie)
     2. Photographie principale, galerie additionnelle, mode plein écran, crédits/licences complets
     3. Présentation historique
     4. Chronologie (6 dates typées indépendantes + présentation + exemplaire documenté + attestations annuelles)
     5. Caractéristiques techniques + détails mécaniques complémentaires
     6. Particularités, production et évolutions (relations)
     7. Sources et références documentaires
     8. Niveau de confiance (`A`–`D` détaillé : global, dates, technique, production)
     9. Contradictions et incertitudes conservées
     10. Actions de collection, partage (`#moto=<id>`), navigation fiche précédente/suivante et accès direct à la gestion des sources dans l’Inventaire.
   - Supprimer `location.reload()` sur les liens apparentés : basculer directement vers le modèle lié dans la modale.
   - Supprimer les mentions « Catalogue démo » / « Données de démonstration » erronées et préciser la mention encyclopédique réelle.

## Phase D — Chronologie et Espace Constructeurs
1. **Exploration chronologique (`src/components/ChronologyView.jsx`)** :
   - Accessible depuis l’accueil (cartes des périodes), l’Encyclopédie ou l’Inventaire sans créer de niveau de navigation complexe ni de seconde base de données.
   - Exploitant exclusivement `inventory.vehicles`, `constructionBounds`, `research_batches` et `construction_attestations` : navigation par grande période, décennie et année documentée, avec repères sourcés, nombre exact de modèles et accès direct aux fiches.
2. **Espace Constructeurs enrichi (`src/components/ManufacturersDirectory.jsx` & intégration dans `Workspace.jsx` / `HomeView`)** :
   - Recherche par nom/alias, filtre par pays, affichage du nombre réel de fiches et marques associées.
   - Panneau/dossier constructeur détaillé (sans inventer de date de fondation ni d’histoire : les champs nullables restent explicitement « Non documentée », avec borne chronologique observée des modèles documentés, historique conservé, marques, sources et liste cliquable des modèles du catalogue).
   - Conservation complète de l’édition constructeur (`ManufacturerEditor`) dans l’onglet Inventaire > Constructeurs.

## Phase E — Qualité, accessibilité, PWA et finalisation
- Vérification responsive (320px, 375px, 768px, 1280px, 1440px+), absence de débordement horizontal, clavier (Escape, flèches, focus), contrastes, `prefers-reduced-motion`.
- Exécution complète de `npm run test:history` et `compile_applet` (`vite build && check-offline-catalog.mjs`).
- Rédaction de `TESTS_NON_REGRESSION.md`, `BILAN_FINAL.md`, mise à jour de `README.md` / `CHANGELOG.md`.

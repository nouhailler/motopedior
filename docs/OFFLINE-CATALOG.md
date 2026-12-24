# 📡 Catalogue documentaire hors ligne

Depuis le lot 1964, le catalogue dépasse le budget de **6 Mio par fichier**, partagé entre Workbox et le contrôle du build. Le budget reste inchangé ; les données complètes restent dans `public/inventory.json` et dans le `dist/inventory.json` compacté.

## Construction et lecture

`scripts/offline-catalog-build.mjs`, appelé par le plugin Vite, produit un index `dist/catalog/index.json` et des parties nommées avec leur empreinte de contenu. Chaque partie contient une chaîne JSON représentant une portion du texte UTF-8 d’origine, sans couper les caractères multioctets. La portion avant encodage est limitée à 2 Mio ; le poids JSON final est également contrôlé sous 6 Mio.

Workbox précache l’index et toutes les parties, ainsi que l’interface et `motos.json`. Le fichier intégral `inventory.json` est exclu de cette liste, mais reste servi normalement avant prise de contrôle du service worker et pour les accès réseau directs. Aucune dépendance à un script de collecte distant ou à Wikimedia au démarrage.

`src/offline-catalog.js` assemble les réponses du précache **de la version active**, via `matchPrecache`, pour répondre à `/inventory.json`. Il vérifie format, chemins, tailles, unicité, type des parties et validité du JSON final. Les autres caches ou le réseau ne servent pas à compléter un ensemble incomplet ; une erreur produit 503. `HistoryProvider` reçoit toujours un inventaire intégral et ne transmet pas une réponse en erreur au stockage.

L’installation Workbox doit réussir pour toutes les ressources avant activation du nouveau worker. Les noms de parties dépendent de leur contenu et l’index est révisionné ; des morceaux modifiés d’une ancienne livraison ne sont pas utilisés pour compléter la nouvelle. Les données IndexedDB, collections et caches d’images ne changent pas de nom ni de schéma.

Ce découpage résout le plafond par ressource ; il ne rend pas le catalogue paginé dans l’interface et ne réduit pas automatiquement sa mémoire ou le poids total du précache. Le lecteur reconstruit encore tout le JSON. Pour plusieurs milliers de modèles, prévoir ensuite index documentaire, filtres/recherche et pagination adaptés, sans compromettre le démarrage hors ligne et les exports complets.

## Vérifications

- `tests/offline-catalog.test.js` : Unicode et champs inconnus, ensemble supérieur à 6 Mio, partitions déterministes bornées, fichiers manquants/tronqués, index invalides, générations incompatibles et erreurs de cache. Aucune réponse partielle n’est renvoyée.
- `scripts/check-offline-catalog.mjs` : comparaison du JSON réseau et du JSON reconstruit avec la source canonique, présence réelle de l’index/parties/catalogue média au précache, poids de chaque ressource. Exécuté par `npm run build`.
- Tests annuels et stockage : conservation des anciennes fiches, notes, collections, mises à jour idempotentes et exports.

L’API de résolution des révisions utilisée est documentée dans [Workbox, `matchPrecache`](https://developer.chrome.com/docs/workbox/modules/workbox-precaching).

## Recette réelle à exécuter

```sh
npm run test:pwa
```

Ce test facultatif requiert Chromium (`MOTOPEDIA_CHROME` permet de choisir son exécutable). Il utilise un profil jetable et un serveur local, simule un ancien inventaire de 332 fiches avec note et favoris, coupe le réseau, vérifie l’inventaire complet, les photos récentes mises en cache, le rechargement et une partie manquante. Il ne touche pas au profil du navigateur utilisateur. La capture éventuelle reste dans `/tmp/motopedia-1964-offline.png`.

**Le test réel Chromium n’a pas été exécuté dans cette livraison.** Le contrôle automatique d’autorisation n’a pas pu autoriser son lancement, car sa limite d’utilisation était atteinte ; il n’a pas conclu que l’action était dangereuse. Ne pas annoncer cette recette comme réussie à partir des seuls tests simulés ou de la compilation. Installation sur appareil, mode avion réel, mise à jour entre deux déploiements et Lighthouse restent à mesurer.

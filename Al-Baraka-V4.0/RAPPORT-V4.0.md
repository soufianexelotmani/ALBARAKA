# Immobilier Al Baraka — rapport de publication V4.0

## Site publié

- **Adresse officielle** : https://immobilier-albaraka-nador.netlify.app/
- **Sous-domaine** : `immobilier-albaraka-nador.netlify.app`
- **Hébergement** : Netlify, compte `elotmani-soufiane`, offre **Free** (0 MAD).
- **Publication** : 24 décembre 2026, mise à jour avec les URL propres (déploiement `6b2c8879d0cd14365812dc0f`, publié à 02:50 UTC). Le déploiement initial était `6b2c823ccd4da31057380ed8`.
- **Accès** : site public sans connexion. La restriction d’accès héritée du compte a été désactivée pour ce projet ; les autres projets du compte ne sont pas concernés.
- **Sortie publiée** : uniquement `public/`, régénéré avec `URL=https://immobilier-albaraka-nador.netlify.app`. Les sources, scripts, tests et le dossier `.netlify` ne sont pas publiés.

## URL propres sans index.html

Les adresses contenant `index.html` redirigent désormais en 301 vers le dossier propre, sans perdre les paramètres : `/index.html` → `/`, `/fr/index.html` → `/fr/`, `/en/index.html` → `/en/`, `/ar/index.html` → `/ar/`. Les règles sont dans `_redirects` avec le marqueur `!` pour s’appliquer même si le fichier existe.

Les liens internes d’accueil pointent vers `./`, le changement de langue et les manifestes PWA utilisent les dossiers `/fr/`, `/en/`, `/ar/`, et le service worker laisse Netlify rediriger les navigations `index.html` tout en conservant les pages en cache sous leur forme hors ligne.

Vérifié sur la production : `/en/index.html` → `/en/`, `/en/index.html?guests=2` → `/en/?guests=2`, `/index.html` → `/`, avec ou sans service worker actif. Le retour à l’accueil, le changement de langue et la redirection racine restent propres. Les tests locaux `test-pwa.cjs`, `test-partage.cjs`, `audit.cjs` et `verifier.mjs` passent après le correctif.

## Vérifications effectuées après mise en ligne

- **Disponibilité** : 124 fichiers dans `public/` ; 122 fichiers servis en HTTP 200. `_headers` et `_redirects` sont des fichiers de configuration consommés par Netlify et renvoient 404 s’ils sont demandés comme pages, comportement normal.
- **HTTPS** : `http://` redirige en 301 vers `https://` ; HSTS actif ; en-têtes de sécurité servis par Netlify (`X-Frame-Options: DENY`, Content-Security-Policy, Referrer-Policy, etc.).
- **Indexation** : `robots.txt` et `sitemap.xml` servis ; les 33 URL du sitemap répondent en 200 avec le bon canonique et les liens de langue.
- **Parcours réel sur production** :
  - accueil français : 7 logements affichés ;
  - recherche : arrivée sur le catalogue filtré avec les 7 logements ;
  - fiche 1 : formulaire, récapitulatif modifiable et brouillon WhatsApp préparé vers `212708048726` ;
  - le test intercepte la requête `wa.me` avant sa sortie du navigateur : **aucun message WhatsApp réel n’a été envoyé** ;
  - partage : image sociale servie et décodée en 1200 px de large ;
  - PWA : service worker actif, `installabilityErrors: []` dans Chrome.
- **Tests locaux** : les scripts `audit.cjs`, `test-partage.cjs`, `test-pwa.cjs` et `verifier.mjs` restent au vert sur la V4.0 (297 configurations, 39 analyses axe, 21 brouillons, 3 langues).
- **QR code** : `qr-acces-mobile.png` (1024 px) pointe vers l’accueil publié et a été relu avec succès par un décodeur QR.

## Points à connaître

- **Badge Netlify** : sur l’offre Free, Netlify injecte un script et un cadre `srcdoc` pour son badge. La politique CSP stricte du site (`script-src 'self'`, `style-src 'self'`) bloque les styles et scripts inline de ce badge. Il en résulte deux messages CSP dans la console du navigateur, sans effet sur les fonctionnalités du site. Le badge n’est pas visible. Assouplir la CSP pour l’afficher réduirait la protection du site ; ce choix n’a pas été modifié sans accord.
- **Nom du sous-domaine** : le domaine a été vérifié et rétabli sur `immobilier-albaraka-nador.netlify.app` après un renommage automatique côté Netlify pendant les contrôles. Toute nouvelle modification de réglages Netlify devra être suivie d’une vérification de l’URL et du sitemap.
- **Non testé physiquement** : installation sur Android et iPhone réels, sélecteurs de dates et clavier virtuels, réception WhatsApp réelle, aperçus WhatsApp réels. Ces contrôles restent à faire avec le propriétaire sur son téléphone.
- **Informations commerciales et légales** : le propriétaire doit confirmer les textes légaux, la durée de conservation des échanges et les coordonnées avant diffusion large.

## Archives livrées

- `Al-Baraka-V4.0-Netlify.zip` : contenu de `public/` à redéployer si besoin (124 fichiers).
- `Al-Baraka-V4.0.zip` : sources, tests, guides et rapport, sans `public/` ni `.netlify`.

## Avertissement

La publication n’engage ni garantie de référencement, ni promesse de performance en conditions réelles, ni disponibilité au-delà des quotas gratuits de Netlify. Aucun paiement n’a été effectué.

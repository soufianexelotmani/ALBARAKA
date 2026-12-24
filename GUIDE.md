# Immobilier Al Baraka — V4.0

Adresse publiée : `https://immobilier-albaraka-nador.netlify.app/` (Netlify Free, 0 MAD). Le détail de la mise en ligne et des contrôles est dans `RAPPORT-V4.0.md`. Le QR code `qr-acces-mobile.png` ouvre l’accueil sur téléphone. Les adresses contenant `index.html` redirigent automatiquement vers `/fr/`, `/en/`, `/ar/` ou `/` ; privilégier ces dossiers propres dans les liens partagés. Pour une livraison manuelle, définir `URL` avec l’origine HTTPS effectivement attribuée avant de lancer `node build.mjs`. Déployer exclusivement `public/`. Ne jamais inclure les identifiants ou le dossier `.netlify` dans une sauvegarde distribuée.

## Contrôles de stabilisation

Lire `RAPPORT-V4.0.md` puis `RAPPORT-V3.6.md`. Depuis ce dossier, exécuter `node build.mjs` puis `node verifier.mjs`. Le serveur local se lance avec `node apercu.cjs`. Pour répéter les contrôles navigateur : Chrome, `playwright-core` et `axe-core` sont nécessaires uniquement aux tests. Lancer `node audit.cjs`, `node test-partage.cjs`, `node test-pwa.cjs`. Le test de partage et celui des demandes interceptent les liens WhatsApp. Le test PWA utilise un serveur temporaire distinct.

## Installation et mode hors connexion

Ouvrir http://127.0.0.1:8095/fr/ en pleine page sur PC. Le simulateur ne propose pas d’installation. Le site publié est en HTTPS sur `https://immobilier-albaraka-nador.netlify.app/` : sur téléphone, choisir « Installer Al Baraka » en pied de page. Sur iPhone, utiliser Safari → Partager → Sur l’écran d’accueil. Sur Android, utiliser le menu de Chrome si le navigateur ne propose pas directement l’installation.

Chaque langue possède son manifeste. L’application démarre dans la langue utilisée à l’installation. Le navigateur enregistre les pages localisées et ressources publiques consultées après activation, selon l’espace disponible. Les photos jamais chargées, les cartes de partage, les anciens liens à la racine et les services externes nécessitent Internet. Le cache applicatif exclut les paramètres d’URL et les données saisies. Une page non enregistrée propose de revenir à l’accueil ou d’appeler le bureau.

Après chaque modification, lancer `node build.mjs` pour régénérer les manifestes et la version du cache. La nouvelle version s’active après fermeture des anciens onglets ; revisiter les pages souhaitées en ligne pour les conserver. Les icônes PNG sont incluses. `node icones.cjs` permet de les recréer et `node test-pwa.cjs` vérifie le mode hors connexion avec un serveur temporaire. Ces deux commandes facultatives utilisent Chrome et `playwright-core`.

## Langue et partage

À la racine, priorité au paramètre `lang`, au choix manuel enregistré dans `albaraka.language`, puis à la première langue compatible du navigateur. Repli français. Les chemins `/fr/`, `/en/` et `/ar/` gardent leur langue.

Sur les fiches, « Partager » ouvre un aperçu. En local, WhatsApp affiche le texte du brouillon. Sur le site publié, le visiteur choisit le destinataire. Pour une demande au propriétaire, utiliser le formulaire de séjour. Le partage natif dépend du navigateur. Vérifier les cartes sur WhatsApp après publication.

Le badge Netlify injecté sur l’offre Free est bloqué par la CSP stricte du site (deux messages dans la console, sans impact sur les fonctionnalités). Ne pas assouplir la CSP sans décision explicite du propriétaire.

Les 24 JPEG de partage sont livrés. Après changement des photos ou caractéristiques, vérifier les textes dans `visuels.cjs`, puis lancer `node visuels.cjs` avant `node build.mjs`. Avec le serveur local actif, `node test-partage.cjs` teste les liens sans contacter WhatsApp. Ces deux outils facultatifs utilisent Chrome et `playwright-core`. La compilation standard ne nécessite aucune installation npm.

## Façade et localisation

Sur l’accueil, toucher une fenêtre pour ouvrir l’aperçu. Toucher la poignée ou la faire glisser vers le bas pour le fermer. La façade garde la même disposition en arabe. Sur la page agence, chaque fenêtre mène directement à sa fiche.

La rubrique « Comment venir au bureau ? » figure sur l’accueil, l’agence et les sept fiches. Elle ouvre le repère Google Maps du propriétaire. Choisir « Itinéraire » dans Maps. Le site ne demande pas la géolocalisation. Le partage utilise le menu du téléphone ou la copie du lien seul. Le bouton WhatsApp prépare une demande de renseignements au bureau.

## Mesures mobiles

Chrome, 390 × 844, cache vide, 4 Mbit/s en réception, 100 ms de latence simulée. Un passage par page en français, jusqu’à 500 ms sans trafic, avant rotation automatique. Octets des corps de réponses, document inclus :

| Page | V3.5 | V3.5.1 |
|---|---:|---:|
| Accueil | 331 119 | 279 337 |
| Appartement 2 | 356 697 | 225 626 |
| Appartement 3 | 256 969 | 239 957 |
| Catalogue | 235 759 | 236 694 |

Ces chiffres historiques concernent la V3.5.1. Le script `node mesure.cjs` compare la V3.6 sur 8094 et la V4.0 sur 8095. Ces valeurs locales dépendent du navigateur et du serveur. Aucun score Lighthouse ou résultat terrain ne s’en déduit.

Les trois aperçus `-mobile.avif` sont fournis. Après remplacement d’un JPEG, les régénérer avec `node photos-mobile.cjs` et le module `sharp` avant `node build.mjs`. Le zoom utilise les originaux. La génération du site et sa consultation ne nécessitent ni Sharp ni Playwright.

La recherche mène au catalogue filtré. La façade reste accessible par « Découvrir la résidence ». Sur une fiche, vérifier les dates, le groupe et le nom, puis choisir « Vérifier ma demande ». Le récapitulatif permet de modifier la demande ou de préparer le brouillon WhatsApp au 212708048726. Seul le propriétaire confirme les dates et le prix. Le lien Instagram du pied de page et le profil associé à l’agence sont définis dans `build.mjs`.

## Simuler un téléphone sur PC

Depuis le dossier extrait, lancer `node apercu.cjs`, puis ouvrir `http://127.0.0.1:8095/simulateur.html`. Sur Windows, `Simuler-mobile.cmd` ouvre le simulateur avec Node.js installé. Le serveur écoute uniquement sur le PC. Le simulateur reste exclu de la publication.

Dans le cadre, le dernier bouton affiche le message localement. En pleine page, il ouvre WhatsApp. Les autres services externes, dont Instagram, peuvent s’ouvrir depuis le cadre. Les gestes tactiles, le clavier virtuel et la réception WhatsApp nécessitent encore un test sur appareil réel.

## Version mobile

La hauteur de la photo d’accueil s’adapte aux écrans courts. Les dates restent côte à côte ; le compteur et le bouton de recherche ont chacun leur ligne. Les fiches comportent un accès à toutes les photos et un raccourci de demande fixe en portrait. Celui-ci disparaît quand le formulaire est visible, pendant la saisie et en paysage sur les écrans bas. Les commandes de l’immeuble et de l’aperçu ont été agrandies. Tester les formats de 320 à 430 px en français, anglais et arabe avant toute publication.

## Changements V3.4

- `confidentialite.mjs` génère une page dans chaque langue. Le formulaire explique le transfert à WhatsApp avant l’ouverture du brouillon. La page permet d’effacer les favoris du navigateur. Avant publication, confirmer avec le propriétaire la durée réelle de conservation des échanges et les informations légales à afficher.
- Les fiches comportent une description localisée avec le quartier, l’étage et la capacité. Avec `URL`, la génération ajoute des fils d’Ariane structurés, les photos disponibles dans le JSON-LD et une liste des logements sur le catalogue.
- Les cartes ne téléchargent les images secondaires qu’à la demande. Dans les galeries, la première photo est prioritaire. La feuille de style de la façade est chargée uniquement sur l’accueil et la page agence.
- Sur mobile, le raccourci fixe disparaît quand le formulaire est visible. Le lien de début de page permet de rejoindre le contenu au clavier. Dans le calendrier, Tab entre dans la grille, les flèches changent de jour ou de semaine et Entrée sélectionne une date.
- `compat.js` conserve les anciens liens. `_headers` configure les en-têtes Netlify et le cache. `verifier.mjs` simule une compilation de production et une prévisualisation dans un dossier temporaire, sans connexion réseau. Le dossier de publication exclut les documents de travail. Un fichier inattendu déjà présent dans `public/` interrompt la génération : vérifier son origine et repartir d’une copie propre.

## Changements V3.3

- **Favoris** : cliquer sur le cœur depuis une carte ou une fiche, puis ouvrir « Favoris » dans le catalogue. Seuls les numéros locaux sont enregistrés, dans `localStorage` sous `albaraka.favourites.v1`. Ils restent dans le navigateur pour la même origine (protocole, hôte et port). En cas de stockage bloqué, la sélection est temporaire. En mode fichier, le partage des favoris entre pages varie selon le navigateur : utiliser HTTP de préférence.
- **Filtres** : les équipements cochés sont tous requis. Les filtres de capacité, étage et favoris s’appliquent en même temps. « Réinitialiser les filtres » conserve les dates, le groupe et les logements à comparer.
- **Comparaison** : cocher deux ou trois cartes, ouvrir le tableau puis sélectionner le numéro du logement pour sa fiche. La sélection persiste pendant les changements de filtres, y compris pour les logements masqués ; retirer un numéro par la croix. Un tiret désigne une information non renseignée. Les liens conservent `compare`, `features` et `saved` ; le bouton de partage de fiche retire les paramètres.
- **Galerie** : sur les fiches 1 à 4, zoom de 100 à 400 % par boutons, touches +/−, double-clic et pincement. Déplacer l’image agrandie en la faisant glisser. La touche 0 ou le pourcentage réinitialise le zoom. À 100 %, le balayage change de photo. Les flèches restent utilisables à tout niveau.
- Les données et les 25 photos restent celles de la V3.2. Les filtres et le tableau proviennent du JSON à la génération. Les tests supplémentaires sont dans `controle.py`. Vérifier les gestes sur des téléphones physiques avant publication.

## Changements V3.2
Le fichier `agence.mjs` centralise les textes français, anglais et arabes de la page « Notre agence », les quatre avantages de l’accueil, les sept questions fréquentes et le lien vers le profil Airbnb. L’ordre des traductions est français, anglais, arabe. Relancer `node build.mjs` après toute modification. `CHANGEMENTS-V3.1.md` conserve l’historique des corrections du séjour.

Le bouton Bureau de l’accueil mène à `agence.html`. Sur cette page, le bureau ouvre Google Maps et chaque fenêtre ouvre la fiche du logement. L’illustration conserve la position physique du bureau à droite de M. Les liens internes conservent les dates, le groupe et l’étage, y compris lors du passage par la FAQ. Les avis sont consultables sur le profil de l’hôte, qui couvre plusieurs destinations. Aucune note ni citation n’est reproduite. Aucun horaire, frais ou délai d’annulation n’est supposé.

Le site a été vérifié localement en trois langues. Les tests sur téléphones physiques, la réception des messages et le référencement après publication restent à vérifier. Ne publier que la sortie `public/` après accord.

## Visiter sur ordinateur
Décompresser l’intégralité du ZIP. Ouvrir index.html dans un navigateur récent. Les images, polices et icônes sont locales. WhatsApp et Google Maps nécessitent une connexion. Le partage de lien public est prévu après publication. Le mode fichier affiche le titre de la fiche à copier.

## Fonctionnement
Les dates sont facultatives pour explorer. Pour envoyer une demande, sélectionner les deux dates, le nombre de voyageurs et le nom. Le téléphone est facultatif. Le bouton ouvre un brouillon WhatsApp contenant les informations fournies. Seul le visiteur envoie le message et seul le propriétaire confirme. Aucun paiement, synchronisation, compte client ou enregistrement de réservation. Les filtres décrivent la capacité et l’étage. L’agenda réel est hors périmètre.

Sur la façade, sélectionner une fenêtre pour prévisualiser le logement, puis suivre le lien de sa fiche. Sur ordinateur, un survol ou focus actualise aussi l’aperçu. M se trouve à gauche du bureau. Les logements 5, 6 et M proposent une demande de photos. Ne pas utiliser les photos du 4 pour M. Les données de capacité et les règles des logements restent celles de la V2.

## Sources
- data.json contient les logements et les descriptions d’origine. Ne pas y placer de renseignements privés. Garder prix et reservations à null et fermetures vide dans cette version.
- build.mjs contient le modèle trilingue, les coordonnées, les métadonnées et les libellés de pièces (captions, dans l’ordre des photos). Mettre à jour ces libellés après tout changement de galerie. Les photos sont placées dans le dossier de leur numéro. Le diaporama reprend la troisième photo du 4 et les couvertures de 1, 2 et 3.
- amenities.js contient le dictionnaire des équipements. app.js gère les interactions, les messages et les contrôles. style.css et building.css gèrent le rendu. Les licences des polices et des icônes Lucide sont dans fonts.
- Les pages HTML sont générées. Après modification, exécuter les commandes suivantes depuis la racine avec Node.js 24 ou plus récent. Aucune installation npm requise.

    node --check app.js
    node --check build.mjs
    node build.mjs
    node verifier.mjs
    node apercu.cjs

Ouvrir http://127.0.0.1:8095/ pour les tests. Les sous-dossiers fr, en et ar contiennent chacun onze pages. Les onze fichiers HTML à la racine maintiennent la compatibilité avec les anciens liens, y compris ?lang=en et ?lang=ar. En HTTP, l’URL courante conserve les dates, le nombre de voyageurs et le filtre d’étage. Le nom et le téléphone restent hors de la navigation interne.

## Préparation de la mise en ligne
Utiliser un dossier de compilation propre sans ancien public/. Le paramètre d’environnement URL doit être l’origine HTTPS officielle du site, sans sous-chemin. Netlify le fournit normalement au moment de la génération. Avec URL, node build.mjs ajoute les URL canoniques, hreflang, métadonnées de partage, sitemap et robots.txt dans la sortie. Vérifier les quotas gratuits et ne publier que public/ après autorisation. Ne pas déposer l’archive entière sur le Web. Pas de Netlify Forms.

## Vérifications
Le script controle.py est facultatif. Il nécessite Python, Playwright et Chromium installés séparément pour les tests uniquement. Depuis la racine, lancer python controle.py. Il démarre un serveur local temporaire, bloque les destinations externes et intercepte les brouillons avec un nom de test. Ne pas exécuter contre le site public.
Tester également sur téléphone réel, vérifier le domaine, les redirections et le partage social. La réception WhatsApp nécessite un test convenu avec le propriétaire. Aucune promesse de référencement, de performance ou de gratuité au-delà des quotas d’hébergement.

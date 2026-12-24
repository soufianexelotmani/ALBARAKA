# Immobilier Al Baraka — bilan V3.6

La version reste locale. La V3.5.4, les sept logements, leur numérotation et les 25 fichiers photo originaux sont conservés.

## Correctifs

- La navigation de la façade porte un nom distinct du menu principal. Les titres du catalogue suivent directement le titre de la page.
- La date minimale d’arrivée est réévaluée à l’heure du Maroc au retour sur la page, à la validation et avant le départ vers WhatsApp. Le test simule une arrivée devenue passée pendant la consultation du récapitulatif.
- Les contrôles de compilation vérifient les titres, les liens de contact, les ressources externes, les protections prévues et l’exclusion des outils de développement.

## Résultats locaux

- Chrome : 33 pages × 9 formats, de 320 à 1366 px, sans débordement horizontal détecté. Vérification visuelle complémentaire de l’accueil français, du catalogue arabe et du récapitulatif français à 360 px.
- axe-core : aucune violation automatique sur 33 pages et 6 états de fenêtres de dialogue à 360 px. La navigation avec lecteur d’écran reste à évaluer.
- 21 demandes simulées avec interception locale avant sortie du navigateur, numéro 212708048726 vérifié. 21 aperçus de partage vérifiés séparément. Aucune transmission réelle.
- PWA : installation jugée possible par Chrome, coupure et retour du serveur testés dans les trois langues. Contrôle des entrées de cache et de la page de secours.
- Compilation de production et de prévisualisation simulée : 44 HTML, 33 URL de sitemap, 24 visuels sociaux. Contrôle des balises canoniques, langues alternatives, JSON-LD et liens internes. Chargement des 33 pages avec les en-têtes de sécurité appliqués localement, sans erreur console. Les en-têtes effectifs de Netlify restent à contrôler.

## Mesures de chargement

Chrome, 390 × 844, cache vide, réception 4 Mbit/s, latence simulée de 100 ms. Un passage en français. Octets des corps de réponses visibles dans les mesures de la page, hors trafic propre au service worker. FCP : délai avant le premier contenu visible.

| Page | Octets V3.5.4 | Octets V3.6 | FCP V3.6 |
|---|---:|---:|---:|
| Accueil | 290 661 | 291 401 | 672 ms |
| Appartement 2 | 236 642 | 237 345 | 704 ms |
| Appartement 3 | 250 973 | 251 676 | 624 ms |
| Catalogue | 243 979 | 244 808 | 616 ms |

Ces résultats ponctuels ne mesurent ni le LCP en production ni les performances réelles des visiteurs.

## Avant diffusion

Confirmer les informations commerciales, le contenu légal, la durée de conservation des échanges et le repère Maps. Vérifier sur Android et iPhone les sélecteurs de dates, la saisie, le zoom, le partage et l’installation. Tester la réception WhatsApp uniquement avec autorisation. Après accord de publication, vérifier l’adresse HTTPS, les protections, les aperçus sociaux, le sitemap et l’indexation. Le ZIP contient les sources et les tests ; seul `public/` généré avec l’origine HTTPS officielle est destiné à l’hébergement.

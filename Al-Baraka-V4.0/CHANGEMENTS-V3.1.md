# Immobilier Al Baraka — V3.1 · 24 décembre 2026

Livraison distincte de la V3. Extraire le ZIP en entier et lire `GUIDE.md`. Ne publier que `public/` après compilation avec le domaine officiel et accord du propriétaire.

## Parcours corrigés

- **Groupe** : chaque clic ajoute ou retire une personne. Un menu permet aussi de choisir 1 à 4. Une valeur explicite invalide dans un lien laisse le choix vide, avec une alerte et la demande bloquée. Sans paramètre, la valeur initiale reste 1.
- **Fiches 4 et M** : à 4 puis 3 voyageurs, le bouton WhatsApp reste désactivé. À 2, la demande redevient possible sous réserve de renseigner les dates et le nom. Le récapitulatif rappelle le numéro local et le nombre de voyageurs. Le lien vers les alternatives conserve les dates et le groupe en retirant la contrainte d’étage pour montrer tous les logements compatibles.
- **Accueil** : le diaporama ignore les logements trop petits. La liste les signale explicitement. Le bâtiment conserve sa géométrie et ses sept fenêtres.
- **Catalogue** : conservation de l’étage dans les liens ordinaires, bouton pour le réinitialiser, aide pour une date isolée et option pour effacer les dates sans perdre le groupe.
- **Langue** : une confirmation précède le changement de langue si un nom ou un téléphone a été saisi. Annuler conserve le formulaire ; accepter efface ces deux champs. Aucune coordonnée n’est ajoutée aux liens internes ou au stockage permanent par le site.

## Reprise technique

`build.mjs` pilote les modèles et traductions statiques. `app.js` centralise les règles du groupe, l’état de navigation et les interactions. `style.css` contient les styles des ajouts. Les 36 HTML ont été régénérés. Les données, les photos et la géométrie de la façade restent celles de la V3. L’agenda réel, les prix publics, les paiements et la synchronisation restent hors périmètre. Les demandes passent exclusivement par WhatsApp avec confirmation manuelle.

## Contrôles

Le navigateur local a vérifié les 27 pages localisées et les liens invalides dans les trois langues. La largeur de page a été contrôlée à 320, 390, 820 et 1 366 px. Les scénarios couvrent le compteur, les liens de retour au catalogue, les filtres, les dates isolées, les avertissements, les diapositives et l’annulation du changement de langue.

Le script `controle.py` contient des scénarios supplémentaires à rejouer avec Python, Playwright et Chromium dans un environnement équipé. Avant mise en ligne : tester au clavier, sur iPhone et Android physiques et, avec accord, vérifier un message réel côté propriétaire. Vérifier le domaine, les URL canoniques, les redirections, les aperçus de partage et l’indexation après publication.

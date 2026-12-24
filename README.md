# Immobilier Al Baraka — Nador

Site de location courte durée à Nador, version **V4.0**.

🌐 **Site en ligne :** [https://immobilier-albaraka-nador.netlify.app/](https://immobilier-albaraka-nador.netlify.app/)

## À propos

- Site trilingue français, anglais et arabe (avec affichage droite à gauche).
- Sept logements présentés selon leur numérotation locale, sans prix ni disponibilité inventés.
- Façade interactive, catalogue filtrable, fiches, galeries photo, favoris et comparateur.
- Demandes de réservation préparées vers WhatsApp, avec confirmation manuelle du propriétaire ; aucun paiement en ligne.
- Application installable (PWA) avec consultation hors ligne des pages déjà enregistrées.
- Hébergement gratuit sur Netlify.

## Contenu du dépôt

- [`Al-Baraka-V4.0/`](Al-Baraka-V4.0/) : sources, pages générées, configuration Netlify et version publiée dans `public/`.
- [Guide de maintenance](Al-Baraka-V4.0/GUIDE.md)
- [Rapport de publication](Al-Baraka-V4.0/RAPPORT-V4.0.md)

## Aperçu local

```bash
cd Al-Baraka-V4.0
node build.mjs
node apercu.cjs
```

Ouvrir ensuite `http://127.0.0.1:8095/fr/`.

## Déploiement

Le site est publié sur Netlify : **https://immobilier-albaraka-nador.netlify.app/**

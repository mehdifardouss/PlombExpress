# Plomb'Express — Site Vitrine Plomberie

Site vitrine professionnel multi-pages en **HTML5, CSS3 et JavaScript Vanilla** pour l'entreprise **Plomb'Express**.

## Structure du projet

- `index.html` : Page d'accueil complète (Hero, 8 services avec filtre, Pourquoi nous choisir, Comment ça marche en 5 étapes, Galerie avec lightbox, Emplacements témoignages, FAQ accordéon, Contact & Footer).
- `pages/services.html` : Présentation détaillée des 8 services avec filtrage par catégorie et liens de devis pré-remplis.
- `pages/apropos.html` : Présentation de l'entreprise, de la méthode de travail et des engagements qualité.
- `pages/contact.html` : Formulaire de devis interactif avec validation Regex et coordonnées de l'entreprise.
- `css/style.css` : Design system complet avec variables CSS (`:root`), responsive multi-écrans et animations au défilement.
- `js/main.js` : Menu mobile, header sticky, filtre services, sélection dynamique du service, accordéon FAQ, lightbox galerie, validation de formulaire (Regex), liens WhatsApp pré-remplis et bouton retour en haut.
- `assets/images/optimized/` : Images WebP compressées servies en priorité via `<picture>` avec repli PNG.

## Informations à compléter avant mise en production

1. **Téléphone & WhatsApp** : Mettre à jour `SITE_CONFIG` dans `js/main.js` ainsi que les liens `tel:` et textes `04 00 00 00 00` dans les fichiers HTML.
2. **E-mail & Adresse** : Remplacer `bonjour@plombexpress.example` et `12 rue des Artisans, Lyon, France` par les coordonnées réelles, et ajouter les horaires d'ouverture.
3. **Réseaux sociaux & Mentions légales** : Renseigner les URLs officielles et créer la page de mentions légales / politique de confidentialité.
4. **Avis clients & Photos Avant/Après** : Remplacer les modèles de la section `#temoignages` par de vrais avis clients vérifiés et ajouter d'éventuelles photos avant/après dans la galerie.
5. **Back-end formulaire** : Relier `#contact-form` à un service d'envoi d'e-mails ou à une API serveur si vous souhaitez une soumission directe sans passer par WhatsApp / `mailto:`.

# Cartes cadeaux

- [x] Remplacer le bandeau « Saison d’été » par l’annonce du lancement des cartes cadeaux et vérifier son lien.
- [x] Expliquer Paddle et corriger la recommandation : sa documentation indique qu’il ne convient pas à une activité principalement constituée de prestations humaines.
- [x] Présenter la carte cadeau fournie comme nouveauté sur l’accueil et sur une page dédiée au référencement Google.
- [x] Afficher et tester les conditions : validité 6 mois, non remboursable sous réserve des droits légaux, un report accepté.
- [x] Utiliser Stripe pour les cartes cadeaux — Stripe Checkout intégré (docs/reservation-cartes-cadeaux.md) ; clés de test à ajouter dans Lovable.
- [x] Valider la formule avec Thom : 120 € pour une heure, toutes les photos numériques incluses.
- [x] Afficher et tester le prix et la durée validés sur l’accueil et la page carte cadeau.
- [x] Ajouter l’achat de cartes cadeaux — /offrir, carte envoyée par e-mail, /utiliser-ma-carte-cadeau ; caché derrière ONLINE_BOOKING_LIVE.
- [ ] Vérifier l’achat et la confirmation dans le mode test avant toute mise en ligne des paiements réels.
# Réservation directe

- [x] Base de données, créneaux, acompte Stripe, e-mails, espace Thom (/admin).
- [x] Validité des cartes cadeaux portée à 12 mois ; engagement à 180 € avec vidéo.
- [ ] Ajouter les secrets Stripe (test), Resend et ADMIN_EMAILS dans Lovable ; appliquer la migration.
- [ ] Configurer les formules et les créneaux avec Thom.
- [ ] Tester les deux parcours en mode test (mobile et ordinateur) avec ?apercu=1.
- [ ] Lancement : clé live, interrupteur /admin et ONLINE_BOOKING_LIVE = true dans le même déploiement.

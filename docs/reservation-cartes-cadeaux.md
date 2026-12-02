# Réservation directe et cartes cadeaux

Branche `reservation-cartes-cadeaux`. Rien n’est visible sur le site public tant que `ONLINE_BOOKING_LIVE` vaut `false` (`src/lib/booking/launch.ts`).

## Ce qui est en place

| Partie | Fichiers |
| --- | --- |
| Base de données (offres, disponibilités, blocages, réservations, cartes cadeaux, événements Stripe) | `supabase/migrations/20261130100000_reservation_cartes_cadeaux.sql` |
| Tests de la base (double réservation, paiement abandonné, notification renvoyée, codes invalides/expirés/utilisés, report météo) | `supabase/tests/reservation_cartes_cadeaux.test.sql` |
| Logique (créneaux à l’heure d’Anglet, prix/acompte/solde, codes, signature Stripe) | `src/lib/booking/*.ts`, tests `src/lib/booking/booking.test.mjs` |
| Conditions des cartes cadeaux (12 mois, base de validité, reports, 180 € avec vidéo) | `src/lib/gift-card-policy.ts`, tests `src/lib/gift-card-policy.test.mjs` |
| Paiement Stripe (Checkout) et e-mails (Resend), sans SDK | `src/lib/booking/booking.server.ts` |
| Notifications Stripe | `src/routes/api/stripe-webhook.ts` → `POST /api/stripe-webhook` |
| Pages client | `/reserver`, `/offrir`, `/utiliser-ma-carte-cadeau`, `/reservation-confirmee`, `/carte-cadeau-confirmee` |
| Espace Thom | `/admin` (connexion par lien e-mail) |

## Garanties vérifiées

- Deux clients ne peuvent pas tenir ou confirmer le même créneau : contrainte d’exclusion PostgreSQL sur la période réservée + marge de déplacement (testé avec 8 demandes simultanées : 1 acceptée, 7 refusées).
- Paiement abandonné : le créneau est libéré dès le retour du client (« annuler » sur Stripe), sinon à l’expiration de la session Stripe, sinon à la fin du délai de réservation (35 min).
- Notification Stripe renvoyée : la confirmation et l’e-mail ne sont faits qu’une fois (statut + horodatage `confirmation_sent_at` / `card_sent_at` réservé atomiquement). Une carte n’est créée qu’à l’achat ; l’activation est idempotente.
- Paiement arrivé après expiration sur un créneau repris : la réservation passe en « payée sur créneau pris » et Thom est prévenu pour proposer une autre date ou rembourser.
- Codes cadeaux : inconnu, non payé, expiré, déjà utilisé → refusés avec un message clair. Le code est marqué utilisé dans la même transaction que la réservation (5 utilisations simultanées : 1 acceptée).
- Report météo : la séance garde son droit (acompte ou carte). « Annuler météo sans date » libère le créneau et rend le code actif avec au moins 90 jours de validité.

## Réglages à faire dans Lovable (secrets du projet)

| Secret | Valeur |
| --- | --- |
| `STRIPE_SECRET_KEY` | clé **de test** `sk_test_…` pour les essais (puis la clé live au lancement) |
| `STRIPE_WEBHOOK_SECRET` | `whsec_…` du point de terminaison créé dans Stripe |
| `BOOKING_LIVE_PAYMENTS` | laisser vide ; mettre `true` seulement au lancement avec la clé live |
| `RESEND_API_KEY` | clé Resend |
| `EMAIL_FROM` | `PhotoSurf Pays Basque <reservation@photosurfpaysbasque.fr>` (domaine validé dans Resend) |
| `OWNER_EMAIL` | adresse de Thom (copie de chaque confirmation, réponse des clients) |
| `ADMIN_EMAILS` | adresse(s) autorisée(s) à ouvrir `/admin`, séparées par des virgules |
| `SITE_URL` | `https://photosurfpaysbasque.fr` |

Stripe → Développeurs → Webhooks → ajouter `https://photosurfpaysbasque.fr/api/stripe-webhook` (et l’URL d’aperçu Lovable pour les tests) avec les événements `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `checkout.session.expired`.

Supabase Auth : autoriser `…/admin` comme URL de redirection pour le lien de connexion.

## Tester en mode test

1. Appliquer la migration (Lovable Cloud).
2. Dans `/admin` : les formules de la grille de la refonte sont déjà créées et actives (voir ci-dessous) ; vérifier les prix et ajouter des créneaux habituels.
3. Ouvrir le site avec `?apercu=1` (fonctionne uniquement avec une clé `sk_test_`) : les boutons « Réserver une session » et « Offrir une séance » apparaissent sur l’accueil, la page Surf Anglet, l’en-tête et la barre mobile.
4. Carte de test Stripe : `4242 4242 4242 4242`, date future, n’importe quel CVC. Carte refusée : `4000 0000 0000 0002`.
5. Rejouer une notification depuis Stripe (« Renvoyer ») : aucune deuxième réservation ni deuxième e-mail.

## Lancement (dans le même déploiement)

1. Clé Stripe live + `BOOKING_LIVE_PAYMENTS=true`, webhook live.
2. Dans `/admin`, cocher « Réservation et cartes cadeaux en ligne ouvertes au public ».
3. Passer `ONLINE_BOOKING_LIVE` à `true` : l’ancien parcours 45 €/h + packs disparaît (tarifs, FAQ, accueil, descriptions Google, données structurées) au moment où la réservation ouvre.

## À valider avec Thom

- Règles de vente (30/11, Thom) : toujours le pack complet photos + vidéo, aucune vente annexe (plus de choix de livrables, plus de supplément par personne). Seul supplément : le déplacement selon le secteur.
- Paiement (confirmé par Thom le 30/11) : sport = acompte 30 % du total (déplacement compris), solde le jour J ; famille, groupes et cartes cadeaux = payés en entier, pour que ces séances puissent aussi s’offrir (acompte = prix dans /admin).
- Grille (plage / eau) : surf 1 h 120 / 150 €, surf 1 h 30 170 / 200 €, sports d’eau 1 h 120 / 150 € ; couple 180 / 210 €, grossesse 260 € (1 h) / 450 € (1 h 30), famille 290 / 320 €, bébé nageur 290 € (eau) ; groupes 1 h 30 350 / 380 € (10 max).
- Déplacement (table `travel_zones`, modifiable dans /admin) : Anglet, Biarritz, Bayonne inclus ; Tarnos, Ondres, Boucau +5 € ; Bidart, Labenne +10 € ; Guéthary, Capbreton +15 € ; Saint-Jean-de-Luz, Ciboure, Hossegor +20 € ; Hendaye, Seignosse +30 €. Avec une carte cadeau, le déplacement se règle le jour J. Paliers intermédiaires à valider (seuls 5 € Tarnos/Ondres et 30 € Seignosse venaient du document de départ).
- Anglet Surf Club : −50 % sur le prix de la séance (pas sur le déplacement), avec un code adhérent réglé dans /admin (vide = pas de remise en ligne). Pas de remise sur les cartes cadeaux. Bloc « Club partenaire » sur la page Sportif.
- À confirmer par Thom avant ouverture.
- Carte à 180 € avec vidéo : mode de prise de vue et durée (la carte peut déjà être créée ou envoyée en lien de paiement depuis `/admin`).
- Base des 12 mois : utilisation du code avant l’expiration (par défaut) ou séance avant l’expiration.
- Délai de livraison affiché (48 à 72 h), délai minimum avant une séance (24 h), marge entre deux séances (30 min), participants maximum en ligne (3).
- Moyens de paiement du solde le jour de la séance.

## Référencement (30/11)

- Une seule source pour les titres, descriptions, fils d’Ariane et données structurées : `src/lib/site-pages.ts`. Chaque route publique appelle `pageHead("/chemin")` (rendu serveur). Les pages ne modifient plus leur titre côté navigateur.
- Identité unique `#business` (LocalBusiness + Photographer) dans `__root.tsx` ; chaque page de séance publie un `Service` relié à cette identité, plus `WebPage` et `BreadcrumbList`.
- `public/sitemap.xml` = pages indexables du registre (vérifié par `src/lib/seo-consistency.test.mjs`). `public/llms.txt` = résumé pour les assistants IA.
- À l’ouverture de la réservation (`ONLINE_BOOKING_LIVE = true`) : `/reserver`, `/offrir` et `/utiliser-ma-carte-cadeau` passent automatiquement en « index » ; ajouter ces trois adresses au sitemap, ajouter la grille et le lien de réservation dans `llms.txt`, puis demander une nouvelle exploration dans Google Search Console.

## Agenda et e-mails, version simple (30/11)

- Pas besoin d’adresse @photosurfpaysbasque.fr : `ADMIN_EMAILS` et `OWNER_EMAIL` acceptent l’adresse perso de Thom (la connexion à /admin passe par l’envoi de lien de Lovable Cloud, pas par Resend).
- Sans Resend, aucun e-mail client ne part : la page de confirmation le dit (« Garde cette page ») et récapitule tout. Resend pourra être ajouté plus tard (domaine à vérifier par DNS, aucune boîte mail à créer).
- Google Agenda : bouton « Ajouter à Google Agenda » sur la page de confirmation, après l’utilisation d’une carte cadeau, dans l’e-mail de confirmation et sur chaque réservation dans /admin (avec nom, téléphone et montant à encaisser). Aucune configuration Google.

## Regroupement par secteur (30/11)

- Réglage `zone_lock` dans /admin : `half_day` (par défaut, choix de Thom le 02/12/2026) = dès qu’une séance est réservée dans un secteur, le reste de la demi-journée (matin / après-midi, coupure `half_day_split`, 13:00 par défaut) n’est proposé que dans ce secteur ; `day` = idem sur la journée entière ; `off` = pas de regroupement.
- `group_travel_free` (oui par défaut) : le déplacement est offert aux séances suivantes du même secteur dans la même période (règle du document de départ).
- Calendrier : les autres secteurs ne voient plus ces jours ; le secteur concerné voit un point jaune et « Déplacement offert ».
- Base de données : `check_zone_period()` verrouille la période (verrou transactionnel) avant d’accepter une séance ; testé avec 8 réservations simultanées dans deux secteurs → un seul secteur obtient la journée. Les paiements abandonnés ne bloquent plus la journée.

## Notifications, agenda et e-mails par le compte Google de Thom

- Script `docs/google-agenda-script.gs` à coller sur script.google.com et à déployer en « Application Web » (exécuter en tant que : moi ; accès : tout le monde). Secrets Lovable : `GOOGLE_SCRIPT_URL` (URL /exec) et `GOOGLE_SCRIPT_TOKEN` (même mot de passe que dans le script).
- À chaque réservation confirmée (paiement ou carte cadeau) : événement dans Google Agenda (jaune, rappels la veille et 1 h 30 avant, client, téléphone, secteur, montant à encaisser, lien WhatsApp) + e-mail à Thom « 📸 Léa a réservé le … · Anglet ». Une seule fois par réservation (`owner_notified_at`).
- Vente de carte cadeau : e-mail « 🎁 Carte cadeau vendue ».
- Sans Resend, les e-mails clients (confirmation, carte cadeau) partent du Gmail de Thom via le même script (quota Google : 100 e-mails par jour).

## Finalisation de l'accueil (02/12)

- Section « Comment ça marche » (4 étapes) supprimée : doublon de « Comment ça fonctionne ? » (tarifs).
- Formulaire « Préparer votre séance » : affiché tant que la réservation passe par WhatsApp, masqué automatiquement au lancement (`ONLINE_BOOKING_LIVE`).
- Carte cadeau : « pack photos + vidéo » partout (`giftCardOffer.videoIncluded`, testé). L'image de la carte affiche toujours « toutes les photos numériques incluses », ce qui reste exact.

## Ordre de lancement

1. Secrets Lovable : STRIPE_SECRET_KEY (sk_test_), STRIPE_WEBHOOK_SECRET, ADMIN_EMAILS ; script Google (GOOGLE_SCRIPT_URL, GOOGLE_SCRIPT_TOKEN).
2. Appliquer la base de données, créer les créneaux habituels dans /admin, choisir le code adhérent ASC.
3. Test complet sur l'aperçu `/reserver?apercu=1` avec la carte 4242 4242 4242 4242 : réservation, carte cadeau, utilisation du code, agenda et e-mails.
4. Passage en réel : clé sk_live_ + webhook réel, BOOKING_LIVE_PAYMENTS=true, interrupteur « ouvert » dans /admin, `ONLINE_BOOKING_LIVE = true` (Claude), sitemap + llms.txt, fusion dans main, « Publier » dans Lovable, Search Console.

## Photos (02/12)

- Thom veut uniquement ses propres photos. 28 images générées supprimées (apnée, longe-côte, paddle, natation en piscine, famille/bébé à l'eau, coucher de soleil, surfeur dans le tube).
- Apnée, longe-côte : pas d’image (choix de Thom, activités secondaires) ; page et carte avec une simple invitation à réserver.
- Paddle : 6 photos de Thom en mer (Biarritz, Chambre d’Amour) + le yoga paddle d’Hossegor, harmonisées comme l’EVJF (src/assets/paddle). EVJF et paddle mentionnent la version Aqua pendant les activités de Hossegor Lake Paddle (plage du Rey, hossegor-lake-paddle.com), activité réservée chez eux.
- EVJF : 9 photos de Thom (Biarritz + lac d’Hossegor) recadrées en 3:2 et étalonnées pareil (src/assets/evjf), sur les pages EVJF, Groupes, Famille-bébé-groupes et la carte Groupes de l’accueil.
- Bébé nageur : 6 images tirées de la vidéo de Thom (logo « swim » du bonnet flouté), src/assets/bebe-nageur.
- Photos encore à remplacer : anniversaire, famille dans l’eau, couple (hors grossesse), EVG plus tard.


## Cartes cadeaux : toutes prestations, tarif club (02/12/2026)

- Une carte cadeau peut être achetée pour n’importe quelle prestation active (sport, couple, grossesse, famille, bébé nageur, groupes).
- Si la personne qui reçoit est adhérente du club, l’acheteur saisit le code adhérent : la carte est vendue −50 % (montant payé dans `gift_cards.price_cents`, remise dans `club_discount_cents`). Le code est vérifié côté serveur, jamais exposé. La carte, l’e-mail et la page d’utilisation rappellent de présenter la carte du club le jour J.
- Le visuel de la carte reprend le logo splash et la typo du site (Alfa Slab One + Inter).

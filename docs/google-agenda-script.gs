/**
 * PhotoSurfPaysBasque · script Google de Thom
 * ------------------------------------------------------------
 * Ce script tourne dans le compte Google de Thom. Le site l'appelle à chaque
 * réservation et chaque vente de carte cadeau pour :
 *   - inscrire la séance dans Google Agenda (avec rappels) ;
 *   - envoyer à Thom un e-mail « Léa a réservé le 26 novembre à 17 h · Anglet » ;
 *   - envoyer au client sa confirmation depuis le Gmail de Thom.
 *
 * Installation (une seule fois, 5 minutes) :
 *   1. Aller sur https://script.google.com → « Nouveau projet ».
 *   2. Tout effacer, coller ce fichier, remplacer CODE_SECRET ci-dessous par
 *      un mot de passe inventé (ex. 20 lettres et chiffres au hasard).
 *   3. « Déployer » → « Nouveau déploiement » → type « Application Web » :
 *        Exécuter en tant que : Moi
 *        Qui a accès : Tout le monde
 *      → « Déployer », autoriser l'accès à Agenda et Gmail, copier l'URL.
 *   4. Dans Lovable (Settings → Secrets) :
 *        GOOGLE_SCRIPT_URL   = l'URL copiée (se termine par /exec)
 *        GOOGLE_SCRIPT_TOKEN = le même mot de passe que CODE_SECRET
 */

const CODE_SECRET = "remplace-moi-par-un-mot-de-passe";
const NOM_EXPEDITEUR = "PhotoSurfPaysBasque";

function doPost(e) {
  let d;
  try { d = JSON.parse(e.postData.contents); } catch (err) { return texte("erreur : données illisibles"); }
  if (!d || d.token !== CODE_SECRET) return texte("refusé");

  if (d.action === "mail") {
    MailApp.sendEmail({ to: d.to, subject: d.subject, htmlBody: d.html, name: NOM_EXPEDITEUR });
    return texte("ok");
  }

  if (d.action === "booking") {
    const agenda = CalendarApp.getDefaultCalendar();
    const debut = new Date(d.start), fin = new Date(d.end);
    // Pas de doublon si le site renvoie la même réservation.
    const deja = agenda.getEvents(debut, fin).some(function (ev) { return ev.getTag("reservation") === d.id; });
    if (!deja) {
      const ev = agenda.createEvent(d.title, debut, fin, { location: d.location || "", description: d.description || "" });
      ev.setTag("reservation", d.id);
      ev.removeAllReminders();
      ev.addPopupReminder(24 * 60); // la veille : confirmer le spot
      ev.addPopupReminder(90);
      ev.setColor(CalendarApp.EventColor.YELLOW);
    }
    prevenirThom(d.subject, d.body);
    return texte("ok");
  }

  if (d.action === "notify") {
    prevenirThom(d.subject, d.body);
    return texte("ok");
  }

  return texte("erreur : action inconnue");
}

function prevenirThom(sujet, corps) {
  MailApp.sendEmail({ to: Session.getEffectiveUser().getEmail(), subject: sujet, body: corps, name: NOM_EXPEDITEUR });
}

function texte(t) {
  return ContentService.createTextOutput(t).setMimeType(ContentService.MimeType.TEXT);
}

/** Pour tester depuis l'éditeur : Exécuter → testerAgenda. */
function testerAgenda() {
  const dans1h = new Date(Date.now() + 3600 * 1000);
  doPost({ postData: { contents: JSON.stringify({
    token: CODE_SECRET, action: "booking", id: "test-" + Date.now(),
    title: "📸 Test · Surf 1 h", start: dans1h.toISOString(), end: new Date(dans1h.getTime() + 3600 * 1000).toISOString(),
    location: "Anglet", description: "Réservation de test", subject: "📸 Test : réservation reçue", body: "Si tu lis ceci, tout marche.",
  }) } });
}

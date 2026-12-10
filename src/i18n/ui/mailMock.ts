import { bi } from '../../types';

export const MAIL_MOCK_TEXT = {
  'there-is-no-written-link-the': bi(
    'Non c’è nessun link scritto: la destinazione è nascosta dentro il codice QR e non puoi leggerla. Un messaggio che ti porta fuori dalla posta senza mostrarti dove è già un motivo per fermarti.',
    'There is no written link: the destination is hidden inside the QR code and you cannot read it. A message that takes you out of the mail without showing where is already a reason to stop.'
  ),
  'what-it-is': bi('Che cos’è: ', 'What it is: '),
  'in-this-message': bi('In questo messaggio: ', 'In this message: '),
  'what-you-do': bi('Che cosa fai: ', 'What you do: '),
  simulation: bi('Simulazione', 'Simulation'),
  done: bi(' (fatto)', ' (done)'),
  'simulated-webmail': bi('Webmail simulata', 'Simulated webmail'),
  webmail: bi('Webmail', 'Webmail'),
  'search-mail': bi('Cerca nella posta', 'Search mail'),
  compose: bi('Scrivi', 'Compose'),
  primary: bi('Principale', 'Primary'),
  promotions: bi('Promozioni', 'Promotions'),
  social: bi('Social', 'Social'),
  now: bi('adesso', 'now'),
  archive: bi('Archivia', 'Archive'),
  'report-phishing': bi('Segnala phishing', 'Report phishing'),
  delete: bi('Elimina', 'Delete'),
  'mark-as-unread': bi('Segna come non letto', 'Mark as unread'),
  snooze: bi('Posticipa', 'Snooze'),
  inbox: bi('Posta in arrivo', 'Inbox'),
  'to-me': bi('a me', 'to me'),
  'show-details': bi('Mostra dettagli', 'Show details'),
  more: bi('Altro', 'More'),
  print: bi('Stampa', 'Print'),
  'block-sender': bi('Blocca mittente', 'Block sender'),
  'show-original': bi('Mostra originale', 'Show original'),
  from: bi('da:', 'from:'),
  'reply-to': bi('rispondi a:', 'reply-to:'),
  to: bi('a:', 'to:'),
  me: bi('me', 'me'),
  date: bi('data:', 'date:'),
  'mailed-by': bi('inviato da:', 'mailed-by:'),
  'signed-by': bi('firmato da:', 'signed-by:'),
  'no-valid-signature': bi('— (nessuna firma valida)', '— (no valid signature)'),
  'contact-card': bi('Scheda del contatto', 'Contact card'),
  'simulated-qr-code-not-scannable': bi('Codice QR simulato, non scansionabile', 'Simulated QR code, not scannable'),
  reply: bi('Rispondi', 'Reply'),
  forward: bi('Inoltra', 'Forward'),
  'reply-2': bi('Risposta', 'Reply'),
  'to-2': bi('A:', 'To:'),
  subject: bi('Oggetto:', 'Subject:'),
  'write-your-reply': bi('Scrivi la tua risposta…', 'Write your reply…'),
  'send-disabled': bi('Invia (disattivato)', 'Send (disabled)'),
  'original-message': bi('Messaggio originale', 'Original message'),
  'message-authentication': bi('Autenticazione del messaggio', 'Message authentication'),
  'pass-does-not-mean-trustworthy': bi('«pass» non significa affidabile.', '“pass” does not mean trustworthy.'),
  'no-source-available-you-only-received': bi(
    'Nessun sorgente disponibile: ti è arrivato solo uno screenshot. Senza il file originale (.eml/.msg) e le intestazioni complete non puoi verificare nulla: chiedilo al collega.',
    'No source available: you only received a screenshot. Without the original file (.eml/.msg) and the full headers you cannot verify anything: ask your colleague for it.'
  )
} as const;

/** Messages with values filled in: each returns both languages. */
export const MAIL_MOCK_FMT = {
  doesNothingInThis: (p0: string | number, p1: string | number) =>
    bi(
      `«${p0}»: in questo allenamento non fa nulla. In un client vero eseguirebbe l’azione sul messaggio.`,
      `“${p1}”: does nothing in this exercise. In a real client it would act on the message.`
    ),
  theDisplayedNameIs: (p0: string | number, p1: string | number, p2: string | number) =>
    bi(
      `Il nome mostrato è «${p0}», ma l’indirizzo vero è ${p1}: il dominio è «${p2}». È quello che ti aspetti da questo mittente?`,
      `The displayed name is “${p0}”, but the real address is ${p1}: the domain is “${p2}”. Is it the one you expect from this sender?`
    ),
  thereIsNoDifferent: (p0: string | number) =>
    bi(
      `Non c’è un indirizzo di risposta diverso: se rispondi, la risposta va a ${p0}, lo stesso mittente. Su questo punto non c’è nulla di strano.`,
      `There is no different reply address: if you reply, the answer goes to ${p0}, the same sender. Nothing odd on this point.`
    ),
  warningIfYouReply: (p0: string | number, p1: string | number, p2: string | number, p3: string | number) =>
    bi(
      `ATTENZIONE: se rispondi, la risposta va a ${p0} (dominio «${p1}»), non a ${p2} (dominio «${p3}»). I due domini sono diversi: chi riceve la tua risposta non è chi ti ha scritto.`,
      `WARNING: if you reply, the answer goes to ${p0} (domain “${p1}”), not to ${p2} (domain “${p3}”). The two domains differ: whoever receives your reply is not who wrote to you.`
    ),
  theReplyGoesTo: (p0: string | number) =>
    bi(
      `La risposta va a ${p0}, che ha lo stesso dominio del mittente: su questo punto nulla di strano.`,
      `The reply goes to ${p0}, which has the same domain as the sender: nothing odd on this point.`
    ),
  warningTheButtonSays: (p0: string | number, p1: string | number) =>
    bi(
      `ATTENZIONE: il pulsante dice «${p0}» ma porta a ${p1}. Il testo e la destinazione non coincidono.`,
      `WARNING: the button says “${p0}” but goes to ${p1}. The text and the destination do not match.`
    ),
  theButtonGoesTo: (p0: string | number, p1: string | number) =>
    bi(
      `Il pulsante «${p0}» porta a ${p1}. Confronta questo nome con il sito che conosci: è lo stesso?`,
      `The button “${p0}” goes to ${p1}. Compare this name with the site you know: is it the same?`
    ),
  theMessageHasThe: (p0: string | number) =>
    bi(
      `Il messaggio ha l’allegato «${p0}». Lo stavi aspettando da questo mittente?`,
      `The message has the attachment “${p0}”. Were you expecting it from this sender?`
    ),
  theTechnicalLinesRead: (p0: string | number) =>
    bi(
      `Nelle righe tecniche si legge: ${p0}. «pass» = superato, «fail» = fallito, «none» = assente. Ricorda: anche un truffatore può avere un dominio con tutti i «pass».`,
      `The technical lines read: ${p0}. “pass” = passed, “fail” = failed, “none” = absent. Remember: a scammer can also own a domain with every “pass”.`
    )
};

import { bi } from '../../types';

export const PHONE_SIM_TEXT = {
  'appropriate-decision': bi('Decisione appropriata', 'Appropriate decision'),
  'prudent-but-incomplete': bi('Decisione prudente, ma incompleta', 'Prudent, but incomplete'),
  'potentially-risky-decision': bi('Decisione potenzialmente rischiosa', 'Potentially risky decision'),
  messages: bi('Messaggi', 'Messages'),
  mail: bi('Posta', 'Mail'),
  'url-scanner': bi('URL scanner', 'URL scanner'),
  simulation: bi('Simulazione', 'Simulation'),
  'virtual-phone-delivery-sms': bi('Telefono virtuale · SMS di consegna', 'Virtual phone · delivery SMS'),
  'a-fake-phone-with-invented-data': bi(
    'Un telefono finto con dati inventati: usa le sue app come faresti davvero. Nulla viene aperto, inviato o salvato.',
    'A fake phone with invented data: use its apps as you really would. Nothing is opened, sent or saved.'
  ),
  perspective: bi('Prospettiva', 'Perspective'),
  'in-the-scene': bi('Nella scena', 'In the scene'),
  'look-like-an-analyst': bi('Guarda come un analista', 'Look like an analyst'),
  'in-the-scene-recognise-the-risk': bi(
    'Nella scena: riconosci il rischio e scegli come comportarti.',
    'In the scene: recognise the risk and choose how to behave.'
  ),
  'simulated-phone': bi('Telefono simulato', 'Simulated phone'),
  simulated: bi('simulato', 'simulated'),
  'tap-to-open-messages': bi('tocca per aprire Messaggi', 'tap to open Messages'),
  'contact-info': bi('info contatto', 'contact info'),
  today: bi('Oggi', 'Today'),
  'sms-message': bi('Messaggio SMS', 'SMS message'),
  send: bi('Invia', 'Send'),
  'report-as-spam-and-block': bi('Segnala come spam e blocca', 'Report as spam and block'),
  'delete-conversation': bi('Elimina conversazione', 'Delete conversation'),
  'link-preview': bi('Anteprima del collegamento', 'Link preview'),
  'open-this-link': bi('Aprire questo collegamento?', 'Open this link?'),
  destination: bi('Destinazione', 'Destination'),
  open: bi('Apri', 'Open'),
  cancel: bi('Annulla', 'Cancel'),
  inbox: bi('Posta in arrivo', 'Inbox'),
  'open-message': bi('Apri messaggio', 'Open message'),
  address: bi('Indirizzo', 'Address'),
  'type-an-address': bi('Scrivi un indirizzo', 'Type an address'),
  go: bi('Vai', 'Go'),
  'no-page-open-type-an-address': bi(
    'Nessuna pagina aperta. Digita un indirizzo: i collegamenti non si aprono da soli.',
    'No page open. Type an address: links do not open by themselves.'
  ),
  'page-not-found-simulated': bi('Pagina non trovata (simulata).', 'Page not found (simulated).'),
  'tracking-code': bi('Codice di tracciamento', 'Tracking code'),
  search: bi('Cerca', 'Search'),
  'url-scanner-simulated': bi('URL scanner (simulato)', 'URL scanner (simulated)'),
  scan: bi('Analizza', 'Scan'),
  'paste-the-links-domain-no-request': bi(
    'Incolla il dominio del collegamento: nessuna richiesta parte, i dati sono sintetici.',
    'Paste the link’s domain: no request is sent, data is synthetic.'
  ),
  home: bi('Home', 'Home'),
  'observations-count': bi('Osservazioni', 'Observations'),
  'evidence-notebook': bi('Taccuino delle prove', 'Evidence notebook'),
  'use-the-phone-apps-to-collect': bi(
    'Usa le app del telefono per raccogliere osservazioni.',
    'Use the phone apps to collect observations.'
  ),
  'what-cannot-be-inferred': bi('cosa non si può dedurre', 'what cannot be inferred'),
  hypothesis: bi('Ipotesi', 'Hypothesis'),
  'suspicious-to-verify': bi('Sospetto da verificare', 'Suspicious, to verify'),
  'probably-legitimate': bi('Probabilmente legittimo', 'Probably legitimate'),
  'insufficient-data': bi('Dati insufficienti', 'Insufficient data'),
  confidence: bi('Confidenza', 'Confidence'),
  low: bi('Bassa', 'Low'),
  medium: bi('Media', 'Medium'),
  high: bi('Alta', 'High'),
  'record-the-hypothesis': bi('Registra l’ipotesi', 'Record the hypothesis'),
  'hypothesis-recorded': bi('Ipotesi registrata', 'Hypothesis recorded'),
  'analyst-review': bi('Revisione dell’analista', 'Analyst review'),
  'calibrated-confidence': bi('Confidenza calibrata.', 'Calibrated confidence.'),
  'confidence-too-high-for-the-evidence': bi(
    'Confidenza troppo alta per le prove raccolte.',
    'Confidence too high for the evidence collected.'
  ),
  'the-hypothesis-stays-a-hypothesis-not': bi(
    'L’ipotesi resta un’ipotesi, non una prova.',
    'The hypothesis stays a hypothesis, not proof.'
  ),
  'a-legitimacy-hypothesis-is-not-supported': bi(
    'Un’ipotesi di legittimità non è sostenuta da queste prove.',
    'A legitimacy hypothesis is not supported by this evidence.'
  ),
  'you-verified-through-an-independent-channel': bi(
    'Hai verificato da un canale indipendente.',
    'You verified through an independent channel.'
  ),
  'an-independent-channel-check-is-missing': bi(
    'Manca una verifica da un canale indipendente.',
    'An independent-channel check is missing.'
  ),
  'related-concepts': bi('Concetti associati', 'Related concepts'),
  'repeat-simulation': bi('Ripeti simulazione', 'Repeat simulation'),
  notifications: bi('Notifiche', 'Notifications'),
  conversations: bi('Conversazioni', 'Conversations'),
  'back-to-inbox': bi('← Conversazioni', '← Conversations'),
  unread: bi('non letto', 'unread'),
  'why-this-is-safe': bi('Perché è sicuro', 'Why this is safe'),
  'nothing-to-open-here': bi('Niente link né richieste da gestire qui.', 'No link or request to handle here.')
} as const;

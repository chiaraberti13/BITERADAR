import { bi } from '../../types';

export const RESULTS_TEXT = {
  evidence: bi('Evidenze', 'Evidence'),
  message: bi('Messaggio', 'Message'),
  'open-the-original-message-and-copy': bi(
    'Apri il messaggio originale e copia gli header completi.',
    'Open the original message and copy the full headers.'
  ),
  'before-replying-or-paying-contact-the': bi(
    'Prima di rispondere o pagare, contatta il mittente con un recapito già noto.',
    'Before replying or paying, contact the sender using a previously known channel.'
  ),
  result: bi('Risultato', 'Result'),
  'an-absence-of-obvious-signals-does': bi(
    'L’assenza di segnali evidenti non garantisce l’autenticità.',
    'An absence of obvious signals does not guarantee authenticity.'
  ),
  'analysis-coverage': bi('Copertura dell’analisi', 'Analysis coverage'),
  'coverage-not-verdict': bi(
    'Questa mappa descrive quali dati sono disponibili, non la sicurezza del messaggio.',
    'This map describes which data is available, not whether the message is safe.'
  ),
  'coverage-available': bi('Dati disponibili', 'Data available'),
  'coverage-limited': bi('Dati assenti o non disponibili', 'Data absent or unavailable'),
  'links-extracted': bi('Collegamenti estratti', 'Links extracted'),
  'coverage-in-progress': bi('Consultazione in corso', 'Lookup in progress'),
  'coverage-not-requested': bi('Non richiesta', 'Not requested'),
  'receiver-authentication': bi('Autenticazione del ricevente', 'Receiver authentication'),
  'html-body': bi('Corpo HTML', 'HTML body'),
  'attachment-metadata': bi('Metadati allegati', 'Attachment metadata'),
  'dns-lookup': bi('Consultazione DNS', 'DNS lookup'),
  'analysis-details': bi('Dettagli dell’analisi', 'Analysis details'),
  'no-rule-triggered': bi('Nessuna regola attivata.', 'No rule triggered.'),
  'reported-by-the-identified-receiver': bi(
    'Riportato dal ricevente identificato',
    'Reported by the identified receiver'
  ),
  'observed-in-the-message': bi('Osservato nel messaggio', 'Observed in the message'),
  'deep-dive-in-the-technical-guide': bi('Approfondisci nella guida tecnica', 'Deep dive in the technical guide'),
  'authentication-and-forwarding-details': bi(
    'Dettagli di autenticazione e inoltro',
    'Authentication and forwarding details'
  ),
  'view-label': bi('Vista', 'View'),
  'view-essential': bi('Essenziale', 'Essential'),
  'view-technical': bi('Tecnica', 'Technical'),
  'view-essential-hint': bi(
    'Spiegazioni in parole semplici, senza i dettagli grezzi.',
    'Plain-language explanations, without raw details.'
  ),
  'view-technical-hint': bi(
    'Aggiunge valori grezzi, autenticazione e catena di consegna.',
    'Adds raw values, authentication and the delivery chain.'
  ),
  receiver: bi('Ricevente', 'Receiver'),
  'list-arc-context': bi('Contesto lista / ARC: ', 'List / ARC context: '),
  'list-id-present-mailing-list-may': bi(
    'List-Id presente (possibile modifica legittima del corpo/oggetto).',
    'List-Id present (mailing list may legitimately alter body/subject).'
  ),
  unverified: bi('Non verificabile', 'Unverified'),
  'delivery-timeline-origin-receiver': bi(
    'Percorso di consegna (origine → ricevente)',
    'Delivery timeline (origin → receiver)'
  ),
  'arc-and-list-headers-supply-context': bi(
    'Gli header ARC e di lista sono contesto. Le firme non sono ricalcolate.',
    'ARC and list headers supply context. Signatures are not recalculated.'
  ),
  'no-subject': bi('Senza oggetto', 'No subject'),
  'text-view': bi('Vista testo', 'Text view'),
  'isolated-html-view': bi('Vista HTML isolata', 'Isolated HTML view'),
  'isolated-email-body': bi('Corpo email isolato', 'Isolated email body'),
  'body-absent': bi('Corpo assente', 'Body absent'),
  'observed-indicators': bi('Indicatori osservati', 'Observed indicators'),
  copied: bi('Copiati', 'Copied'),
  'select-and-copy-the-text': bi('Seleziona e copia il testo.', 'Select and copy the text.'),
  'copy-indicators': bi('Copia indicatori', 'Copy indicators'),
  'link-destinations': bi('Destinazioni dei link', 'Link destinations'),
  'redirects-to': bi('redirect verso', 'redirects to'),
  'non-http-uri-schemes-stripped': bi('Schemi URI non HTTP rimossi: ', 'Non-HTTP URI schemes stripped: '),
  attachments: bi('Allegati', 'Attachments'),
  'unnamed-attachment': bi('allegato senza nome', 'unnamed attachment'),
  'inspect-nested-message': bi('Analizza messaggio annidato', 'Inspect nested message'),
  'on-request-cloudflare-dns-receives-the': bi(
    'Su richiesta, Cloudflare DNS riceve il dominio del mittente e vede il tuo IP. Il controllo esteso può inviare anche il dominio di firma e il selettore DKIM. I record di oggi non provano cosa fosse pubblicato all’invio.',
    'On request, Cloudflare DNS receives the sender domain and sees your IP. The extended check can also send the DKIM signing domain and selector. Today’s records do not establish what was published at delivery.'
  ),
  'look-up-dns-for': bi('Consulta DNS per ', 'Look up DNS for '),
  'check-mx-mta-sts-bimi-dkim': bi('Verifica MX · MTA-STS · BIMI · DKIM', 'Check MX · MTA-STS · BIMI · DKIM')
} as const;

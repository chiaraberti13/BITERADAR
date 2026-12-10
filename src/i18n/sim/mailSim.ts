import { bi } from '../../types';

export const MAIL_SIM_TEXT = {
  message: bi('Messaggio', 'Message'),
  headers: bi('Intestazioni', 'Headers'),
  archive: bi('Archivio', 'Archive'),
  'address-book-and-phone': bi('Rubrica e telefono', 'Address book and phone'),
  'pay-the-invoice': bi('Paga la fattura', 'Pay the invoice'),
  'open-attachment-or-portal': bi('Apri allegato o portale', 'Open attachment or portal'),
  'reply-to-the-sender': bi('Rispondi al mittente', 'Reply to the sender'),
  'hold-and-verify': bi('Sospendi e verifica', 'Hold and verify'),
  'report-to-security': bi('Segnala alla sicurezza', 'Report to security'),
  'delete-the-email': bi('Elimina l’email', 'Delete the email'),
  simulation: bi('Simulazione', 'Simulation'),
  'an-invoice-with-new-bank-details': bi(
    'Una fattura con nuove coordinate bancarie',
    'An invoice with new bank details'
  ),
  'a-fake-scene-with-an-invented': bi(
    'Una scena finta con azienda, fornitore, domini e IBAN inventati: non si paga, non si invia e non si apre nulla.',
    'A fake scene with an invented company, supplier, domains and IBAN: nothing is paid, sent or opened.'
  ),
  'simulated-scene': bi('Scena simulata', 'Simulated scene'),
  tools: bi('Strumenti', 'Tools'),
  sender: bi('mittente', 'sender'),
  attachment: bi('Allegato', 'Attachment'),
  'sender-details': bi('Dettagli del mittente', 'Sender details'),
  'examine-the-attachment': bi('Esamina l’allegato', 'Examine the attachment'),
  'technical-headers': bi('Intestazioni tecniche', 'Technical headers'),
  'read-the-spf-dkim-dmarc-results': bi('Leggi i risultati SPF, DKIM, DMARC', 'Read the SPF, DKIM, DMARC results'),
  'domain-age': bi('Età del dominio', 'Domain age'),
  'correspondence-archive': bi('Archivio della corrispondenza', 'Correspondence archive'),
  'search-the-supplier-and-the-order': bi('Cerca il fornitore e l’ordine', 'Search the supplier and the order'),
  'number-saved-in-the-address-book': bi(
    'Numero salvato in rubrica per Rossi Forniture (non quello scritto nell’email).',
    'Number saved in the address book for Rossi Forniture (not the one written in the email).'
  ),
  'call-the-saved-number': bi('Chiama il numero salvato', 'Call the saved number')
} as const;

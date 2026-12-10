import { bi } from '../../types';

export const EMAIL_QR_SIM_TEXT = {
  mail: bi('Posta', 'Mail'),
  'work-phone': bi('Telefono aziendale', 'Work phone'),
  'it-intranet': bi('Intranet IT', 'IT intranet'),
  simulation: bi('Simulazione', 'Simulation'),
  'an-email-with-a-qr-code': bi('Un’email con un codice QR', 'An email with a QR code'),
  'a-fake-scene-with-an-invented': bi(
    'Una scena finta con azienda, mittenti e domini inventati: nessun codice viene letto davvero e nessun collegamento si apre.',
    'A fake scene with an invented company, senders and domains: no code is really read and no link opens.'
  ),
  'in-the-scene-you-are-an': bi(
    'Nella scena: sei un dipendente, è mattina e hai un’email che sembra dell’IT, con un codice QR.',
    'In the scene: you are an employee, it is morning and you have an email that looks like it is from IT, with a QR code.'
  ),
  'simulated-scene': bi('Scena simulata', 'Simulated scene'),
  tools: bi('Strumenti', 'Tools'),
  sender: bi('mittente', 'sender'),
  'sender-details': bi('Dettagli del mittente', 'Sender details'),
  'examine-the-code': bi('Esamina il codice', 'Examine the code'),
  'report-phishing': bi('Segnala phishing', 'Report phishing'),
  'delete-the-email': bi('Elimina l’email', 'Delete the email'),
  'phone-qr-reader': bi('Lettore QR del telefono', 'Phone QR reader'),
  'point-at-the-code-on-the': bi('Inquadra il codice dello schermo', 'Point at the code on the screen'),
  'address-preview': bi('Anteprima dell’indirizzo', 'Address preview'),
  'domain-age': bi('Età dominio', 'Domain age'),
  'open-the-link': bi('Apri il collegamento', 'Open the link'),
  cancel: bi('Annulla', 'Cancel'),
  'read-the-it-notices': bi('Leggi gli avvisi dell’IT', 'Read the IT notices'),
  'check-the-verification-on-the-official': bi(
    'Controlla la verifica dal portale ufficiale',
    'Check the verification on the official portal'
  )
} as const;

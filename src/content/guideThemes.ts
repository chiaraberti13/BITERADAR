import { bi, type Localized } from '../types';

export interface GuideTheme {
  id: string;
  title: Localized;
  lead: Localized;
  slugs: readonly string[];
}

/** Guides grouped by what the reader is trying to do, not by how technical they are (the level filter does that). */
export const GUIDE_THEMES: readonly GuideTheme[] = [
  {
    id: 'everyday',
    title: bi('Le truffe di tutti i giorni', 'Everyday scams'),
    lead: bi(
      'SMS, chat, social, annunci, QR: i raggiri che incontri sul telefono.',
      'Texts, chats, social media, ads, QR codes: the tricks you meet on your phone.'
    ),
    slugs: [
      'what-is-phishing',
      'message-scam-field-guide',
      'sms-voice-and-messaging-scams',
      'whatsapp-and-messaging-app-scams',
      'delivery-bank-and-authority-messages',
      'social-media-and-marketplace-scams',
      'job-investment-and-romance-scams',
      'qr-codes-and-quishing',
      'fake-updates-and-malicious-downloads',
      'blackmail-money-mules-and-identity-theft',
      'ai-generated-phishing-and-deepfakes',
      'social-engineering'
    ]
  },
  {
    id: 'protect',
    title: bi('Proteggere te e gli altri', 'Protecting yourself and others'),
    lead: bi(
      'Password, codici, dispositivi e famiglia: le abitudini che riducono il rischio.',
      'Passwords, codes, devices and family: the habits that reduce risk.'
    ),
    slugs: [
      'protecting-family-and-colleagues',
      'passwords-and-mfa',
      'data-breaches-and-privacy',
      'sim-swap-and-account-takeover',
      'malware-and-device-hygiene'
    ]
  },
  {
    id: 'react',
    title: bi('Se è già successo', 'If it already happened'),
    lead: bi(
      'Che cosa fare dopo un clic, una risposta o un pagamento.',
      'What to do after a click, a reply or a payment.'
    ),
    slugs: ['i-clicked-what-now', 'incident-reporting']
  },
  {
    id: 'work',
    title: bi('Lavoro, pagamenti e aziende', 'Work, payments and businesses'),
    lead: bi(
      'Fatture, bonifici, PEC, accessi aziendali e marchi imitati.',
      'Invoices, transfers, certified mail, company logins and imitated brands.'
    ),
    slugs: [
      'payments',
      'pec-and-legal-notices',
      'oauth-and-cloud-phishing',
      'lookalike-domains-and-brand-impersonation'
    ]
  },
  {
    id: 'analyse',
    title: bi('Analizzare un’email (approfondimento)', 'Analysing an email (deep dive)'),
    lead: bi(
      'Intestazioni, autenticazione, allegati e casi da analista: per chi vuole capire come si dimostra un sospetto.',
      'Headers, authentication, attachments and analyst cases: for those who want to see how a suspicion is proven.'
    ),
    slugs: [
      'headers',
      'links-and-spoofing',
      'authentication',
      'forensic-triage',
      'attachment-and-container-analysis',
      'infrastructure-and-detection',
      'html-email-tracking-and-hidden-content',
      'from-alert-to-incident-soc-cases',
      'reconstructing-a-mail-incident'
    ]
  }
];

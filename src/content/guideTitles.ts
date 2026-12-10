import { bi, type Localized } from '../types';

/**
 * Guide titles only, so the Overview can link to guides without loading the whole corpus (`guides.json`,
 * ~340 KB) into the main chunk. `guideTitles.test.ts` keeps this list identical to the corpus.
 */
export const GUIDE_TITLES: Readonly<Record<string, Localized>> = {
  'what-is-phishing': bi('Che cos’è il phishing: esca, gancio e azione', 'What phishing is: bait, hook and action'),
  'message-scam-field-guide': bi(
    'Prontuario dei trucchi: esche tipiche per email, SMS e chat, e il controllo giusto per ciascuna',
    'Field guide to scams: typical lures for email, SMS and chat, and the right check for each'
  ),
  'sms-voice-and-messaging-scams': bi(
    'SMS, telefonate e messaggi: truffe senza intestazioni da leggere',
    'SMS, calls and messages: scams with no headers to read'
  ),
  'whatsapp-and-messaging-app-scams': bi(
    'Truffe su WhatsApp e app di messaggistica: i trucchi più usati e come reagire',
    'WhatsApp and messaging-app scams: the most common tricks and how to react'
  ),
  'delivery-bank-and-authority-messages': bi(
    'Pacco, banca, multa, rimborso: le false comunicazioni di corrieri, banche ed enti',
    'Parcel, bank, fine, refund: fake notices from couriers, banks and public bodies'
  ),
  'i-clicked-what-now': bi(
    'Ho cliccato: che cosa faccio, minuto per minuto?',
    'I clicked: what do I do, minute by minute?'
  ),
  'social-media-and-marketplace-scams': bi(
    'Social, messaggi privati e annunci: acquisti finti, profili clonati e premi che non esistono',
    'Social media, DMs and classifieds: fake purchases, cloned profiles and prizes that do not exist'
  ),
  'job-investment-and-romance-scams': bi(
    'Lavoro facile, investimenti miracolosi e finte relazioni: le truffe che costruiscono fiducia',
    'Easy jobs, miracle investments and fake relationships: scams that build trust'
  ),
  'protecting-family-and-colleagues': bi(
    'Proteggere chi ti sta vicino: famiglia, anziani, figli e colleghi',
    'Protecting those close to you: family, older relatives, children and colleagues'
  ),
  headers: bi(
    'Come leggere gli header originali e il percorso di consegna',
    'How to read original headers and the delivery path'
  ),
  'social-engineering': bi(
    'Ingegneria sociale, urgenza, OTP e phishing tramite QR (Quishing)',
    'Social engineering, urgency, OTP theft and QR-code phishing'
  ),
  'passwords-and-mfa': bi(
    'Credenziali, pagine di login clonate e difesa dai proxy AiTM',
    'Credentials, cloned login pages and defending against AiTM proxies'
  ),
  'incident-reporting': bi(
    'Cosa fare subito se hai cliccato, risposto o segnalato un’email sospetta',
    'What to do immediately if you clicked, replied or spotted a suspicious email'
  ),
  'links-and-spoofing': bi(
    'Link mascherati, domini lookalike (IDN) e metadati degli allegati',
    'Masked links, lookalike domains (IDN) and attachment metadata'
  ),
  payments: bi(
    'Verificare un cambio di IBAN e difendersi dalle frodi BEC',
    'Verifying a bank account change and defending against BEC'
  ),
  'pec-and-legal-notices': bi(
    'PEC, finte sanzioni fiscali e false fatture elettroniche',
    'Certified mail spoofing, fake tax penalties and fraudulent e-invoices'
  ),
  'oauth-and-cloud-phishing': bi(
    'Consent phishing (OAuth), documenti cloud condivisi e redirect legittimi',
    'OAuth consent phishing, shared cloud docs and abused open redirects'
  ),
  authentication: bi(
    'SPF, DKIM, DMARC, allineamento e ruolo di ARC',
    'SPF, DKIM, DMARC, alignment and the role of ARC'
  ),
  'forensic-triage': bi(
    'Triage forense, gestione sicura degli IOC e limiti del DNS',
    'Forensic triage, safe IOC handling and live DNS limits'
  ),
  'attachment-and-container-analysis': bi(
    'Analisi statica di PDF, macro Office, archivi, ISO/LNK e HTML smuggling',
    'Static triage of PDFs, Office macros, archives, ISO/LNK and HTML smuggling'
  ),
  'infrastructure-and-detection': bi(
    'Dalla singola email alla difesa organizzativa: BIMI, MTA-STS e detection SOC',
    'From single-email triage to org defense: BIMI, MTA-STS and SOC rules'
  ),
  'html-email-tracking-and-hidden-content': bi(
    'Email HTML: pixel di tracciamento, contenuto nascosto e immagini remote',
    'HTML email: tracking pixels, hidden content and remote images'
  ),
  'lookalike-domains-and-brand-impersonation': bi(
    'Domini simili: come si costruiscono e come si indagano',
    'Lookalike domains: how they are built and how to investigate them'
  ),
  'ai-generated-phishing-and-deepfakes': bi(
    'Phishing con l’IA e deepfake: che cosa cambia e che cosa no',
    'AI-generated phishing and deepfakes: what changes and what does not'
  ),
  'qr-codes-and-quishing': bi(
    'Codici QR: perché il quishing aggira i filtri e come difendersi',
    'QR codes: why quishing bypasses filters and how to defend'
  ),
  'fake-updates-and-malicious-downloads': bi(
    'Falsi aggiornamenti, “correggi l’errore” e allegati che chiedono di eseguire qualcosa',
    'Fake updates, “fix the error” prompts and attachments that ask you to run something'
  ),
  'data-breaches-and-privacy': bi(
    'Dati già trapelati: come alimentano il phishing e che cosa fare',
    'Leaked data: how it fuels phishing and what to do'
  ),
  'sim-swap-and-account-takeover': bi(
    'SIM swap e furto di account: come ti tolgono il numero, il codice e l’accesso',
    'SIM swap and account takeover: how your number, code and access are taken'
  ),
  'malware-and-device-hygiene': bi(
    'Virus, trojan, spyware: che cosa sono e come proteggere i tuoi dispositivi',
    'Viruses, trojans, spyware: what they are and how to protect your devices'
  ),
  'blackmail-money-mules-and-identity-theft': bi(
    'Ricatti online, prestanome e furto d’identità: riconoscerli e uscirne',
    'Online blackmail, money mules and identity theft: recognising them and getting out'
  ),
  'from-alert-to-incident-soc-cases': bi(
    'Dal segnale all’incidente: come ragiona un SOC, con due casi di lavoro',
    'From signal to incident: how a SOC reasons, with two workplace cases'
  ),
  'reconstructing-a-mail-incident': bi(
    'Ricostruire un incidente di posta: cronologia, evidenze e catena di custodia',
    'Reconstructing a mail incident: timeline, evidence and chain of custody'
  )
};

import { bi, type Localized } from '../types';

/**
 * Bilingual glossary of the email-forensics vocabulary used across guides, simulations and the analyzer.
 * `core` terms also appear as inline tooltips in the analyzer. Every term points to the guide that
 * teaches it (checked by a unit test against `guides.json`). Definitions describe what the signal
 * is and what it does NOT prove.
 */
export interface GlossaryTerm {
  id: string;
  term: string;
  /** Expanded name, when the term is an acronym. */
  name?: string;
  definition: Localized;
  /** Slug of the guide that teaches the term. */
  guide: string;
  /** Overrides the level of the guide that teaches the term (a basic word can live in an advanced guide). */
  level?: 'base' | 'intermediate' | 'advanced';
  core?: boolean;
  /** What the term is easily confused with, and how it differs. */
  differs?: Localized;
  /** Ids of closely related terms. */
  related?: string[];
}

export const GLOSSARY_TERMS: readonly GlossaryTerm[] = [
  {
    id: 'spf',
    term: 'SPF',
    name: 'Sender Policy Framework',
    core: true,
    guide: 'authentication',
    definition: bi(
      'Il dominio di trasporto autorizza questo server? Un record DNS elenca i server che possono inviare per il dominio usato nella transazione SMTP (MAIL FROM/HELO); non autentica l’indirizzo From che vede l’utente.',
      'Does the transport domain authorize this server? A DNS record lists the servers allowed to send for the domain used in the SMTP transaction (MAIL FROM/HELO); it does not authenticate the From address the user sees.'
    )
  },
  {
    id: 'dkim',
    term: 'DKIM',
    name: 'DomainKeys Identified Mail',
    core: true,
    guide: 'authentication',
    definition: bi(
      'La firma del dominio copre le parti verificate del messaggio? Una firma crittografica è verificata con una chiave pubblica nel DNS; protegge le parti firmate ma non garantisce che il mittente visibile sia onesto.',
      'Does the domain signature cover the verified parts of this message? A cryptographic signature is verified with a public key in the DNS; it protects the signed parts but does not guarantee that the visible sender is honest.'
    )
  },
  {
    id: 'dmarc',
    term: 'DMARC',
    name: 'Domain-based Message Authentication, Reporting and Conformance',
    core: true,
    guide: 'authentication',
    definition: bi(
      'Il dominio visibile è allineato con un’identità che ha superato SPF o DKIM? Una policy del dominio indica come trattare i messaggi che falliscono (nessuna azione, quarantena, rifiuto) e abilita i report.',
      'Does the visible domain align with an identity that passed SPF or DKIM? A domain policy says how to treat messages that fail (none, quarantine, reject) and enables reporting.'
    )
  },
  {
    id: 'ioc',
    term: 'IOC',
    name: 'Indicator of Compromise',
    core: true,
    guide: 'infrastructure-and-detection',
    definition: bi(
      'Dominio, indirizzo IP o hash da interpretare nel contesto: un indicatore non è una prova di colpevolezza.',
      'A domain, IP or hash to interpret in context: an indicator is not proof of guilt.'
    )
  },
  {
    id: 'alignment',
    term: 'Alignment',
    guide: 'authentication',
    definition: bi(
      'Corrispondenza tra il dominio dell’header From e il dominio autenticato da SPF o DKIM. Senza allineamento un «pass» non dice nulla sull’identità visibile.',
      'Match between the domain of the From header and the domain authenticated by SPF or DKIM. Without alignment a “pass” says nothing about the visible identity.'
    )
  },
  {
    id: 'arc',
    term: 'ARC',
    name: 'Authenticated Received Chain',
    guide: 'authentication',
    definition: bi(
      'Conserva i risultati di autenticazione attraverso inoltri e mailing list, che possono rompere SPF. È un’informazione in più, non una prova da sola.',
      'Preserves authentication results across forwarders and mailing lists, which can break SPF. It is extra information, not proof on its own.'
    )
  },
  {
    id: 'envelope-from',
    term: 'Envelope-From',
    guide: 'headers',
    definition: bi(
      'Indirizzo di ritorno della transazione SMTP (MAIL FROM, registrato come Return-Path). Può differire dal From visibile ed è il dominio che SPF controlla.',
      'Return address of the SMTP transaction (MAIL FROM, recorded as Return-Path). It can differ from the visible From and is the domain SPF checks.'
    )
  },
  {
    id: 'received',
    term: 'Received',
    guide: 'headers',
    definition: bi(
      'Header aggiunto da ogni server che prende in carico il messaggio. Solo quelli aggiunti dai tuoi server o dal tuo provider sono affidabili: i più vecchi possono essere scritti dal mittente.',
      'Header added by every server that takes the message in. Only those added by your own servers or provider are reliable: the older ones can be written by the sender.'
    )
  },
  {
    id: 'mx',
    term: 'MX',
    name: 'Mail Exchanger',
    guide: 'authentication',
    definition: bi(
      'Record DNS che indica quali server ricevono la posta di un dominio.',
      'DNS record that says which servers receive a domain’s mail.'
    )
  },
  {
    id: 'txt',
    term: 'TXT',
    name: 'DNS text record',
    guide: 'authentication',
    definition: bi(
      'Record DNS di testo libero, usato per pubblicare le policy SPF, le chiavi DKIM e la policy DMARC.',
      'Free-text DNS record, used to publish SPF policies, DKIM keys and the DMARC policy.'
    )
  },
  {
    id: 'bec',
    term: 'BEC',
    name: 'Business Email Compromise',
    guide: 'payments',
    definition: bi(
      'Frode in cui si impersona o si compromette un account per ottenere pagamenti o dati. Spesso non ha link né allegati: si riconosce dal contesto e si verifica fuori banda.',
      'Fraud in which an account is impersonated or compromised to obtain payments or data. It often has no links or attachments: it is recognised from context and verified out of band.'
    )
  },
  {
    id: 'display-name',
    term: 'Display name spoofing',
    guide: 'social-engineering',
    definition: bi(
      'Il nome mostrato imita una persona o un’azienda mentre l’indirizzo è diverso. Il nome visualizzato non è mai un’identità verificata.',
      'The displayed name imitates a person or company while the address is different. The display name is never a verified identity.'
    )
  },
  {
    id: 'punycode',
    term: 'Punycode',
    guide: 'lookalike-domains-and-brand-impersonation',
    definition: bi(
      'Forma ASCII (xn--) dei nomi di dominio internazionalizzati. Decodificarla aiuta a scoprire caratteri simili ma di alfabeti diversi.',
      'ASCII form (xn--) of internationalized domain names. Decoding it helps reveal look-alike characters from different scripts.'
    )
  },
  {
    id: 'homograph',
    term: 'Homograph',
    guide: 'lookalike-domains-and-brand-impersonation',
    definition: bi(
      'Dominio che usa caratteri visivamente simili di alfabeti diversi per sembrare un altro. Si valuta decodificando e confrontando, non aprendo il link.',
      'Domain that uses visually similar characters from different scripts to look like another one. It is assessed by decoding and comparing, not by opening the link.'
    )
  },
  {
    id: 'defanging',
    term: 'Defanging',
    guide: 'forensic-triage',
    definition: bi(
      'Rendere inerte un indicatore (per esempio hxxp e [.]) in modo che non si possa cliccare per errore.',
      'Making an indicator inert (for example hxxp and [.]) so it cannot be clicked by mistake.'
    )
  },
  {
    id: 'quishing',
    term: 'Quishing',
    guide: 'qr-codes-and-quishing',
    definition: bi(
      'Phishing tramite codice QR: la destinazione non è leggibile a occhio. Si decodifica in un ambiente controllato e si valuta l’URL senza aprirlo.',
      'Phishing through a QR code: the destination is not readable by eye. It is decoded in a controlled environment and the URL is assessed without opening it.'
    )
  },
  {
    id: 'false-positive',
    term: 'Falso positivo / False positive',
    guide: 'forensic-triage',
    definition: bi(
      'Segnale che sembra malevolo ma ha una spiegazione legittima, per esempio un inoltro che rompe SPF. Ogni regola di BiteRadar elenca le spiegazioni legittime.',
      'A signal that looks malicious but has a legitimate explanation, for example a forwarder that breaks SPF. Every BiteRadar rule lists its legitimate explanations.'
    )
  },
  {
    id: 'insufficient-data',
    term: 'Dati insufficienti / Insufficient data',
    guide: 'forensic-triage',
    definition: bi(
      'Esito corretto quando mancano le evidenze per decidere. «Nessun segnale evidente» non significa «messaggio sicuro».',
      'The correct outcome when evidence is missing. “No evident signal” does not mean “message is safe”.'
    )
  },
  {
    id: 'dmarc-enforcement',
    term: 'DMARC enforcement (p=quarantine/reject)',
    guide: 'infrastructure-and-detection',
    definition: bi(
      'La policy DMARC che chiede ai riceventi di mettere in quarantena o respingere le email non allineate. Si raggiunge partendo da p=none e usando i report aggregati (rua) per inventariare i mittenti legittimi prima di irrigidire la regola.',
      'The DMARC policy asking receivers to quarantine or reject unaligned mail. It is reached starting from p=none and using aggregate (rua) reports to inventory legitimate senders before tightening the rule.'
    )
  },
  {
    id: 'mta-sts',
    term: 'MTA-STS',
    name: 'SMTP MTA Strict Transport Security',
    guide: 'infrastructure-and-detection',
    definition: bi(
      'Policy pubblicata dal dominio che impone ai server mittenti un trasporto SMTP cifrato e autenticato verso di esso. Protegge il transito, non l’identità del mittente visibile né i domini simili.',
      'A domain-published policy requiring sending servers to use encrypted, authenticated SMTP transport toward it. It protects transit, not the visible sender’s identity or lookalike domains.'
    )
  },
  {
    id: 'tls-rpt',
    term: 'TLS-RPT',
    name: 'SMTP TLS Reporting',
    guide: 'infrastructure-and-detection',
    definition: bi(
      'Record DNS che fa inviare al dominio report sui fallimenti di cifratura del trasporto SMTP. Rende visibili i problemi di consegna cifrata, così MTA-STS non resta una policy senza riscontro.',
      'A DNS record that has the domain receive reports on SMTP transport encryption failures. It makes encrypted-delivery problems visible, so MTA-STS is not a policy without feedback.'
    )
  },
  {
    id: 'bimi',
    term: 'BIMI',
    name: 'Brand Indicators for Message Identification',
    guide: 'infrastructure-and-detection',
    definition: bi(
      'Standard che mostra il logo del marchio accanto ai messaggi, ma solo quando il dominio è già in enforcement DMARC. È un segnale visivo, non un controllo di autenticazione: da solo non ferma lo spoofing.',
      'A standard that shows the brand logo next to messages, but only when the domain is already at DMARC enforcement. It is a visual signal, not an authentication control: on its own it does not stop spoofing.'
    )
  },
  {
    id: 'detection-rule',
    term: 'Regola di detection / Detection rule',
    guide: 'infrastructure-and-detection',
    definition: bi(
      'Regola SOC che segnala messaggi sospetti. Una regola affidabile correla più segnali anziché singole parole chiave, ed è misurata sui falsi positivi con un campione etichettato.',
      'A SOC rule that flags suspicious messages. A reliable rule correlates several signals instead of single keywords, and is measured for false positives against a labeled sample.'
    )
  },
  {
    id: 'phishing',
    term: 'Phishing',
    guide: 'what-is-phishing',
    definition: bi(
      'Messaggio che finge di venire da una fonte fidata per spingerti a cliccare, pagare o rivelare dati. È la categoria generale: cambia il canale, non l’idea.',
      'A message pretending to come from a trusted source to push you to click, pay or reveal data. It is the general category: the channel changes, not the idea.'
    ),
    differs: bi(
      'Smishing (SMS), vishing (voce) e quishing (QR) sono phishing con un canale diverso; spear phishing e whaling sono phishing mirato.',
      'Smishing (SMS), vishing (voice) and quishing (QR) are phishing over a different channel; spear phishing and whaling are targeted phishing.'
    ),
    related: ['smishing', 'vishing', 'quishing', 'spear-phishing', 'spoofing']
  },
  {
    id: 'smishing',
    term: 'Smishing',
    name: 'SMS phishing',
    guide: 'sms-voice-and-messaging-scams',
    definition: bi(
      'Phishing via SMS o app di messaggistica: pacco in giacenza, banca, multa. Il testo breve nasconde i segnali che un’email mostra negli header.',
      'Phishing through SMS or messaging apps: held parcel, bank, fine. The short text hides the signals an email shows in its headers.'
    ),
    differs: bi(
      'Come il phishing ma su SMS; il vishing usa la voce. Il numero mittente può essere falsificato.',
      'Like phishing but over SMS; vishing uses voice. The sender number can be spoofed.'
    ),
    related: ['phishing', 'vishing']
  },
  {
    id: 'vishing',
    term: 'Vishing',
    name: 'Voice phishing',
    guide: 'sms-voice-and-messaging-scams',
    definition: bi(
      'Truffa telefonica in cui chi chiama finge di essere banca, assistenza o autorità e usa urgenza e autorità per ottenere codici, pagamenti o accessi.',
      'A phone scam in which the caller pretends to be a bank, support or an authority and uses urgency and authority to obtain codes, payments or access.'
    ),
    differs: bi(
      'Non si risolve guardando il numero: l’identificativo di chiamata si può falsificare. Si verifica richiamando un numero già noto.',
      'It cannot be solved by looking at the number: caller ID can be spoofed. Verify by calling back a number you already know.'
    ),
    related: ['smishing', 'out-of-band', 'toad']
  },
  {
    id: 'spear-phishing',
    term: 'Spear phishing',
    guide: 'what-is-phishing',
    definition: bi(
      'Phishing costruito su una persona o un piccolo gruppo con informazioni reali (ruolo, colleghi, progetti). È più credibile e più raro di quello di massa.',
      'Phishing built on one person or a small group with real information (role, colleagues, projects). It is more believable and rarer than mass phishing.'
    ),
    differs: bi(
      'Il phishing di massa è generico; il whaling è spear phishing contro dirigenti.',
      'Mass phishing is generic; whaling is spear phishing against executives.'
    ),
    related: ['phishing', 'whaling']
  },
  {
    id: 'whaling',
    term: 'Whaling',
    guide: 'what-is-phishing',
    definition: bi(
      'Spear phishing rivolto a dirigenti o a chi autorizza pagamenti: il danno possibile è più alto, quindi l’attaccante investe più tempo.',
      'Spear phishing aimed at executives or people who authorize payments: the possible damage is higher, so the attacker invests more time.'
    ),
    related: ['spear-phishing', 'bec']
  },
  {
    id: 'clone-phishing',
    term: 'Clone phishing',
    guide: 'what-is-phishing',
    definition: bi(
      'L’attaccante copia un messaggio vero già ricevuto, sostituisce un link o un allegato e lo rinvia da un indirizzo simile dicendo «rinvio la versione corretta».',
      'The attacker copies a genuine message you already received, swaps a link or attachment and resends it from a similar address saying “here is the corrected version”.'
    ),
    related: ['thread-hijacking']
  },
  {
    id: 'pharming',
    term: 'Pharming',
    guide: 'what-is-phishing',
    definition: bi(
      'Reindirizzamento a un sito falso anche digitando l’indirizzo giusto, per esempio alterando DNS o file hosts. Lo contrastano HTTPS corretto e DNS affidabili.',
      'Redirection to a fake site even when typing the right address, for example by tampering with DNS or the hosts file. Correct HTTPS and trustworthy DNS counter it.'
    ),
    differs: bi(
      'Nel phishing sei tu a seguire un’esca; nel pharming l’inganno è nella risoluzione dell’indirizzo.',
      'In phishing you follow a lure; in pharming the deception is in address resolution.'
    ),
    related: ['phishing']
  },
  {
    id: 'social-engineering',
    term: 'Social engineering',
    guide: 'social-engineering',
    definition: bi(
      'Manipolazione di una persona, non di un sistema, per farle compiere un’azione o rivelare un’informazione: fiducia, autorità, urgenza, paura, curiosità.',
      'Manipulation of a person, not of a system, to make them take an action or reveal information: trust, authority, urgency, fear, curiosity.'
    ),
    differs: bi(
      'Il phishing è una tecnica di social engineering via messaggio; il pretexting costruisce lo scenario che la rende credibile.',
      'Phishing is a social engineering technique delivered by message; pretexting builds the scenario that makes it believable.'
    ),
    related: ['phishing', 'pretexting', 'impersonation']
  },
  {
    id: 'pretexting',
    term: 'Pretexting',
    guide: 'social-engineering',
    definition: bi(
      'Costruzione di uno scenario plausibile (supporto IT, HR, corriere) per giustificare una richiesta anomala.',
      'Crafting a plausible narrative (IT support, HR, courier) to justify an unusual request.'
    ),
    related: ['social-engineering', 'impersonation']
  },
  {
    id: 'impersonation',
    term: 'Impersonificazione',
    name: 'Impersonation',
    guide: 'lookalike-domains-and-brand-impersonation',
    definition: bi(
      'Fingersi una persona o un marchio noto (un parente, un collega, una banca) con nome, foto, tono o dominio simile.',
      'Pretending to be a known person or brand (a relative, a colleague, a bank) with a similar name, photo, tone or domain.'
    ),
    differs: bi(
      'Lo spoofing falsifica un identificativo tecnico; l’impersonificazione è l’inganno sull’identità, con o senza falsificazione tecnica.',
      'Spoofing falsifies a technical identifier; impersonation is the deception about identity, with or without technical falsification.'
    ),
    related: ['spoofing', 'display-name', 'lookalike-domain']
  },
  {
    id: 'spoofing',
    term: 'Spoofing',
    guide: 'authentication',
    definition: bi(
      'Falsificazione di un identificativo (indirizzo From, numero di telefono, nome visualizzato) perché sembri di un altro.',
      'Falsifying an identifier (From address, phone number, display name) so it looks like someone else’s.'
    ),
    differs: bi(
      'Lo spoofing è la tecnica, il phishing è la truffa che spesso la usa. SPF, DKIM e DMARC ne riducono una parte, non l’impersonificazione in generale.',
      'Spoofing is the technique, phishing is the scam that often uses it. SPF, DKIM and DMARC reduce part of it, not impersonation in general.'
    ),
    related: ['impersonation', 'dmarc', 'display-name']
  },
  {
    id: 'lookalike-domain',
    term: 'Dominio simile',
    name: 'Lookalike domain (typosquatting)',
    guide: 'lookalike-domains-and-brand-impersonation',
    definition: bi(
      'Dominio che somiglia a un altro per un carattere cambiato, aggiunto o scambiato (typosquatting) o per caratteri visivamente affini.',
      'A domain that resembles another through a changed, added or swapped character (typosquatting) or visually similar characters.'
    ),
    differs: bi(
      'L’omografo usa caratteri Unicode simili; il typosquatting sfrutta errori di battitura.',
      'A homograph uses similar Unicode characters; typosquatting exploits typing errors.'
    ),
    related: ['homograph', 'punycode']
  },
  {
    id: 'malware',
    term: 'Malware',
    name: 'Malicious software',
    guide: 'fake-updates-and-malicious-downloads',
    definition: bi(
      'Software creato per danneggiare, spiare o prendere il controllo di un dispositivo. Arriva spesso da un allegato, un download o un falso aggiornamento.',
      'Software built to damage, spy on or take control of a device. It often arrives through an attachment, a download or a fake update.'
    ),
    differs: bi(
      'Il ransomware è un tipo di malware che blocca i dati e chiede un riscatto.',
      'Ransomware is a type of malware that locks data and demands a ransom.'
    ),
    related: ['ransomware', 'macro']
  },
  {
    id: 'ransomware',
    term: 'Ransomware',
    guide: 'fake-updates-and-malicious-downloads',
    definition: bi(
      'Malware che cifra i dati o blocca l’accesso e chiede un pagamento. Le copie di sicurezza offline e un rapido isolamento riducono il danno.',
      'Malware that encrypts data or blocks access and demands payment. Offline backups and quick isolation reduce the damage.'
    ),
    related: ['malware']
  },
  {
    id: 'macro',
    term: 'Macro',
    guide: 'attachment-and-container-analysis',
    definition: bi(
      'Piccolo programma incorporato in un documento (per esempio un foglio di calcolo). «Abilita contenuto» lo esegue: è un’azione da evitare se non si è certi della fonte.',
      'A small program embedded in a document (for example a spreadsheet). “Enable content” runs it: an action to avoid unless the source is certain.'
    ),
    differs: bi(
      'Una fonte nota non basta: una casella compromessa spedisce allegati credibili.',
      'A known source is not enough: a compromised mailbox sends credible attachments.'
    ),
    related: ['malware']
  },
  {
    id: 'sandbox',
    term: 'Sandbox',
    guide: 'attachment-and-container-analysis',
    definition: bi(
      'Ambiente isolato dove si osserva un file o un link senza rischi per il sistema reale. Non è infallibile: alcuni codici riconoscono l’isolamento.',
      'An isolated environment where a file or link is observed without risk to the real system. It is not infallible: some code recognizes the isolation.'
    ),
    related: ['malware', 'hash']
  },
  {
    id: 'hash',
    term: 'Hash',
    name: 'Cryptographic hash',
    guide: 'attachment-and-container-analysis',
    definition: bi(
      'Impronta di un file calcolata con una funzione unidirezionale: due file uguali danno lo stesso valore. Serve a riconoscere un file noto, non a dire se è sicuro.',
      'A file fingerprint computed with a one-way function: identical files give the same value. It identifies a known file, not whether it is safe.'
    ),
    related: ['ioc', 'sandbox']
  },
  {
    id: 'mfa',
    term: 'MFA',
    name: 'Multi-Factor Authentication',
    guide: 'passwords-and-mfa',
    definition: bi(
      'Accesso che richiede più di un elemento (qualcosa che sai, hai, sei). Riduce il rischio di una password rubata, ma non elimina l’inganno su chi approva l’accesso.',
      'Sign-in that requires more than one element (something you know, have, are). It reduces the risk of a stolen password, but does not remove deception about who approves the access.'
    ),
    differs: bi(
      'L’OTP è uno dei modi di fornire il secondo fattore; non tutta l’MFA è uguale in resistenza al phishing.',
      'An OTP is one way to provide the second factor; not all MFA is equally phishing-resistant.'
    ),
    related: ['otp', 'mfa-fatigue']
  },
  {
    id: 'otp',
    term: 'OTP',
    name: 'One-Time Password',
    guide: 'passwords-and-mfa',
    definition: bi(
      'Codice valido una sola volta e per poco tempo. Non va mai comunicato a nessuno: chi lo chiede sta quasi sempre accedendo al tuo posto.',
      'A code valid once and for a short time. It must never be given to anyone: whoever asks is almost always signing in instead of you.'
    ),
    differs: bi(
      'Un OTP non richiesto indica che qualcuno sta provando ad accedere: è un segnale, non un errore da ignorare.',
      'An unrequested OTP means someone is trying to sign in: it is a signal, not an error to ignore.'
    ),
    related: ['mfa', 'account-takeover']
  },
  {
    id: 'mfa-fatigue',
    term: 'MFA fatigue',
    guide: 'social-engineering',
    definition: bi(
      'Notifiche di approvazione ripetute o telefonate di pressione per farti approvare un accesso o leggere un codice. Si risponde rifiutando e cambiando la password.',
      'Repeated approval prompts or pressure calls to make you approve an access or read out a code. The answer is to refuse and change the password.'
    ),
    related: ['mfa', 'otp']
  },
  {
    id: 'credential-stuffing',
    term: 'Credential stuffing',
    guide: 'data-breaches-and-privacy',
    definition: bi(
      'Prova automatica di credenziali rubate in una violazione su altri servizi, sfruttando il riuso delle password. Password uniche e MFA lo contrastano.',
      'Automated attempts of credentials stolen in one breach against other services, exploiting password reuse. Unique passwords and MFA counter it.'
    ),
    related: ['data-breach', 'account-takeover']
  },
  {
    id: 'data-breach',
    term: 'Violazione dei dati',
    name: 'Data breach',
    guide: 'data-breaches-and-privacy',
    definition: bi(
      'Accesso o divulgazione non autorizzata di dati. Per la persona significa credenziali e informazioni personali che possono alimentare phishing e furti d’identità.',
      'Unauthorized access to or disclosure of data. For the person it means credentials and personal information that can fuel phishing and identity theft.'
    ),
    related: ['credential-stuffing']
  },
  {
    id: 'account-takeover',
    term: 'Account takeover',
    name: 'Account takeover (ATO)',
    guide: 'sim-swap-and-account-takeover',
    definition: bi(
      'Un attaccante prende il controllo di un tuo account con password rubate, codici carpiti o recupero dell’account. Segnali: accessi non tuoi, impostazioni cambiate.',
      'An attacker takes control of one of your accounts through stolen passwords, captured codes or account recovery. Signals: sign-ins not yours, changed settings.'
    ),
    related: ['sim-swap', 'otp']
  },
  {
    id: 'sim-swap',
    term: 'SIM swap',
    guide: 'sim-swap-and-account-takeover',
    definition: bi(
      'Trasferimento del tuo numero su una SIM dell’attaccante, che riceve così SMS e codici. Segnale tipico: il telefono perde improvvisamente la rete.',
      'Transfer of your number to an attacker’s SIM, which then receives your SMS and codes. Typical signal: the phone suddenly loses signal.'
    ),
    related: ['account-takeover', 'otp']
  },
  {
    id: 'romance-scam',
    term: 'Truffa romantica',
    name: 'Romance scam',
    guide: 'job-investment-and-romance-scams',
    definition: bi(
      'Relazione costruita a distanza per ottenere denaro o dati. Le richieste crescono con la fiducia: prima piccole, poi urgenti, sempre senza incontrarsi.',
      'A relationship built at a distance to obtain money or data. Requests grow with trust: small first, then urgent, always without meeting.'
    ),
    differs: bi(
      'Si distingue da un’amicizia online perché prima o poi arriva una richiesta di denaro con una scusa; si verifica con una videochiamata e un controllo indipendente.',
      'It differs from an online friendship because a money request with an excuse eventually comes; verify with a video call and an independent check.'
    ),
    related: ['investment-scam', 'impersonation']
  },
  {
    id: 'investment-scam',
    term: 'Truffa d’investimento',
    name: 'Investment scam',
    guide: 'job-investment-and-romance-scams',
    definition: bi(
      'Promessa di guadagni alti e sicuri su una piattaforma finta. All’inizio mostra profitti simulati per spingere a versare di più.',
      'A promise of high, safe returns on a fake platform. It first shows simulated profits to push you to deposit more.'
    ),
    related: ['romance-scam']
  },
  {
    id: 'marketplace-scam',
    term: 'Truffa sui marketplace',
    name: 'Marketplace scam',
    guide: 'social-media-and-marketplace-scams',
    definition: bi(
      'Venditore o acquirente falso su una piattaforma di compravendita: prezzi troppo bassi, pressione, richieste di uscire dalla piattaforma.',
      'A fake seller or buyer on a trading platform: prices too low, pressure, requests to leave the platform.'
    ),
    related: ['off-platform-payment']
  },
  {
    id: 'off-platform-payment',
    term: 'Pagamento fuori piattaforma',
    name: 'Off-platform payment',
    guide: 'social-media-and-marketplace-scams',
    definition: bi(
      'Richiesta di pagare con bonifico o collegamento esterno anziché con lo strumento protetto dell’app. Fa perdere le tutele della piattaforma.',
      'A request to pay by transfer or an external link instead of the app’s protected tool. It loses the platform’s protections.'
    ),
    related: ['marketplace-scam', 'out-of-band']
  },
  {
    id: 'deepfake',
    term: 'Deepfake',
    guide: 'ai-generated-phishing-and-deepfakes',
    definition: bi(
      'Immagine, video o voce generati o alterati con l’intelligenza artificiale per imitare una persona. Una voce o un volto convincenti non provano l’identità.',
      'Image, video or voice generated or altered with artificial intelligence to imitate a person. A convincing voice or face does not prove identity.'
    ),
    differs: bi('Il voice cloning è un deepfake della sola voce.', 'Voice cloning is a deepfake of the voice alone.'),
    related: ['voice-cloning']
  },
  {
    id: 'voice-cloning',
    term: 'Clonazione vocale',
    name: 'Voice cloning',
    guide: 'ai-generated-phishing-and-deepfakes',
    definition: bi(
      'Imitazione della voce di una persona a partire da pochi secondi di audio. Si contrasta con una parola concordata e richiamando un numero noto.',
      'Imitation of a person’s voice from a few seconds of audio. It is countered with an agreed word and by calling a known number.'
    ),
    related: ['deepfake', 'vishing']
  },
  {
    id: 'out-of-band',
    term: 'Verifica fuori banda',
    name: 'Out-of-band verification',
    guide: 'message-scam-field-guide',
    definition: bi(
      'Controllo fatto su un canale scelto da te e già noto, diverso da quello usato da chi scrive. Rispondere al messaggio stesso non è una verifica indipendente.',
      'A check made through a channel you chose and already know, different from the one used by the writer. Replying to the message itself is not independent verification.'
    ),
    related: ['bec', 'vishing']
  },
  {
    id: 'toad',
    term: 'TOAD',
    name: 'Telephone-Oriented Attack Delivery',
    guide: 'social-engineering',
    definition: bi(
      'Email senza link né allegati che spinge a telefonare a un numero (una «fattura», un «rinnovo»). La telefonata aggira i filtri e guida la vittima a installare accesso remoto.',
      'An email with no link or attachment pushing you to phone a number (an “invoice”, a “renewal”). The call bypasses filters and walks the victim into installing remote access.'
    ),
    related: ['vishing']
  },
  {
    id: 'thread-hijacking',
    term: 'Thread hijacking',
    guide: 'social-engineering',
    definition: bi(
      'Risposta dell’attaccante dentro una conversazione reale, di solito da una casella compromessa. «È nel thread» non prova nulla.',
      'An attacker’s reply inside a real conversation, usually from a compromised mailbox. “It is in the thread” proves nothing.'
    ),
    related: ['clone-phishing', 'bec']
  },
  {
    id: 'url-shortener',
    term: 'Accorciatore di URL',
    name: 'URL shortener',
    guide: 'links-and-spoofing',
    definition: bi(
      'Servizio che sostituisce un indirizzo lungo con uno breve. Nasconde la destinazione: si espande in un ambiente controllato prima di valutarlo.',
      'A service that replaces a long address with a short one. It hides the destination: expand it in a controlled environment before assessing it.'
    ),
    related: ['punycode']
  },
  {
    id: 'tracking-pixel',
    term: 'Pixel di tracciamento',
    name: 'Tracking pixel',
    guide: 'html-email-tracking-and-hidden-content',
    definition: bi(
      'Immagine invisibile in un’email che segnala all’invio quando e dove l’hai aperta. Non è pericolosa per sé, ma rivela che l’indirizzo è attivo.',
      'An invisible image in an email that tells the sender when and where you opened it. It is not dangerous by itself, but reveals the address is active.'
    )
  },
  {
    id: 'oauth',
    term: 'OAuth',
    name: 'Open Authorization',
    guide: 'oauth-and-cloud-phishing',
    definition: bi(
      'Standard con cui autorizzi un’app ad agire sul tuo account senza dargli la password. Un’app malevola può chiedere permessi ampi: leggi cosa autorizzi.',
      'A standard through which you authorize an app to act on your account without giving it the password. A malicious app can ask for broad permissions: read what you authorize.'
    )
  },
  {
    id: 'pec',
    term: 'PEC',
    name: 'Posta Elettronica Certificata',
    guide: 'pec-and-legal-notices',
    definition: bi(
      'Posta elettronica con valore legale in Italia: certifica invio e consegna. Certifica il percorso, non la sincerità del contenuto: esistono phishing ricevuti via PEC.',
      'Email with legal value in Italy: it certifies sending and delivery. It certifies the path, not the honesty of the content: phishing exists via PEC.'
    )
  },
  {
    id: 'siem',
    term: 'SIEM',
    name: 'Security Information and Event Management',
    guide: 'infrastructure-and-detection',
    definition: bi(
      'Sistema che raccoglie log e eventi di sicurezza e permette query e correlazione. L’analista lo interroga per ricostruire cosa è successo.',
      'A system that gathers security logs and events and allows queries and correlation. The analyst queries it to reconstruct what happened.'
    ),
    related: ['soc']
  },
  {
    id: 'soc',
    term: 'SOC',
    name: 'Security Operations Center',
    guide: 'infrastructure-and-detection',
    definition: bi(
      'Gruppo che monitora, analizza e risponde agli eventi di sicurezza. Lavora con ticket, strumenti di analisi e playbook.',
      'A team that monitors, analyzes and responds to security events. It works with tickets, analysis tools and playbooks.'
    ),
    related: ['siem', 'triage']
  },
  {
    id: 'triage',
    term: 'Triage',
    guide: 'forensic-triage',
    definition: bi(
      'Prima valutazione di una segnalazione per decidere gravità e priorità. Distingue ciò che si osserva da ciò che si suppone e dichiara cosa manca.',
      'First assessment of a report to decide severity and priority. It separates what is observed from what is assumed and states what is missing.'
    ),
    related: ['soc', 'false-positive']
  },
  {
    id: 'false-negative',
    term: 'Falso negativo',
    guide: 'forensic-triage',
    definition: bi(
      'Minaccia reale che i controlli non segnalano. Per questo l’assenza di segnali non dimostra che un messaggio sia sicuro.',
      'A real threat that the checks do not flag. That is why the absence of signals does not prove a message is safe.'
    ),
    differs: bi(
      'Il falso positivo segnala come sospetto qualcosa di legittimo; il falso negativo lascia passare qualcosa di malevolo.',
      'A false positive flags something legitimate as suspicious; a false negative lets something malicious through.'
    ),
    related: ['false-positive', 'insufficient-data']
  },
  {
    id: 'threat-intelligence',
    term: 'Threat intelligence',
    guide: 'infrastructure-and-detection',
    definition: bi(
      'Informazioni sulle minacce (indicatori, tecniche, campagne) usate per dare contesto a ciò che si osserva. Un indicatore noto è un indizio, non un verdetto.',
      'Information about threats (indicators, techniques, campaigns) used to give context to what is observed. A known indicator is a lead, not a verdict.'
    ),
    related: ['ioc']
  },
  {
    id: 'playbook',
    term: 'Playbook',
    guide: 'incident-reporting',
    definition: bi(
      'Procedura scritta che guida la risposta a un tipo di incidente: chi fa cosa, in che ordine, quando si escala. Riduce l’improvvisazione sotto pressione.',
      'A written procedure that guides the response to a type of incident: who does what, in which order, when to escalate. It reduces improvisation under pressure.'
    ),
    related: ['soc', 'triage']
  },
  {
    id: 'supplier-fraud',
    term: 'Frode del falso fornitore',
    name: 'Invoice redirection fraud',
    guide: 'payments',
    definition: bi(
      'Un’email che sembra di un fornitore abituale chiede di pagare una fattura su un nuovo IBAN. Il pagamento va a chi ha scritto, non al fornitore: si ferma con una chiamata al numero che avevi già.',
      'An email that looks like a regular supplier asks you to pay an invoice to a new IBAN. The payment goes to the writer, not the supplier: it is stopped with a call to the number you already had.'
    ),
    differs: bi(
      'Il BEC è la famiglia (compromissione di email aziendali); questa è la variante sui pagamenti ai fornitori.',
      'BEC is the family (business email compromise); this is the variant aimed at supplier payments.'
    ),
    related: ['bec', 'out-of-band']
  },
  {
    id: 'reply-to',
    term: 'Reply-To',
    name: 'Indirizzo di risposta',
    guide: 'headers',
    definition: bi(
      'Indirizzo a cui vanno le risposte, che può essere diverso da quello di chi scrive. Un Reply-To su un servizio diverso è un indizio, non una prova: esiste anche per usi legittimi.',
      'The address replies go to, which may differ from the writer’s own. A Reply-To on a different service is a lead, not proof: it also exists for legitimate uses.'
    ),
    related: ['display-name', 'envelope-from']
  },
  {
    id: 'double-extension',
    term: 'Doppia estensione',
    name: 'Double extension',
    guide: 'attachment-and-container-analysis',
    definition: bi(
      'Un file chiamato «fattura.pdf.html» sembra un PDF ma è una pagina web. Conta il tipo reale del file, non il nome che vedi.',
      'A file named “invoice.pdf.html” looks like a PDF but is a web page. What counts is the file’s real type, not the name you see.'
    ),
    related: ['macro', 'sandbox']
  },
  {
    id: 'domain-age',
    term: 'Età del dominio',
    name: 'Domain age',
    guide: 'lookalike-domains-and-brand-impersonation',
    definition: bi(
      'Da quanto tempo un dominio è registrato. Un dominio nato da pochi giorni che imita un fornitore è un indizio forte; uno vecchio non basta a fidarsi.',
      'How long a domain has been registered. A days-old domain imitating a supplier is a strong lead; an old one is not enough to trust.'
    ),
    related: ['lookalike-domain', 'spoofing']
  },
  {
    id: 'url',
    term: 'URL',
    name: 'Uniform Resource Locator',
    guide: 'links-and-spoofing',
    level: 'base',
    definition: bi(
      'L’indirizzo completo di una pagina web, come https://www.esempio.it/accesso. Per capire dove porta conta soprattutto la parte tra «//» e la prima «/»: quella è il dominio.',
      'The full address of a web page, such as https://www.example.com/login. To tell where it leads, what matters most is the part between “//” and the first “/”: that is the domain.'
    ),
    differs: bi(
      'Un collegamento può mostrare un testo diverso dall’indirizzo vero: il testo è scelto da chi scrive, l’indirizzo no.',
      'A link can show text different from the real address: the text is chosen by the writer, the address is not.'
    ),
    related: ['domain', 'https', 'lookalike-domain']
  },
  {
    id: 'domain',
    term: 'Dominio',
    name: 'Domain name',
    guide: 'links-and-spoofing',
    level: 'base',
    definition: bi(
      'Il nome che identifica un sito o un servizio, per esempio «banca-esempio.it». Chi lo registra lo controlla: due domini quasi uguali («banca-esempio.it» e «banca-esernpio.it») possono appartenere a persone diverse.',
      'The name that identifies a site or service, for example “bank-example.com”. Whoever registers it controls it: two nearly identical domains can belong to different people.'
    ),
    related: ['url', 'lookalike-domain', 'domain-age']
  },
  {
    id: 'https',
    term: 'HTTPS e lucchetto',
    name: 'HTTP Secure',
    guide: 'links-and-spoofing',
    level: 'base',
    definition: bi(
      'Indica che la connessione con il sito è cifrata, così nessuno in mezzo legge ciò che invii. Non dice che il sito sia onesto: anche un sito truffaldino può avere il lucchetto.',
      'It means the connection to the site is encrypted, so nobody in between can read what you send. It does not say the site is honest: a fraudulent site can have the padlock too.'
    ),
    differs: bi(
      'Il lucchetto prova la cifratura del canale, non l’identità né le intenzioni di chi gestisce il sito.',
      'The padlock proves the channel is encrypted, not the identity or intentions of whoever runs the site.'
    ),
    related: ['url', 'domain']
  },
  {
    id: 'password-manager',
    term: 'Gestore di password',
    name: 'Password manager',
    guide: 'passwords-and-mfa',
    level: 'base',
    definition: bi(
      'Programma o app che crea e conserva una password diversa per ogni servizio e le compila per te. Aiuta anche a riconoscere i siti falsi: se il sito non è quello vero, di norma non propone la password.',
      'A program or app that creates and stores a different password for each service and fills them in for you. It also helps spot fake sites: if the site is not the real one, it normally does not offer the password.'
    ),
    related: ['mfa', 'passkey', 'credential-stuffing']
  },
  {
    id: 'passkey',
    term: 'Passkey',
    name: 'Passkey',
    guide: 'passwords-and-mfa',
    level: 'base',
    definition: bi(
      'Metodo di accesso senza password: il dispositivo conferma che sei tu (impronta, volto o PIN) e il servizio riconosce solo il tuo dispositivo. Non si può «dettare» a un truffatore e funziona solo sul sito vero.',
      'A passwordless sign-in method: your device confirms it is you (fingerprint, face or PIN) and the service recognises only your device. It cannot be “read out” to a scammer and works only on the real site.'
    ),
    related: ['mfa', 'password-manager', 'otp']
  },
  {
    id: 'two-factor',
    term: 'Verifica in due passaggi',
    name: 'Two-factor authentication (2FA)',
    guide: 'passwords-and-mfa',
    level: 'base',
    definition: bi(
      'Oltre alla password serve un secondo elemento, per esempio un codice o l’approvazione su un’app. Se qualcuno ruba la password, da solo non basta, ma un codice dettato a un truffatore lo rende inutile.',
      'Besides the password, a second element is needed, such as a code or an approval in an app. If someone steals the password it is not enough alone, but a code read out to a scammer makes it useless.'
    ),
    differs: bi(
      'È il caso più comune dell’autenticazione a più fattori (MFA), che può averne anche più di due.',
      'It is the most common case of multi-factor authentication (MFA), which can also use more than two.'
    ),
    related: ['mfa', 'otp', 'mfa-fatigue']
  },
  {
    id: 'antivirus',
    term: 'Antivirus',
    name: 'Antivirus',
    guide: 'i-clicked-what-now',
    level: 'base',
    definition: bi(
      'Programma che cerca file e comportamenti già noti come dannosi. Riduce il rischio ma non è una garanzia: un file nuovo o ben camuffato può passare, e non protegge da chi ti convince a dare i dati.',
      'A program that looks for files and behaviours already known to be harmful. It lowers the risk but is not a guarantee: a new or well-disguised file can slip through, and it does not protect you from someone persuading you to hand over data.'
    ),
    related: ['malware', 'sandbox']
  },
  {
    id: 'session-cookie',
    term: 'Cookie di sessione',
    name: 'Session cookie',
    guide: 'passwords-and-mfa',
    definition: bi(
      'Piccolo dato che il sito salva nel browser per ricordare che hai già fatto l’accesso. Se viene rubato, chi lo possiede può entrare nel tuo account senza conoscere la password.',
      'A small piece of data the site stores in the browser to remember you are already signed in. If it is stolen, whoever has it can enter your account without knowing the password.'
    ),
    differs: bi(
      'I cookie di tracciamento servono alla pubblicità; quello di sessione serve ad avere l’accesso e va protetto come una chiave.',
      'Tracking cookies serve advertising; the session cookie keeps you signed in and must be protected like a key.'
    ),
    related: ['account-takeover', 'mfa']
  },
  {
    id: 'spam',
    term: 'Spam',
    name: 'Spam',
    guide: 'message-scam-field-guide',
    level: 'base',
    definition: bi(
      'Messaggi indesiderati inviati in massa, di solito pubblicità. Non sono per forza una truffa; il phishing è una parte dello spam con un inganno preciso, e a volte arriva anche in forma mirata.',
      'Unwanted messages sent in bulk, usually advertising. They are not necessarily a scam; phishing is the part with a specific deception, and it sometimes arrives in targeted form too.'
    ),
    differs: bi(
      'Spam: fastidioso ma di solito innocuo. Phishing: punta a farti agire (cliccare, pagare, rivelare dati).',
      'Spam: annoying but usually harmless. Phishing: aims to make you act (click, pay, reveal data).'
    ),
    related: ['phishing', 'smishing']
  },
  {
    id: 'incident',
    term: 'Incidente di sicurezza',
    name: 'Security incident',
    guide: 'incident-reporting',
    level: 'base',
    definition: bi(
      'Un fatto che ha compromesso o può aver compromesso dati, account o sistemi: per esempio aver inserito la password in un sito falso. Si gestisce con calma: fermare il danno, avvisare chi serve, conservare le prove.',
      'An event that has compromised or may have compromised data, accounts or systems: for example having typed your password into a fake site. It is handled calmly: stop the damage, tell the right people, keep the evidence.'
    ),
    differs: bi(
      'Un evento sospetto non è ancora un incidente: lo diventa quando c’è un effetto reale o probabile.',
      'A suspicious event is not yet an incident: it becomes one when there is a real or likely effect.'
    ),
    related: ['triage', 'playbook', 'account-takeover']
  },
  {
    id: 'trojan',
    term: 'Trojan',
    guide: 'malware-and-device-hygiene',
    level: 'base',
    definition: bi(
      'Programma che finge di essere utile (un gioco, un «ottimizzatore», una fattura) ma nasconde una funzione dannosa. Lo fai entrare tu, convinto dal nome.',
      'A program pretending to be useful (a game, an “optimiser”, an invoice) but hiding a harmful function. You let it in yourself, persuaded by the name.'
    ),
    differs: bi(
      'Un virus si copia da solo in altri file; un trojan non si diffonde da solo: dipende dal fatto che tu lo installi.',
      'A virus copies itself into other files; a trojan does not spread by itself: it depends on you installing it.'
    ),
    related: ['malware', 'spyware', 'ransomware']
  },
  {
    id: 'spyware',
    term: 'Spyware',
    guide: 'malware-and-device-hygiene',
    level: 'base',
    definition: bi(
      'Software che osserva di nascosto ciò che fai (schermate, messaggi, posizione) e lo invia a chi lo ha installato. Può presentarsi come un’app che chiede permessi inutili.',
      'Software that secretly watches what you do (screens, messages, location) and sends it to whoever installed it. It can appear as an app asking for needless permissions.'
    ),
    related: ['malware', 'keylogger', 'trojan']
  },
  {
    id: 'keylogger',
    term: 'Keylogger',
    guide: 'malware-and-device-hygiene',
    level: 'base',
    definition: bi(
      'Programma o dispositivo che registra i tasti premuti per rubare password e testi. Un gestore di password che compila al posto tuo riduce l’esposizione.',
      'A program or device that records keystrokes to steal passwords and text. A password manager that fills in for you reduces the exposure.'
    ),
    related: ['spyware', 'password-manager']
  },
  {
    id: 'botnet',
    term: 'Botnet',
    guide: 'malware-and-device-hygiene',
    level: 'intermediate',
    definition: bi(
      'Rete di dispositivi infetti comandati a distanza, usata per spam, attacchi o frodi. Il tuo telefono o il tuo router possono farne parte senza che tu te ne accorga.',
      'A network of infected devices controlled remotely, used for spam, attacks or fraud. Your phone or router can be part of one without you noticing.'
    ),
    related: ['malware', 'spyware']
  },
  {
    id: 'patch',
    term: 'Aggiornamento di sicurezza (patch)',
    name: 'Security patch',
    guide: 'malware-and-device-hygiene',
    level: 'base',
    definition: bi(
      'Correzione che un produttore rilascia per una falla già nota. Installarla in fretta toglie all’attaccante una strada che già conosce.',
      'A fix a vendor releases for a known flaw. Installing it quickly removes a route the attacker already knows.'
    ),
    differs: bi(
      'Un aggiornamento di sicurezza non è un avviso che ti propone di «scaricare un programma»: questo secondo caso è spesso un falso aggiornamento.',
      'A security update is not a warning offering to “download a program”: that second case is often a fake update.'
    ),
    related: ['malware', 'antivirus', 'firewall']
  },
  {
    id: 'firewall',
    term: 'Firewall',
    guide: 'malware-and-device-hygiene',
    level: 'base',
    definition: bi(
      'Filtro che controlla il traffico di rete in entrata e in uscita secondo regole. Nei sistemi di casa è di norma già attivo; non protegge se sei tu a installare un programma dannoso.',
      'A filter that controls incoming and outgoing network traffic by rules. On home systems it is normally already on; it does not protect you if you install a harmful program yourself.'
    ),
    related: ['antivirus', 'patch']
  },
  {
    id: 'backup',
    term: 'Copia di sicurezza (backup)',
    name: 'Backup',
    guide: 'malware-and-device-hygiene',
    level: 'base',
    definition: bi(
      'Copia dei dati importanti tenuta altrove, scollegata dalla rete o in un servizio con versioni. È la difesa più concreta contro un ransomware: i file si possono recuperare senza pagare.',
      'A copy of important data kept elsewhere, disconnected from the network or in a service with versions. It is the most concrete defence against ransomware: files can be recovered without paying.'
    ),
    related: ['ransomware', 'malware']
  },
  {
    id: 'sextortion',
    term: 'Sextortion',
    guide: 'blackmail-money-mules-and-identity-theft',
    level: 'intermediate',
    definition: bi(
      'Ricatto in cui si minaccia di diffondere immagini intime (vere, rubate o inventate) se non paghi. Spesso è un messaggio automatico inviato a migliaia di persone che cita una vecchia password di una violazione di dati.',
      'Blackmail threatening to spread intimate images (real, stolen or invented) unless you pay. It is often an automatic message sent to thousands of people quoting an old password from a data breach.'
    ),
    related: ['data-breach', 'social-engineering']
  },
  {
    id: 'money-mule',
    term: 'Prestanome (money mule)',
    name: 'Money mule',
    guide: 'blackmail-money-mules-and-identity-theft',
    level: 'intermediate',
    definition: bi(
      'Chi, spesso senza capirlo, riceve sul proprio conto denaro di origine illecita e lo inoltra ad altri trattenendo una percentuale. Il conto è il suo, e ne può rispondere.',
      'Someone who, often without realising, receives illicitly obtained money in their own account and forwards it keeping a cut. The account is theirs, and they can be held liable.'
    ),
    related: ['off-platform-payment', 'investment-scam']
  },
  {
    id: 'identity-theft',
    term: 'Furto d’identità',
    name: 'Identity theft',
    guide: 'blackmail-money-mules-and-identity-theft',
    level: 'intermediate',
    definition: bi(
      'Uso dei dati o dei documenti di una persona da parte di un altro per aprire conti, chiedere finanziamenti o attivare servizi a suo nome. Spesso comincia da una copia di documento inviata a qualcuno non verificato.',
      'Use of a person’s data or documents by someone else to open accounts, ask for loans or activate services in their name. It often starts from a copy of an ID sent to someone unverified.'
    ),
    related: ['data-breach', 'account-takeover']
  },
  {
    id: 'vpn',
    term: 'VPN',
    name: 'Virtual Private Network',
    guide: 'from-alert-to-incident-soc-cases',
    level: 'intermediate',
    definition: bi(
      'Servizio che instrada il traffico attraverso un altro punto della rete, cambiando l’indirizzo con cui sembri collegato. Può essere legittimo (lavoro, privacy) ma anche usato da un attaccante: per un analista è un contesto, non una prova.',
      'A service that routes traffic through another point of the network, changing the address you appear to connect from. It can be legitimate (work, privacy) but an attacker can use one too: for an analyst it is context, not proof.'
    ),
    related: ['log', 'alert']
  },
  {
    id: 'alert',
    term: 'Allarme (alert)',
    name: 'Alert',
    guide: 'from-alert-to-incident-soc-cases',
    level: 'advanced',
    definition: bi(
      'Segnalazione generata da uno strumento quando una regola scatta. È un segnale da valutare, non un incidente: molti allarmi sono falsi positivi o attività legittime.',
      'A notification a tool raises when a rule fires. It is a signal to assess, not an incident: many alerts are false positives or legitimate activity.'
    ),
    related: ['false-positive', 'triage', 'detection-rule']
  },
  {
    id: 'log',
    term: 'Registro (log)',
    name: 'Log',
    guide: 'from-alert-to-incident-soc-cases',
    level: 'advanced',
    definition: bi(
      'Registrazione ordinata di eventi (accessi, connessioni, comandi) con data e ora. Serve a ricostruire che cosa è successo e in che ordine; vale solo se gli orari sono coerenti e completi.',
      'An ordered record of events (sign-ins, connections, commands) with date and time. It reconstructs what happened and in what order; it is only as good as the clocks are consistent and complete.'
    ),
    related: ['siem', 'alert']
  },
  {
    id: 'escalation',
    term: 'Escalation',
    guide: 'from-alert-to-incident-soc-cases',
    level: 'advanced',
    definition: bi(
      'Passaggio della pratica a un livello più esperto o a chi può decidere (bloccare un account, isolare un computer). Si fa con una sintesi: fatti, ipotesi, confidenza, che cosa manca.',
      'Handing the case to a more experienced level or to whoever can decide (blocking an account, isolating a computer). It is done with a summary: facts, hypotheses, confidence, what is missing.'
    ),
    related: ['triage', 'playbook']
  },
  {
    id: 'cve',
    term: 'CVE',
    name: 'Common Vulnerabilities and Exposures',
    guide: 'from-alert-to-incident-soc-cases',
    level: 'advanced',
    definition: bi(
      'Identificativo pubblico di una vulnerabilità nota (per esempio CVE-2024-12345). Permette a tutti di parlare della stessa falla; non dice da solo quanto sia grave per il tuo sistema.',
      'The public identifier of a known vulnerability (for example CVE-2024-12345). It lets everyone talk about the same flaw; it does not say alone how serious it is for your system.'
    ),
    related: ['zero-day', 'patch']
  },
  {
    id: 'zero-day',
    term: 'Zero-day',
    guide: 'from-alert-to-incident-soc-cases',
    level: 'advanced',
    definition: bi(
      'Falla sfruttata prima che esista una correzione. Non si risolve aggiornando: si limitano i danni con monitoraggio, segmentazione e privilegi ridotti.',
      'A flaw exploited before a fix exists. It is not solved by updating: damage is limited with monitoring, segmentation and reduced privileges.'
    ),
    related: ['cve', 'patch']
  }
];

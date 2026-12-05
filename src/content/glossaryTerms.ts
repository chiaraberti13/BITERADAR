import { bi, type Localized } from '../types';

/**
 * Bilingual glossary of the email-forensics vocabulary used across guides, labs and the analyzer.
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
  core?: boolean;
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
  }
];

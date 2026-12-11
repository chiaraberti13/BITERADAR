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
  /** Level 1 of three: one plain sentence with no other jargon. The definition is level 2 (technical), `example` level 3. */
  plain?: Localized;
  definition: Localized;
  /** An everyday example of the term. */
  example?: Localized;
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
    plain: bi(
      'Un elenco pubblico dei server autorizzati a spedire posta a nome di un dominio: aiuta a capire se chi scrive può davvero usare quel nome.',
      'A public list of the servers allowed to send mail on behalf of a domain: it helps tell whether the sender may really use that name.'
    ),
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
    plain: bi(
      'Un sigillo digitale sul messaggio: se il contenuto viene alterato per strada, il sigillo non torna.',
      'A digital seal on the message: if the content is altered on the way, the seal no longer matches.'
    ),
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
    plain: bi(
      'La regola che un dominio dà ai destinatari su cosa fare con i messaggi che non superano i controlli: ignorarli, metterli in spam o respingerli.',
      'The rule a domain gives recipients on what to do with messages that fail the checks: ignore them, send them to spam or reject them.'
    ),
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
    plain: bi(
      'Una traccia concreta di un attacco, come un indirizzo, un dominio o un file noto: serve a riconoscere la stessa minaccia altrove.',
      'A concrete trace of an attack, such as an address, domain or known file: it helps recognise the same threat elsewhere.'
    ),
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
    plain: bi(
      'L’indirizzo «tecnico» da cui parte davvero un’email, diverso da quello che vedi scritto in alto. Chi truffa può mostrare un nome e nasconderne un altro.',
      'The «technical» address an email really leaves from, different from the one written at the top. A scammer can show one name and hide another.'
    ),
    example: bi(
      'Come la busta di una lettera: sopra c’è scritto un mittente, ma il timbro postale dice da dove è partita davvero.',
      'Like a letter’s envelope: a sender is written on it, but the postmark says where it really came from.'
    ),
    definition: bi(
      'Indirizzo di ritorno della transazione SMTP (MAIL FROM, registrato come Return-Path). Può differire dal From visibile ed è il dominio che SPF controlla.',
      'Return address of the SMTP transaction (MAIL FROM, recorded as Return-Path). It can differ from the visible From and is the domain SPF checks.'
    )
  },
  {
    id: 'received',
    term: 'Received',
    guide: 'headers',
    plain: bi(
      'Le righe che ogni computer per cui passa un’email aggiunge, come timbri di viaggio. Leggendole dal basso verso l’alto si vede il percorso.',
      'The lines each computer an email passes through adds, like travel stamps. Read from bottom to top they show the route.'
    ),
    example: bi(
      'Come i timbri sul passaporto: mostrano da dove è passato il messaggio, e un timbro mancante o fuori ordine insospettisce.',
      'Like passport stamps: they show where the message passed, and a missing or out-of-order stamp is suspicious.'
    ),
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
    plain: bi(
      'Una truffa in cui qualcuno si finge un collega, un capo o un fornitore per farti fare un pagamento o dare dati, di solito senza link né allegati.',
      'A scam in which someone poses as a colleague, boss or supplier to get you to pay or hand over data, usually with no links or attachments.'
    ),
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
    plain: bi(
      'Il nome che appare come mittente («Banca Esempio»), che chiunque può scegliere liberamente. Non dice chi sia davvero la persona che scrive.',
      'The name shown as sender (“Banca Esempio”), which anyone can choose freely. It does not say who is really writing.'
    ),
    example: bi(
      'Come scrivere «Direttore» sul citofono: il nome sul campanello non prova chi ci abita.',
      'Like writing “Director” on a doorbell: the name does not prove who lives there.'
    ),
    definition: bi(
      'Il nome mostrato imita una persona o un’azienda mentre l’indirizzo è diverso. Il nome visualizzato non è mai un’identità verificata.',
      'The displayed name imitates a person or company while the address is different. The display name is never a verified identity.'
    )
  },
  {
    id: 'punycode',
    plain: bi(
      'Il modo in cui i nomi di dominio con lettere particolari vengono scritti con caratteri ordinari: se vedi «xn--», il nome nasconde lettere insolite.',
      'The way domain names with special letters are written in ordinary characters: if you see “xn--”, the name hides unusual letters.'
    ),
    term: 'Punycode',
    guide: 'lookalike-domains-and-brand-impersonation',
    definition: bi(
      'Forma ASCII (xn--) dei nomi di dominio internazionalizzati. Decodificarla aiuta a scoprire caratteri simili ma di alfabeti diversi.',
      'ASCII form (xn--) of internationalized domain names. Decoding it helps reveal look-alike characters from different scripts.'
    )
  },
  {
    id: 'homograph',
    plain: bi(
      'Un indirizzo che sembra identico a uno vero perché usa lettere di altri alfabeti che si assomigliano.',
      'An address that looks identical to a real one because it uses look-alike letters from other alphabets.'
    ),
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
    plain: bi(
      'Truffa che usa un codice QR al posto di un link: inquadrandolo vai su una pagina falsa. Il codice non mostra la destinazione.',
      'A scam that uses a QR code instead of a link: scanning it takes you to a fake page. The code does not show the destination.'
    ),
    example: bi(
      'Un adesivo con un QR incollato sul parcometro che porta a un sito falso dove «paghi la sosta».',
      'A sticker with a QR pasted over the parking meter that leads to a fake site where you “pay for parking”.'
    ),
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
    plain: bi(
      'Un messaggio che finge di venire da qualcuno di cui ti fidi per farti cliccare, pagare o dare dati. Cambia il canale (email, SMS, chiamata), non l’idea.',
      'A message pretending to come from someone you trust to make you click, pay or give data. The channel changes (email, text, call), not the idea.'
    ),
    example: bi(
      'Una email della «banca» che dice che il conto è bloccato e ti chiede di accedere da un link.',
      'An email from the “bank” saying your account is blocked and asking you to sign in through a link.'
    ),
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
    plain: bi(
      'Phishing che arriva per SMS. Il testo è breve e spinge a cliccare in fretta su un link.',
      'Phishing that arrives by text message. The text is short and pushes you to click a link quickly.'
    ),
    example: bi(
      'Un SMS «il tuo pacco è fermo, paga 1,99 € di spedizione» con un link accorciato.',
      'A text “your parcel is held, pay a 1.99 € shipping fee” with a shortened link.'
    ),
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
    plain: bi(
      'Phishing fatto a voce, per telefono: chi chiama finge di essere la banca, la polizia o un tecnico per farsi dare codici o soldi.',
      'Phishing done by voice, over the phone: the caller pretends to be the bank, the police or a technician to get codes or money.'
    ),
    example: bi(
      'Una telefonata «dall’antifrode» che ti chiede di dettare il codice appena ricevuto per «annullare un bonifico».',
      'A call “from the fraud team” asking you to read out the code you just received to “cancel a transfer”.'
    ),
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
    plain: bi(
      'Phishing costruito su misura per una persona o un gruppo, con dettagli veri (nome, ruolo, progetti) trovati online. Per questo sembra più credibile.',
      'Phishing tailored to a person or group, with real details (name, role, projects) found online. That is why it looks more believable.'
    ),
    example: bi(
      'Una email a un’impiegata che cita il suo capo e un progetto reale, e le chiede un file «urgente».',
      'An email to an employee quoting her boss and a real project, asking for an “urgent” file.'
    ),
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
    plain: bi(
      'Phishing mirato a dirigenti e persone con potere di spesa, perché un solo errore può costare molto.',
      'Phishing aimed at executives and people with spending power, because one mistake can cost a lot.'
    ),
    example: bi(
      'Un finto avviso legale indirizzato all’amministratore delegato con un allegato «da firmare».',
      'A fake legal notice addressed to the chief executive with an attachment “to sign”.'
    ),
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
    plain: bi(
      'Copia quasi identica di un’email vera già ricevuta, con il link o l’allegato sostituiti da uno dannoso e un «rinvio» come scusa.',
      'An almost identical copy of a real email you already received, with the link or attachment swapped for a harmful one and a “resend” as excuse.'
    ),
    example: bi(
      'Ricevi di nuovo la stessa fattura di ieri con la scritta «aggiornata», ma l’allegato è diverso.',
      'You receive yesterday’s invoice again marked “updated”, but the attachment is different.'
    ),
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
    plain: bi(
      'Ti porta su un sito falso anche se scrivi l’indirizzo giusto, perché manipola la strada che il computer segue per trovare il sito.',
      'It takes you to a fake site even if you type the right address, because it tampers with the route the computer follows to find the site.'
    ),
    example: bi(
      'Scrivi l’indirizzo della tua banca e arrivi a una pagina identica ma falsa.',
      'You type your bank’s address and land on an identical but fake page.'
    ),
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
    plain: bi(
      'Convincere una persona a fare qualcosa (dare un codice, pagare, aprire un file) sfruttando fiducia, fretta o paura, invece di forzare un computer.',
      'Persuading a person to do something (give a code, pay, open a file) by exploiting trust, hurry or fear, instead of breaking into a computer.'
    ),
    example: bi(
      'Qualcuno che telefona dicendosi «dell’assistenza» e ti chiede di installare un programma.',
      'Someone phoning as “support” and asking you to install a program.'
    ),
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
    plain: bi(
      'Inventare una storia credibile (un pretesto) per ottenere informazioni o azioni: «sono dell’assistenza, ho bisogno della tua password».',
      'Inventing a believable story (a pretext) to obtain information or actions: “I am from support, I need your password”.'
    ),
    example: bi(
      'Una persona che si finge un nuovo collega e chiede l’accesso a una cartella «per un errore».',
      'Someone posing as a new colleague asking for access to a folder “because of a mistake”.'
    ),
    definition: bi(
      'Costruzione di uno scenario plausibile (supporto IT, HR, corriere) per giustificare una richiesta anomala.',
      'Crafting a plausible narrative (IT support, HR, courier) to justify an unusual request.'
    ),
    related: ['social-engineering', 'impersonation']
  },
  {
    id: 'impersonation',
    plain: bi(
      'Fingersi qualcun altro (un amico, la banca, un corriere) per ottenere fiducia, soldi o dati.',
      'Pretending to be someone else (a friend, your bank, a courier) to gain trust, money or data.'
    ),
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
    plain: bi(
      'Falsificare il nome o l’indirizzo di chi scrive, in modo che il messaggio sembri arrivare da una persona o un’azienda che conosci.',
      'Faking the name or address of the sender so the message appears to come from a person or company you know.'
    ),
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
    plain: bi(
      'Un indirizzo web quasi uguale a uno vero (una lettera cambiata o aggiunta) creato per ingannarti.',
      'A web address almost identical to a real one (one letter changed or added) made to fool you.'
    ),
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
    plain: bi(
      'Un programma dannoso che si installa sul dispositivo per spiarti, rubare dati o bloccarti il lavoro.',
      'A harmful program that installs on your device to spy on you, steal data or lock your work.'
    ),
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
    plain: bi(
      'Un programma che blocca i tuoi file e chiede un riscatto per sbloccarli.',
      'A program that locks your files and demands a ransom to unlock them.'
    ),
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
    plain: bi(
      'Piccoli programmi dentro un documento Office: utili, ma usati spesso per installare malware.',
      'Small programs inside an Office document: useful, but often used to install malware.'
    ),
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
    plain: bi(
      'Un’impronta digitale di un file: se il file cambia anche di poco, l’impronta cambia.',
      'A fingerprint of a file: if the file changes even slightly, the fingerprint changes.'
    ),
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
    plain: bi(
      'Entrare con la password più qualcosa che solo tu hai (un codice, un’app, un’impronta). Se rubano la password, da sola non basta.',
      'Signing in with the password plus something only you have (a code, an app, a fingerprint). If the password is stolen, it alone is not enough.'
    ),
    example: bi(
      'Dopo la password il telefono ti chiede di confermare l’accesso.',
      'After the password your phone asks you to confirm the sign-in.'
    ),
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
    plain: bi(
      'Codice usato una sola volta e valido pochi minuti, che serve a confermare un accesso o un pagamento. Non va mai dato a nessuno.',
      'A code used once and valid for a few minutes, used to confirm a sign-in or a payment. It must never be given to anyone.'
    ),
    example: bi(
      'Il codice che arriva per SMS mentre fai un bonifico: se qualcuno al telefono te lo chiede, è una truffa.',
      'The code that arrives by text while you make a transfer: if someone on the phone asks for it, it is a scam.'
    ),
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
    plain: bi(
      'Ti bombardano di richieste di conferma dell’accesso finché, stanco o distratto, ne accetti una.',
      'They bombard you with sign-in confirmation requests until, tired or distracted, you accept one.'
    ),
    example: bi(
      'Alle tre di notte arrivano dieci notifiche «sei tu?» e una la approvi per farle smettere.',
      'At three in the morning ten “is this you?” notifications arrive and you approve one to make them stop.'
    ),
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
    plain: bi(
      'Provano su molti siti le password rubate da un altro sito, sperando che tu ne usi una sola per tutto.',
      'They try passwords stolen from one site on many other sites, hoping you use one password for everything.'
    ),
    example: bi(
      'La password del tuo vecchio forum, uscita in una violazione, funziona anche sulla tua posta.',
      'The password of your old forum, leaked in a breach, also works on your mail.'
    ),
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
    plain: bi(
      'Quando i dati di un servizio (email, password, indirizzi) finiscono in mano a estranei. Non è colpa tua, ma devi cambiare le password.',
      'When the data of a service (emails, passwords, addresses) end up in strangers’ hands. It is not your fault, but you must change passwords.'
    ),
    example: bi(
      'Ricevi un avviso che un sito dove ti sei iscritto ha subito una fuga di dati.',
      'You get a notice that a site you signed up to suffered a data leak.'
    ),
    definition: bi(
      'Accesso o divulgazione non autorizzata di dati. Per la persona significa credenziali e informazioni personali che possono alimentare phishing e furti d’identità.',
      'Unauthorized access to or disclosure of data. For the person it means credentials and personal information that can fuel phishing and identity theft.'
    ),
    related: ['credential-stuffing']
  },
  {
    id: 'account-takeover',
    plain: bi(
      'Qualcuno prende il controllo di un tuo account (posta, social, banca) e lo usa al posto tuo.',
      'Someone takes control of one of your accounts (mail, social, bank) and uses it in your place.'
    ),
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
    plain: bi(
      'Un truffatore convince l’operatore a spostare il tuo numero su una SIM che ha lui, per ricevere i tuoi SMS e i tuoi codici.',
      'A fraudster convinces the operator to move your number onto a SIM they hold, so they receive your texts and codes.'
    ),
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
    plain: bi(
      'Una persona conosciuta online ti fa innamorare a distanza e poi chiede denaro per un’emergenza, sempre prima di incontrarvi.',
      'Someone met online makes you fall in love at a distance and then asks for money for an emergency, always before you meet.'
    ),
    example: bi(
      'Un «ingegnere all’estero» che dopo settimane di messaggi ha bisogno di soldi per una pratica doganale.',
      'An “engineer abroad” who after weeks of messages needs money for a customs paper.'
    ),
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
    plain: bi(
      'Promettono guadagni alti e sicuri con pochi soldi, spesso in gruppi o app finte. All’inizio ti fanno vedere piccoli guadagni, poi non puoi più ritirare.',
      'They promise high, safe returns with little money, often in groups or fake apps. At first they show small gains, then you cannot withdraw.'
    ),
    example: bi(
      'Un gruppo di messaggistica dove tutti mostrano guadagni e un «esperto» ti propone di versare di più.',
      'A messaging group where everyone shows profits and an “expert” suggests you deposit more.'
    ),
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
    plain: bi(
      'Ti truffano su un sito di annunci: chi compra o vende ti spinge a pagare fuori dalla piattaforma o a usare un link «sicuro» finto.',
      'They scam you on a classifieds site: the buyer or seller pushes you to pay outside the platform or use a fake “secure” link.'
    ),
    example: bi(
      'Il venditore di una bici ti chiede di pagare con una ricarica invece che dal sito.',
      'The seller of a bike asks you to pay by top-up instead of through the site.'
    ),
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
    plain: bi(
      'Pagare fuori dal sito dove hai trovato l’annuncio, quindi senza le tutele che il sito offre. È il segnale tipico di una truffa.',
      'Paying outside the site where you found the listing, so without the protections the site offers. It is a typical scam signal.'
    ),
    example: bi(
      '«Scrivimi su WhatsApp e ti do il mio IBAN»: il sito non può più aiutarti se qualcosa va storto.',
      '“Write to me on WhatsApp and I’ll give you my IBAN”: the site can no longer help if something goes wrong.'
    ),
    definition: bi(
      'Richiesta di pagare con bonifico o collegamento esterno anziché con lo strumento protetto dell’app. Fa perdere le tutele della piattaforma.',
      'A request to pay by transfer or an external link instead of the app’s protected tool. It loses the platform’s protections.'
    ),
    related: ['marketplace-scam', 'out-of-band']
  },
  {
    id: 'deepfake',
    plain: bi(
      'Un video, una foto o un audio creati o modificati con l’intelligenza artificiale per far sembrare che qualcuno dica o faccia ciò che non ha fatto.',
      'A video, photo or audio created or altered with artificial intelligence to make it look like someone said or did what they did not.'
    ),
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
    plain: bi(
      'Imitare la voce di una persona con l’intelligenza artificiale, a partire da poche registrazioni.',
      'Imitating a person’s voice with artificial intelligence from just a few recordings.'
    ),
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
    plain: bi(
      'Controllare una richiesta con un canale tuo, non con quello che ti ha scritto: un numero già salvato, un sito digitato a mano.',
      'Checking a request through a channel of your own, not the one that wrote to you: a number you already had, a site typed by hand.'
    ),
    example: bi(
      'Ti scrive «tuo figlio» da un numero nuovo: chiami tu il suo numero di sempre.',
      '“Your son” writes from a new number: you call his usual number yourself.'
    ),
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
    plain: bi(
      'Truffa in cui un’email ti dice di chiamare un numero (che è dei truffatori) per «annullare» un addebito. La telefonata fa il resto.',
      'A scam where an email tells you to call a number (the scammers’) to “cancel” a charge. The call does the rest.'
    ),
    example: bi(
      'Una «fattura da 899 €» con un numero da chiamare per contestarla.',
      'An “899 € invoice” with a number to call to dispute it.'
    ),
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
    plain: bi(
      'Un truffatore entra in una conversazione di posta già in corso e risponde come se fosse una delle persone, con un indirizzo quasi identico.',
      'A fraudster joins an ongoing mail conversation and replies as if they were one of the people, from a nearly identical address.'
    ),
    example: bi(
      'Dentro una discussione con un fornitore arriva una risposta con nuovo IBAN, da un indirizzo con una lettera diversa.',
      'Inside a thread with a supplier a reply arrives with a new IBAN, from an address with one letter changed.'
    ),
    definition: bi(
      'Risposta dell’attaccante dentro una conversazione reale, di solito da una casella compromessa. «È nel thread» non prova nulla.',
      'An attacker’s reply inside a real conversation, usually from a compromised mailbox. “It is in the thread” proves nothing.'
    ),
    related: ['clone-phishing', 'bec']
  },
  {
    id: 'url-shortener',
    plain: bi(
      'Un servizio che trasforma un indirizzo lungo in uno breve: comodo, ma nasconde dove porta davvero il link.',
      'A service that turns a long address into a short one: handy, but it hides where the link really leads.'
    ),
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
    plain: bi(
      'Un’immagine minuscola e invisibile in un’email che avvisa chi l’ha mandata quando la apri.',
      'A tiny invisible image in an email that tells the sender when you open it.'
    ),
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
    plain: bi(
      'Il meccanismo con cui un’app chiede il permesso di accedere a un tuo account senza conoscere la tua password.',
      'The mechanism by which an app asks permission to access one of your accounts without knowing your password.'
    ),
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
    plain: bi(
      'La posta elettronica certificata italiana: ha valore legale, ma un messaggio PEC può comunque essere una truffa.',
      'Italian certified email: it has legal value, but a PEC message can still be a scam.'
    ),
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
    plain: bi(
      'Una scaletta scritta di cosa fare in un certo caso (per esempio, un’email sospetta segnalata), così nessuno improvvisa sotto pressione.',
      'A written list of what to do in a given case (for example, a reported suspicious email), so nobody improvises under pressure.'
    ),
    example: bi(
      'Il foglio che dice: «segnala, non cliccare, avvisa l’IT, controlla se altri l’hanno ricevuta».',
      'The sheet saying: “report, do not click, tell IT, check whether others received it”.'
    ),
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
    plain: bi(
      'L’indirizzo a cui va la risposta, che può essere diverso da quello del mittente. Un indirizzo di risposta diverso è un indizio, non una prova.',
      'The address replies go to, which can differ from the sender’s. A different reply address is a lead, not proof.'
    ),
    example: bi(
      'Scrivi a «Mario» ma la risposta parte verso un indirizzo di un altro servizio.',
      'You write back to “Mario” but the reply goes to an address on a different service.'
    ),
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
    plain: bi(
      'L’indirizzo completo di una pagina web. Quello che conta per capire dove vai è la parte prima della prima «/».',
      'The full address of a web page. What matters to know where you are going is the part before the first “/”.'
    ),
    example: bi(
      'Il testo di un link può dire «banca» ma l’indirizzo vero dire un altro sito.',
      'A link’s text can say “bank” but the real address point to another site.'
    ),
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
    plain: bi(
      'Il nome del sito o del servizio, come «esempio.it». Chi lo registra lo controlla: due nomi quasi uguali possono appartenere a persone diverse.',
      'The name of the site or service, like “example.com”. Whoever registers it controls it: two nearly identical names can belong to different people.'
    ),
    example: bi(
      '«banca-esempio.it» e «banca-esernpio.it» sembrano uguali, ma l’ultimo ha una «rn» al posto della «m».',
      '“bank-example.com” and “bank-exarnple.com” look alike, but the second has “rn” instead of “m”.'
    ),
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
    plain: bi(
      'Il lucchetto significa che il collegamento è cifrato, non che il sito sia onesto. Anche un sito truffa può averlo.',
      'The padlock means the connection is encrypted, not that the site is honest. A scam site can have one too.'
    ),
    example: bi(
      'Una pagina falsa della banca con il lucchetto: i tuoi dati arrivano cifrati ai truffatori.',
      'A fake bank page with a padlock: your data reach the scammers encrypted.'
    ),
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
    plain: bi(
      'Un programma che ricorda al posto tuo una password diversa e lunga per ogni sito e la compila solo sul sito giusto.',
      'A program that remembers for you a different, long password for each site and fills it only on the right site.'
    ),
    example: bi(
      'Invece di dieci password che si somigliano, ne ricordi una sola: quella del programma.',
      'Instead of ten similar passwords you remember just one: the program’s.'
    ),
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
    plain: bi(
      'Un modo di entrare senza password: il tuo dispositivo conferma che sei tu con impronta, volto o PIN e funziona solo sul sito vero.',
      'A way of signing in without a password: your device confirms it is you with fingerprint, face or PIN and works only on the real site.'
    ),
    example: bi(
      'Apri la tua posta e basta toccare il sensore dell’impronta.',
      'You open your mail and just touch the fingerprint sensor.'
    ),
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
    plain: bi(
      'Dopo la password serve un secondo passaggio, per esempio un codice sul telefono. Se rubano la password, da sola non basta.',
      'After the password a second step is needed, for example a code on your phone. If the password is stolen, it alone is not enough.'
    ),
    example: bi(
      'Inserisci la password e poi il codice a sei cifre dell’app.',
      'You enter the password and then the app’s six-digit code.'
    ),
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
    plain: bi(
      'Un programma che riconosce file dannosi già noti. Aiuta, ma non ferma chi ti convince a installare qualcosa o a dargli un codice.',
      'A program that recognises known harmful files. It helps, but does not stop someone persuading you to install something or give a code.'
    ),
    example: bi(
      'Blocca un file infetto scaricato per errore, ma non ti ferma se sei tu a dettare il codice a un truffatore.',
      'It blocks an infected file downloaded by mistake, but not you reading a code out to a scammer.'
    ),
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
    plain: bi(
      'Un piccolo dato che il sito conserva nel browser per ricordare che hai già fatto l’accesso. Se lo rubano, entrano senza password.',
      'A small piece of data the site keeps in the browser to remember you are signed in. If it is stolen, they get in without a password.'
    ),
    example: bi(
      'Resti collegato alla posta per giorni senza reinserire la password: lo fa questo dato.',
      'You stay signed in to your mail for days without re-entering the password: this data does that.'
    ),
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
    plain: bi(
      'Messaggi indesiderati inviati a moltissime persone, di solito pubblicità. Fastidiosi ma non sempre truffe: il phishing è la parte con un inganno preciso.',
      'Unwanted messages sent to very many people, usually advertising. Annoying but not always scams: phishing is the part with a specific deception.'
    ),
    example: bi('Le offerte che riempiono la casella ogni giorno.', 'The offers that fill the inbox every day.'),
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
    plain: bi(
      'Un fatto che ha danneggiato o può aver danneggiato dati, account o sistemi, per esempio aver dato la password a un sito falso.',
      'An event that has harmed or may have harmed data, accounts or systems, for example giving your password to a fake site.'
    ),
    example: bi(
      'Hai scritto la password su una pagina falsa: ora serve limitare il danno, avvisare e conservare le prove.',
      'You typed your password on a fake page: now you must limit the damage, tell the right people and keep the evidence.'
    ),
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
    plain: bi(
      'Un programma che sembra utile ma nasconde una funzione dannosa. Lo fai entrare tu, convinto dal nome.',
      'A program that looks useful but hides a harmful function. You let it in yourself, persuaded by the name.'
    ),
    example: bi(
      'Un «ottimizzatore» gratuito che in realtà legge i tuoi messaggi.',
      'A free “optimiser” that actually reads your messages.'
    ),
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
    plain: bi(
      'Un programma che ti spia di nascosto e manda ciò che vede a qualcun altro: schermate, messaggi, dove sei.',
      'A program that secretly spies on you and sends what it sees to someone else: screens, messages, where you are.'
    ),
    example: bi(
      'Un’app che promette di «pulire» il telefono e chiede di leggere i tuoi SMS.',
      'An app that promises to “clean” the phone and asks to read your texts.'
    ),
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
    plain: bi(
      'Un programma o un piccolo dispositivo che registra i tasti che premi, per rubare password e testi.',
      'A program or small device that records the keys you press, to steal passwords and text.'
    ),
    example: bi(
      'Digiti la password della banca e qualcuno la legge dai tasti registrati.',
      'You type your bank password and someone reads it from the recorded keys.'
    ),
    definition: bi(
      'Programma o dispositivo che registra i tasti premuti per rubare password e testi. Un gestore di password che compila al posto tuo riduce l’esposizione.',
      'A program or device that records keystrokes to steal passwords and text. A password manager that fills in for you reduces the exposure.'
    ),
    related: ['spyware', 'password-manager']
  },
  {
    id: 'botnet',
    plain: bi(
      'Una rete di dispositivi infettati che un criminale controlla a distanza per spedire spam o attaccare siti.',
      'A network of infected devices a criminal controls remotely to send spam or attack sites.'
    ),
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
    plain: bi(
      'Una correzione che il produttore pubblica per una falla già nota. Installarla presto chiude una porta che i malintenzionati già conoscono.',
      'A fix the maker publishes for a known flaw. Installing it early closes a door that bad actors already know.'
    ),
    example: bi(
      'L’aggiornamento di sicurezza del telefono che ti chiede di riavviare.',
      'The phone’s security update asking you to restart.'
    ),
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
    plain: bi(
      'Un filtro che controlla ciò che entra ed esce dalla rete del tuo computer secondo regole. Di solito è già acceso.',
      'A filter that checks what enters and leaves your computer’s network by rules. It is usually already on.'
    ),
    example: bi(
      'Impedisce a un programma sconosciuto di collegarsi a internet senza che tu lo sappia.',
      'It stops an unknown program from connecting to the internet without you knowing.'
    ),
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
    plain: bi(
      'Una copia dei tuoi dati importanti tenuta altrove, per poterli recuperare se si rompe qualcosa o se un virus li blocca.',
      'A copy of your important data kept elsewhere, so you can recover it if something breaks or a virus locks it.'
    ),
    example: bi(
      'Le foto sul telefono copiate su un disco esterno: se il telefono si rovina non le perdi.',
      'The photos on your phone copied to an external drive: if the phone breaks you do not lose them.'
    ),
    definition: bi(
      'Copia dei dati importanti tenuta altrove, scollegata dalla rete o in un servizio con versioni. È la difesa più concreta contro un ransomware: i file si possono recuperare senza pagare.',
      'A copy of important data kept elsewhere, disconnected from the network or in a service with versions. It is the most concrete defence against ransomware: files can be recovered without paying.'
    ),
    related: ['ransomware', 'malware']
  },
  {
    id: 'sextortion',
    plain: bi(
      'Un ricatto in cui qualcuno minaccia di diffondere immagini intime (vere o inventate) se non paghi.',
      'Blackmail in which someone threatens to share intimate images (real or invented) unless you pay.'
    ),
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
    plain: bi(
      'Chi riceve e inoltra denaro di origine illecita per conto di altri, spesso senza capirlo, attirato da un ‘lavoro facile’.',
      'Someone who receives and forwards money of illicit origin for others, often without realising, lured by an “easy job”.'
    ),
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
    plain: bi(
      'Usare i dati personali di qualcun altro (nome, documenti, codice fiscale) per aprire conti, chiedere prestiti o fare acquisti.',
      'Using someone else’s personal data (name, documents, tax code) to open accounts, take loans or make purchases.'
    ),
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
    plain: bi(
      'Un collegamento protetto che nasconde il tuo traffico su reti non fidate: utile, ma non ti protegge da una truffa.',
      'A protected connection that hides your traffic on untrusted networks: useful, but it does not protect you from a scam.'
    ),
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
    plain: bi(
      'Una segnalazione automatica che qualcosa potrebbe non andare: va verificata, non è una prova.',
      'An automatic report that something may be wrong: it must be checked, it is not proof.'
    ),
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
  },
  {
    id: 'hacker',
    term: 'Hacker',
    guide: 'malware-and-device-hygiene',
    level: 'base',
    plain: bi(
      'Qualcuno con grandi competenze informatiche. Può usarle per difendere (come chi fa test di sicurezza autorizzati) o per attaccare: conta cosa fa e con quale permesso, non la parola.',
      'Someone with deep computing skills. They can use them to defend (like people doing authorised security tests) or to attack: what matters is what they do and with what permission, not the word.'
    ),
    example: bi(
      'Un esperto pagato da un’azienda per cercare falle prima dei criminali è un hacker «etico».',
      'An expert paid by a company to find flaws before criminals is an “ethical” hacker.'
    ),
    definition: bi(
      'Chi ha grandi competenze informatiche. Può usarle per difendere (con un permesso, come nei test di sicurezza autorizzati) o per attaccare: conta cosa fa, non la parola.',
      'Someone with deep computing skills. They can use them to defend (with permission, as in authorised security tests) or to attack: what matters is what they do, not the word.'
    ),
    differs: bi(
      '«Hacker» non significa automaticamente criminale: chi attacca senza permesso è un criminale informatico, chi cerca falle con autorizzazione lavora per difendere.',
      '“Hacker” does not automatically mean criminal: someone attacking without permission is a cybercriminal, someone looking for flaws with authorisation works to defend.'
    ),
    related: ['malware', 'social-engineering']
  },
  {
    id: 'dark-web',
    term: 'Dark web',
    guide: 'blackmail-money-mules-and-identity-theft',
    level: 'base',
    plain: bi(
      'Una parte di internet raggiungibile solo con programmi particolari, dove non tutto è illegale ma dove i criminali vendono dati rubati, come password e carte.',
      'A part of the internet reachable only with special programs, where not everything is illegal but where criminals sell stolen data such as passwords and cards.'
    ),
    example: bi(
      'Le password di una fuga di dati finiscono in vendita lì, ed è per questo che vanno cambiate.',
      'The passwords from a data leak end up for sale there, which is why they must be changed.'
    ),
    definition: bi(
      'Parte di internet raggiungibile solo con programmi particolari, dove non tutto è illegale ma dove si vendono anche dati rubati come password e carte.',
      'A part of the internet reachable only with special programs, where not everything is illegal but stolen data such as passwords and cards are also sold.'
    ),
    differs: bi(
      'Non è «internet nascosto» da evitare per paura: serve sapere che le password di una fuga di dati possono finire lì, e cambiarle.',
      'It is not a “hidden internet” to fear: what matters is knowing that passwords from a data leak can end up there, and changing them.'
    ),
    related: ['data-breach', 'credential-stuffing']
  },
  {
    id: 'mitre-attack',
    term: 'MITRE ATT&CK',
    name: 'Adversarial Tactics, Techniques, and Common Knowledge',
    guide: 'from-alert-to-incident-soc-cases',
    level: 'advanced',
    definition: bi(
      'Catalogo pubblico di come agiscono gli attaccanti, organizzato per obiettivi e tecniche. Serve a dare un nome comune ai comportamenti osservati.',
      'A public catalogue of how attackers operate, organised by goals and techniques. It gives a common name to observed behaviours.'
    ),
    differs: bi(
      'Un codice ATT&CK descrive un comportamento, non prova da solo chi lo ha compiuto né che sia avvenuto.',
      'An ATT&CK code describes a behaviour; it does not prove alone who did it or that it happened.'
    ),
    related: ['ttp', 'edr']
  },
  {
    id: 'ttp',
    term: 'TTP',
    name: 'Tactics, Techniques and Procedures',
    guide: 'from-alert-to-incident-soc-cases',
    level: 'advanced',
    definition: bi(
      'Il modo di agire di un attaccante: obiettivi (tattiche), metodi (tecniche) e dettagli abituali (procedure). Aiutano a riconoscere un comportamento anche quando cambiano indirizzi e nomi di file.',
      'An attacker’s way of operating: goals (tactics), methods (techniques) and habitual details (procedures). They help recognise a behaviour even when addresses and file names change.'
    ),
    related: ['mitre-attack', 'ioc']
  },
  {
    id: 'edr',
    term: 'EDR',
    name: 'Endpoint Detection and Response',
    guide: 'from-alert-to-incident-soc-cases',
    level: 'advanced',
    definition: bi(
      'Programma sul computer che registra processi e connessioni, segnala comportamenti sospetti e permette di isolare il dispositivo.',
      'A program on the computer that records processes and connections, flags suspicious behaviours and lets you isolate the device.'
    ),
    differs: bi(
      'Un antivirus cerca file già noti; un EDR osserva ciò che il computer fa e lo registra per ricostruire cosa è successo.',
      'An antivirus looks for known files; an EDR watches what the computer does and records it to reconstruct what happened.'
    ),
    related: ['antivirus', 'log', 'alert']
  },
  {
    id: 'timeline',
    term: 'Cronologia (timeline)',
    name: 'Timeline',
    guide: 'reconstructing-a-mail-incident',
    level: 'advanced',
    definition: bi(
      'Elenco ordinato nel tempo di eventi provenienti da fonti diverse (posta, proxy, accessi, assistenza). Serve a vedere cause ed effetti; è affidabile solo se gli orari sono stati resi coerenti e se ogni riga indica la sua fonte.',
      'An ordered-in-time list of events from different sources (mail, proxy, sign-ins, help desk). It shows causes and effects; it is reliable only if the clocks have been made consistent and every row names its source.'
    ),
    related: ['log', 'incident']
  },
  {
    id: 'chain-of-custody',
    term: 'Catena di custodia',
    name: 'Chain of custody',
    guide: 'reconstructing-a-mail-incident',
    level: 'advanced',
    definition: bi(
      'Registro di chi ha avuto un’evidenza, quando, da dove l’ha presa e cosa ne ha fatto, con un’impronta (hash) che dimostri che non è cambiata. Senza di esso anche una prova autentica può diventare contestabile.',
      'A record of who held a piece of evidence, when, where it came from and what was done with it, with a fingerprint (hash) showing it did not change. Without it even authentic proof can become disputable.'
    ),
    related: ['hash', 'log']
  },
  {
    id: 'utc',
    term: 'UTC',
    name: 'Coordinated Universal Time',
    guide: 'reconstructing-a-mail-incident',
    level: 'intermediate',
    definition: bi(
      'Orario di riferimento mondiale, senza fusi né ora legale. Molti sistemi registrano in UTC; prima di confrontare due registri si annota il fuso di ciascuno, perché un’ora di scarto può rovesciare l’ordine degli eventi.',
      'The world reference time, without time zones or daylight saving. Many systems log in UTC; before comparing two logs you note each one’s zone, because an hour’s offset can reverse the order of events.'
    ),
    related: ['log', 'timeline']
  },
  {
    id: 'qr-code',
    term: 'Codice QR',
    name: 'QR code',
    guide: 'qr-codes-and-quishing',
    level: 'base',
    plain: bi(
      'Un quadrato di puntini che il telefono legge al posto tuo e che porta a un indirizzo web o avvia un’azione.',
      'A square of dots that your phone reads for you and that leads to a web address or starts an action.'
    ),
    example: bi(
      'Inquadri il codice sul menù di un locale e si apre il sito con il menù.',
      'You scan the code on a restaurant menu and the menu website opens.'
    ),
    definition: bi(
      'Codice a barre bidimensionale che contiene un testo, di solito un indirizzo web. Chi lo inquadra non vede la destinazione finché non apre il risultato, per questo può nascondere un indirizzo ostile.',
      'A two-dimensional barcode that holds a text, usually a web address. Whoever scans it does not see the destination until opening the result, which is why it can hide a hostile address.'
    ),
    related: ['quishing', 'url']
  },
  {
    id: 'iban',
    term: 'IBAN',
    name: 'International Bank Account Number',
    guide: 'job-investment-and-romance-scams',
    level: 'base',
    plain: bi(
      'Il numero lungo che identifica un conto in banca e serve a ricevere un bonifico.',
      'The long number that identifies a bank account and is used to receive a transfer.'
    ),
    example: bi(
      'Per farti pagare l’affitto, il padrone di casa ti dà il suo IBAN.',
      'To get the rent paid, your landlord gives you their IBAN.'
    ),
    definition: bi(
      'Codice che identifica un conto bancario. Chi lo conosce può inviarti denaro, non prelevarlo; ma un IBAN diverso da quello atteso in una fattura o in una richiesta è un segnale di frode da verificare.',
      'A code that identifies a bank account. Whoever knows it can send you money, not take it; but an IBAN different from the expected one in an invoice or a request is a fraud signal to verify.'
    ),
    related: ['bec', 'supplier-fraud']
  },
  {
    id: 'sms',
    term: 'SMS',
    name: 'Short Message Service',
    guide: 'sms-voice-and-messaging-scams',
    level: 'base',
    plain: bi(
      'Il messaggio di testo che arriva sul telefono con il numero, senza usare internet.',
      'The text message that arrives on your phone from a number, without using the internet.'
    ),
    example: bi(
      'Il corriere ti manda un SMS con l’orario di consegna.',
      'The courier sends you an SMS with the delivery time.'
    ),
    definition: bi(
      'Servizio di messaggi di testo della rete telefonica. Il mittente può essere un numero o un nome scelto da chi scrive, e un messaggio fraudolento può comparire nella stessa conversazione di quelli autentici.',
      'The text-message service of the phone network. The sender can be a number or a name chosen by whoever writes, and a fraudulent message can appear in the same thread as genuine ones.'
    ),
    related: ['smishing']
  },
  {
    id: 'pin',
    term: 'PIN',
    name: 'Personal Identification Number',
    guide: 'passwords-and-mfa',
    level: 'base',
    plain: bi(
      'Il codice breve e segreto che usi per sbloccare il telefono o pagare con la carta.',
      'The short secret code you use to unlock your phone or pay with your card.'
    ),
    example: bi('Digiti il PIN al bancomat per prelevare.', 'You type the PIN at the cash machine to withdraw.'),
    definition: bi(
      'Codice numerico personale che conferma che sei tu. Non va mai comunicato a nessuno, nemmeno a chi dice di essere della banca o dell’assistenza.',
      'A personal numeric code that confirms it is you. It must never be shared with anyone, not even with someone who says they are from the bank or support.'
    ),
    related: ['otp', 'mfa']
  }
];

import { bi, type Rule, type Localized, type Severity } from '../types';

function rule(
  id: string,
  group: string,
  severity: Severity,
  evidence: Localized,
  interpretation: Localized,
  limits: Localized,
  legitimate: Localized
): Rule {
  return {
    id,
    version: 1,
    correlationGroup: group,
    severity,
    evidence,
    interpretation,
    limits,
    legitimateExplanations: { it: [legitimate.it], en: [legitimate.en] }
  };
}

export const rules = {
  dmarc: rule(
    'auth.dmarc.fail',
    'auth-from',
    'high',
    bi('DMARC fallito per il dominio From', 'DMARC failed for the From domain'),
    bi(
      'Il server ricevente segnala che il messaggio non ha superato né SPF né DKIM allineati al dominio visibile nel campo From: è un indicatore forte di possibile spoofing del mittente.',
      'The receiving server reports that the message passed neither aligned SPF nor aligned DKIM for the visible From domain — a strong indicator of potential sender spoofing.'
    ),
    bi(
      'BiteRadar si basa sull’header Authentication-Results emesso al confine di fiducia e non ricalcola le firme crittografiche.',
      'BiteRadar relies on the Authentication-Results header stamped at the trust boundary and does not recompute cryptographic signatures.'
    ),
    bi(
      'Inoltri automatici o mailing list legacy che riscrivono il messaggio senza sigillare ARC possono causare un fail legittimo.',
      'Auto-forwarding or legacy mailing lists that alter the message without ARC sealing can trigger a benign failure.'
    )
  ),
  alignment: rule(
    'auth.alignment',
    'auth-from',
    'medium',
    bi('Identità autenticata su un altro dominio', 'A different domain authenticated'),
    bi(
      'SPF o DKIM sono tecnicamente validi, ma per un dominio organizzativo diverso da quello mostrato all’utente nel campo From (disallineamento di identità).',
      'SPF or DKIM technically passed, but for a different organizational domain than the one shown to the user in From (identity misalignment).'
    ),
    bi(
      'Il confronto organizzativo si basa sulla Public Suffix List: sottodomini dello stesso dominio risultano allineati, domini terzi no.',
      'Organizational matching uses the Public Suffix List: subdomains of the same organization align, whereas third-party domains do not.'
    ),
    bi(
      'Fornitori SaaS o piattaforme CRM che inviano per conto del cliente senza configurare un sottodominio DKIM/Return-Path dedicato.',
      'SaaS vendors or CRM platforms sending on a client’s behalf without a dedicated aligned DKIM or Return-Path subdomain.'
    )
  ),
  conflict: rule(
    'auth.conflict',
    'auth-conflict',
    'medium',
    bi('Risultati di autenticazione discordanti', 'Conflicting authentication results'),
    bi(
      'Due intestazioni Authentication-Results riportano esiti opposti (pass e fail) per la stessa identità: può indicare un header iniettato prima del confine di fiducia o un passaggio su gateway intermedio.',
      'Two Authentication-Results headers report opposite outcomes (pass and fail) for the same identity — a sign of pre-boundary header injection or intermediate gateway re-evaluation.'
    ),
    bi(
      'Solo gli header aggiunti dal ricevente sul confine di fiducia sono attendibili; quelli precedenti possono essere forgiati dal mittente.',
      'Only headers stamped by the receiver at the trust boundary are trustworthy; earlier headers can be forged by the sender.'
    ),
    bi(
      'Gateway antispam aziendali in cascata con regole locali diverse da quelle del provider finale.',
      'Cascaded corporate mail gateways applying different local policy checks before final delivery.'
    )
  ),
  bec: rule(
    'identity.role',
    'identity',
    'medium',
    bi('Ruolo aziendale su casella gratuita', 'Business role on a free mailbox'),
    bi(
      'Il nome visualizzato richiama una funzione aziendale (es. Direzione, Amministrazione, Finance), ma l’indirizzo reale appartiene a un provider gratuito. Pattern tipico di BEC (Business Email Compromise) e frodi sui pagamenti.',
      'The display name claims a corporate role (e.g. Executive, Finance, Payroll), while the actual address belongs to a free webmail provider — a classic BEC and payment-fraud pattern.'
    ),
    bi(
      'SPF, DKIM e DMARC possono risultare comunque validi perché l’attaccante usa legittimamente una casella gratuita reale; la tecnica non verifica la persona.',
      'SPF, DKIM and DMARC may still pass because the attacker genuinely owns the free mailbox; technical authentication cannot verify human identity.'
    ),
    bi(
      'Consulenti esterni o piccole attività che operano legittimamente tramite webmail personale.',
      'Independent contractors or small businesses legitimately operating via personal webmail.'
    )
  ),
  impersonation: rule(
    'identity.display',
    'display',
    'medium',
    bi('Il nome visualizzato mostra un altro indirizzo', 'Display name shows a different address'),
    bi(
      'Nel campo visualizzato (Display Name) è stato inserito un indirizzo email appartenente a un dominio diverso da quello reale del mittente, sfruttando i client che mostrano solo il nome.',
      'An email address from a different domain was placed inside the Display Name field to mislead clients that hide the underlying address.'
    ),
    bi(
      'Il Display Name è testo libero secondo RFC 5322: non è coperto da alcun controllo di autenticazione DMARC.',
      'Display Name is free-form text under RFC 5322 and is not constrained by DMARC alignment.'
    ),
    bi(
      'Alcuni sistemi di inoltro o helpdesk citano l’indirizzo del richiedente nel campo nome visualizzato.',
      'Some forwarding tools or helpdesks quote the requester’s address inside the display name.'
    )
  ),
  invisibleChars: rule(
    'identity.invisible',
    'invisible',
    'medium',
    bi('Caratteri Unicode invisibili o bidirezionali', 'Invisible or bidirectional Unicode characters'),
    bi(
      'Il nome visualizzato contiene caratteri di controllo invisibili o bidirezionali (zero-width / bidi override) spesso impiegati per eludere filtri testuali o mascherare l’ordine reale dei caratteri.',
      'The display name contains zero-width or bidirectional Unicode control characters often used to evade filters or invert apparent text order.'
    ),
    bi(
      'Il controllo ispeziona esclusivamente i codepoint del testo estratto senza interpretare layout esterni.',
      'Detection checks extracted text codepoints locally without rendering external formatting.'
    ),
    bi(
      'Testi copiati da editor o firme automatiche contenenti marcatori di direzione per lingue miste (RTL/LTR).',
      'Signatures copied from rich editors carrying harmless directional markers for mixed-script text.'
    )
  ),
  reply: rule(
    'identity.reply',
    'reply',
    'medium',
    bi('Risposta su un dominio diverso', 'Reply goes to a different domain'),
    bi(
      'Se l’utente preme “Rispondi”, il client invierà il messaggio a un dominio diverso rispetto al mittente visibile, deviando risposte riservate o conferme verso terzi.',
      'Hitting Reply will route the response to a different domain than the visible sender, potentially exfiltrating sensitive replies to a third party.'
    ),
    bi(
      'Un Reply-To su dominio esterno è ambiguo da solo, ma diventa ad alto rischio se combinato con esiti di autenticazione deboli o richieste urgenti.',
      'An external Reply-To is ambiguous in isolation, but becomes high risk when paired with auth anomalies or urgent requests.'
    ),
    bi(
      'Piattaforme di ticketing, sondaggi o caselle condivise gestite da un fornitore esterno.',
      'Ticketing systems, survey platforms or shared inboxes operated by an external vendor.'
    )
  ),
  typosquat: rule(
    'link.typosquat',
    'typosquat',
    'medium',
    bi('Dominio quasi identico (typosquatting)', 'Near-match lookalike domain (typosquatting)'),
    bi(
      'Un dominio nei link o nel Reply-To differisce per pochissimi caratteri o sostituzioni visive (es. 1/l, 0/o, rn/m) rispetto al dominio del mittente: tecnica tipica per imitare infrastrutture reali.',
      'A domain in links or Reply-To differs by only one or two characters or visual ASCII substitutions (e.g. 1/l, 0/o, rn/m) from the sender domain — a common brand/domain impersonation trick.'
    ),
    bi(
      'Il confronto misura distanza di editing e scheletro visivo ASCII rispetto al dominio mittente senza interrogare registri WHOIS.',
      'Matching compares ASCII visual skeletons and edit distance against the sender domain without external WHOIS lookups.'
    ),
    bi(
      'Aziende che gestiscono marchi con nomi molto simili su domini secondari distinti.',
      'Organizations operating similarly named brands across separate secondary domains.'
    )
  ),
  bounce: rule(
    'identity.return',
    'return',
    'low',
    bi('Dominio di rimbalzo diverso', 'Different bounce domain'),
    bi(
      'Il Return-Path (indirizzo di trasporto per gli errori di consegna) appartiene a un dominio diverso dal From visibile. È normale per i distributori email (ESP), ma merita verifica se manca contesto di lista.',
      'The Return-Path (envelope sender for bounce handling) belongs to a different domain than the visible From. Standard for external ESPs, though worth noting if mailing context is absent.'
    ),
    bi(
      'Indizio a bassa severità: va correlato con List-Id, allineamento DKIM e contenuto del messaggio.',
      'Low-severity indicator: interpret alongside List-Id headers, DKIM alignment and message context.'
    ),
    bi(
      'Newsletter o comunicazioni transazionali distribuite tramite un provider di invio autorizzato.',
      'Newsletters or transactional notifications dispatched via an authorized email service provider.'
    )
  ),
  link: rule(
    'link.mismatch',
    'links',
    'medium',
    bi('Il link mostra un dominio diverso dalla destinazione', 'Link label and destination differ'),
    bi(
      'Il testo visibile del collegamento assomiglia a un URL legittimo, ma l’attributo href punta a un altro host: tecnica tipica per nascondere pagine di credential harvesting.',
      'The visible anchor text mimics a trusted URL while the underlying href points to a different host — a common technique to disguise credential-harvesting pages.'
    ),
    bi(
      'BiteRadar estrae e confronta gli URL staticamente senza effettuare alcuna richiesta HTTP verso la destinazione.',
      'BiteRadar extracts and compares URLs statically without making any HTTP request to the destination.'
    ),
    bi(
      'Link di tracciamento clic usati da piattaforme di email marketing o riscritture sicurezza (URL defense) aziendali.',
      'Click-tracking wrappers from marketing platforms or corporate secure-email gateway URL rewriters.'
    )
  ),
  redirect: rule(
    'link.redirect',
    'redirect',
    'medium',
    bi('Schema URI pericoloso o redirect annidato esterno', 'Dangerous URI scheme or external nested redirect'),
    bi(
      'Un collegamento incorpora uno schema eseguibile/locale (es. javascript:, data:, ms-msdt:) oppure un parametro redirect (?url=, ?next=) verso un dominio esterno diverso dall’host visibile.',
      'A link carries a dangerous non-HTTP scheme (e.g. javascript:, data:, ms-msdt:) or a redirect query parameter (?url=, ?next=) pointing to an unrelated external host.'
    ),
    bi(
      'Analisi puramente statica sull’HTML e sui parametri URL estratti, con esecuzione sempre bloccata nella sandbox.',
      'Purely static inspection over extracted HTML and URL query parameters, with execution strictly blocked in the sandbox.'
    ),
    bi(
      'Link di redirect OAuth/marketing leciti che incapsulano URL di destinazione del partner.',
      'Legitimate marketing or SSO callbacks wrapping an authorized partner target URL.'
    )
  ),
  ipLink: rule(
    'link.ip',
    'link-ip',
    'medium',
    bi('Un link punta a un indirizzo IP', 'A link points to an IP address'),
    bi(
      'L’URL utilizza un indirizzo IP numerico (IPv4 o IPv6) al posto di un nome a dominio, aggirando i controlli di reputazione sui domini e nascondendo l’identità del server.',
      'The URL uses a raw numeric IP literal (IPv4 or IPv6) instead of a hostname, bypassing domain-based recognition and obscuring server ownership.'
    ),
    bi(
      'La presenza di un IP viene rilevata staticamente; l’app non contatta mai l’endpoint.',
      'The IP literal is detected purely via static parsing; the application never contacts the endpoint.'
    ),
    bi(
      'Pannelli interni temporanei, laboratori didattici o notifiche di apparati di rete locali.',
      'Internal staging panels, lab exercises or local network-appliance alerts.'
    )
  ),
  lookalike: rule(
    'link.confusable',
    'idn',
    'medium',
    bi('Caratteri simili a lettere latine', 'Characters resemble Latin letters'),
    bi(
      'Il dominio contiene caratteri Unicode/IDN (o Punycode xn--) visivamente quasi identici alle lettere latine (attacco omografo), usati per imitare marchi noti.',
      'The domain uses Unicode/IDN characters (or Punycode xn--) visually similar to Latin letters (homograph attack) to impersonate a familiar brand.'
    ),
    bi(
      'L’analisi applica lo scheletro Unicode (UTR #39) in locale senza interrogare registri esterni.',
      'Detection applies Unicode confusable skeleton matching (UTR #39) locally without querying external registries.'
    ),
    bi(
      'Domini internazionalizzati legittimi registrati in lingue con alfabeti non latini o segni diacritici.',
      'Legitimate internationalized domain names registered in non-Latin scripts or accented alphabets.'
    )
  ),
  hiddenText: rule(
    'body.hidden',
    'hidden',
    'low',
    bi('Testo nascosto nel corpo HTML', 'Hidden text in the HTML body'),
    bi(
      'Il corpo HTML contiene testo reso invisibile con stili (display:none, font-size:0, opacity:0, altezza zero con overflow nascosto, testo fuori schermo, colore del testo uguale allo sfondo con contrasto inferiore a 1,2:1). Si usa per ingannare i filtri antispam con parole innocue o per nascondere contenuto al lettore.',
      'The HTML body contains text made invisible through styling (display:none, font-size:0, opacity:0, zero height with hidden overflow, off-screen text, text colour matching its background at a contrast ratio below 1.2:1). It is used to poison spam filters with harmless words or to hide content from the reader.'
    ),
    bi(
      'BiteRadar legge soltanto lo stile in linea degli elementi (colore e sfondo dichiarati sullo stesso elemento o su un antenato): fogli di stile, classi CSS e immagini di sfondo non sono valutati.',
      'BiteRadar reads inline styles only (colour and background declared on the same element or an ancestor): stylesheets, CSS classes and background images are not evaluated.'
    ),
    bi(
      'I preheader di newsletter e notifiche transazionali nascondono volutamente una breve anteprima, spesso riempita con spazi invisibili.',
      'Newsletter and transactional preheaders intentionally hide a short preview line, often padded with invisible spaces.'
    )
  ),
  messageId: rule(
    'trace.messageid',
    'messageid',
    'low',
    bi('Message-ID di un dominio estraneo al mittente', 'Message-ID from a domain unrelated to the sender'),
    bi(
      'Il Message-ID, generato dal sistema che ha creato il messaggio, appartiene a un dominio diverso sia dal From sia dal Return-Path. Può indicare un invio da un software o da un server non legato al dominio mostrato.',
      'The Message-ID, generated by the system that created the message, belongs to a domain different from both From and Return-Path — it may point to software or a server unrelated to the displayed sender.'
    ),
    bi(
      'Il Message-ID è scelto dal mittente e non è autenticato: è un indizio di coerenza, mai una prova.',
      'The Message-ID is chosen by the sender and is not authenticated: it is a consistency hint, never proof.'
    ),
    bi(
      'Piattaforme di invio, helpdesk e CRM che generano i propri identificativi per conto di un cliente.',
      'Sending platforms, helpdesks and CRMs that generate their own identifiers on behalf of a customer.'
    )
  ),
  qrCode: rule(
    'body.qr',
    'qr',
    'medium',
    bi(
      'Invito a inquadrare un codice QR senza link verificabili',
      'Request to scan a QR code with no inspectable link'
    ),
    bi(
      'Il testo invita a inquadrare un codice QR e il messaggio contiene immagini o allegati ma nessun collegamento estraibile. Il QR sposta l’apertura dell’indirizzo sul telefono, fuori dai controlli sui link del gateway e senza poterne leggere la destinazione (quishing).',
      'The text asks the reader to scan a QR code, while the message carries images or attachments but no extractable link. The QR moves the open to a phone, outside gateway link checks and without a readable destination (quishing).'
    ),
    bi(
      'BiteRadar non decodifica le immagini: rileva il testo dell’invito, non il contenuto del codice. Un QR può trovarsi anche in un PDF.',
      'BiteRadar does not decode images: it detects the invitation wording, not the code content. A QR may also sit inside a PDF.'
    ),
    bi(
      'Configurazione di app di autenticazione, biglietti, ricevute e pagamenti che usano QR per scelta di design.',
      'Authenticator-app enrolment, tickets, receipts and payments that use QR codes by design.'
    )
  ),
  hopAnomaly: rule(
    'trace.timestamp',
    'trace',
    'low',
    bi('Salto temporale anomalo nei server Received', 'Backward timestamp jump in Received hops'),
    bi(
      'Uno dei salti Received presenta una data precedente di oltre 10 minuti rispetto al nodo precedente nella catena di consegna: possibile sintomo di orologio non sincronizzato o header pre-iniettato.',
      'A Received hop carries a timestamp more than 10 minutes earlier than the preceding relay — a sign of clock skew or pre-injected headers.'
    ),
    bi(
      'I server di posta con fusi o NTP mal configurati possono generare differenze negative senza intento malevolo.',
      'Mail relays with misconfigured NTP clocks can produce negative deltas without malicious tampering.'
    ),
    bi(
      'Disallineamento NTP su un gateway intermedio o coda di smistamento interna.',
      'Harmless NTP clock drift on an intermediate gateway or local relay queue.'
    )
  ),
  dkim: rule(
    'auth.dkim.missing',
    'dkim',
    'low',
    bi('Firma DKIM assente', 'DKIM signature absent'),
    bi(
      'Non è presente alcuna intestazione DKIM-Signature nel messaggio analizzato: manca quindi una firma crittografica che leghi contenuto e intestazioni al dominio mittente.',
      'No DKIM-Signature header was found in the inspected message, meaning there is no cryptographic signature binding body and headers to a sending domain.'
    ),
    bi(
      'Alcuni client o estratti parziali tagliano gli header DKIM prima della copia.',
      'Some mail clients or partial excerpts strip DKIM headers before export.'
    ),
    bi(
      'Server SMTP datati o notifiche applicative interne che si affidano al solo record SPF.',
      'Legacy SMTP relays or internal application mailers relying solely on SPF.'
    )
  ),
  urgency: rule(
    'body.urgency',
    'language',
    'low',
    bi('Richiesta urgente', 'Urgent language'),
    bi(
      'Il testo contiene marcatori di urgenza immediata: una leva psicologica frequente nel social engineering per spingere la vittima ad agire prima di verificare.',
      'The message uses immediate-urgency framing — a common social-engineering lever designed to rush the recipient past normal verification.'
    ),
    bi(
      'Segnale contestuale a basso peso: le parole chiave da sole non provano un intento malevolo.',
      'Low-weight contextual signal: urgency wording alone never proves malicious intent.'
    ),
    bi(
      'Comunicazioni operative reali con scadenze ravvicinate o avvisi di servizio.',
      'Genuine operational messages with tight deadlines or service alerts.'
    )
  ),
  file: rule(
    'attachment.flags',
    'file',
    'medium',
    bi('Allegato da esaminare', 'Attachment needs review'),
    bi(
      'I metadati o la firma binaria dell’allegato segnalano strutture potenzialmente attive (es. macro VBA, PDF con azioni o file incorporati, HTML smuggling, ZIP cifrati, ISO/LNK o doppie estensioni).',
      'Attachment metadata or magic-byte signatures indicate active or high-risk capabilities (e.g. VBA macros, active PDF actions, HTML smuggling, encrypted ZIPs, ISO/LNK containers or double extensions).'
    ),
    bi(
      'BiteRadar ispeziona esclusivamente i byte iniziali e i metadati in locale, senza eseguire macro né effettuare scansioni antivirus.',
      'BiteRadar inspects magic bytes and metadata locally without executing macros or running antivirus signatures.'
    ),
    bi(
      'Moduli aziendali legittimi con macro firmate o pacchetti documentali complessi.',
      'Legitimate corporate spreadsheets with signed macros or bundled document archives.'
    )
  )
};

export function ruleGuideSlug(ruleId: string): string {
  switch (ruleId) {
    case 'auth.dmarc.fail':
    case 'auth.alignment':
    case 'auth.conflict':
    case 'auth.dkim.missing':
      return 'authentication';
    case 'identity.role':
    case 'identity.reply':
      return 'payments';
    case 'identity.display':
    case 'identity.invisible':
    case 'trace.timestamp':
    case 'trace.messageid':
    case 'identity.return':
      return 'headers';
    case 'link.mismatch':
    case 'link.ip':
    case 'link.confusable':
    case 'link.typosquat':
      return 'links-and-spoofing';
    case 'link.redirect':
      return 'oauth-and-cloud-phishing';
    case 'body.urgency':
      return 'social-engineering';
    case 'body.hidden':
      return 'html-email-tracking-and-hidden-content';
    case 'body.qr':
      return 'qr-codes-and-quishing';
    case 'attachment.flags':
      return 'attachment-and-container-analysis';
    default:
      return 'forensic-triage';
  }
}

export const dmarcFailAligned = rules.dmarc;
export const RULES = Object.values(rules);

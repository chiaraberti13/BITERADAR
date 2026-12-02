import { bi, type Localized } from '../types';

export type GameAnswer = 'legitimate' | 'phishing' | 'verify-elsewhere';
export type Level = 1 | 2 | 3;

export interface ScenarioClues {
  from: string;
  replyTo?: string;
  returnPath?: string;
  auth: string;
  link?: string;
  attachment?: string;
  context: Localized;
}

export interface Scenario {
  id: string;
  level: Level;
  title: Localized;
  observed: Localized;
  whyItMatters: Localized;
  whatYouCannotConclude: Localized;
  safeAction: Localized;
  answer: GameAnswer;
  guideSlug?: string;
  clues?: ScenarioClues;
}

type Row = {
  title: Localized;
  observed: Localized;
  answer: GameAnswer;
  why: Localized;
  guideSlug: string;
  clues: ScenarioClues;
};

const rows: Row[] = [
  {
    title: bi('Prestito rinnovato', 'Renewed loan'),
    observed: bi(
      'Ricevi la ricevuta di rinnovo di un libro della biblioteca. Aprendo il portale della biblioteca dai tuoi segnalibri (senza cliccare l’email), trovi esattamente lo stesso prestito e la nuova data di restituzione.',
      'You receive a receipt for a renewed library book. Opening the library portal from your own bookmark (without clicking the email), you see the exact same loan and updated due date.'
    ),
    answer: 'legitimate',
    why: bi(
      'Il riscontro indipendente sul portale ufficiale, unito ad autenticazione allineata e link coerente, collega il messaggio a un’operazione reale.',
      'Independent confirmation inside the official portal, paired with aligned authentication and a matching link, ties the email to a genuine transaction.'
    ),
    guideSlug: 'headers',
    clues: {
      from: '"Biblioteca Civica" <prestiti@biblioteca.example>',
      auth: 'spf=pass · dkim=pass · dmarc=pass (header.from=biblioteca.example)',
      link: 'https://catalogo.biblioteca.example/prestiti/4821',
      context: bi(
        'Operazione avviata da te; i dettagli nel tuo account corrispondono.',
        'Action initiated by you; details match your logged-in account.'
      )
    }
  },
  {
    title: bi('Reset password non richiesto', 'Unrequested password reset'),
    observed: bi(
      'Ricevi un avviso urgente di reset password che non hai mai richiesto. Il pulsante rimanda a un dominio quasi identico a quello aziendale (una lettera sostituita) e il controllo DMARC risulta fallito.',
      'You get an urgent password-reset alert you never requested. The button points to a lookalike domain with a substituted character and DMARC fails.'
    ),
    answer: 'phishing',
    why: bi(
      'DMARC fallito, assenza di richiesta da parte tua e dominio visivamente ingannevole verso una pagina di credenziali compongono un tentativo chiaro di credential harvesting.',
      'Failed DMARC, an unsolicited trigger and a lookalike credential URL together identify a clear credential-harvesting attempt.'
    ),
    guideSlug: 'passwords-and-mfa',
    clues: {
      from: '"Supporto Account" <sicurezza@portale-azienda.example>',
      replyTo: 'recovery@assistenza-portale.example',
      auth: 'spf=fail · dkim=none · dmarc=fail (p=REJECT)',
      link: 'Label: portale-azienda.example → Target: hxxps://portale-az1enda[.]example/reset',
      context: bi(
        'Richiesta non sollecitata con scadenza di 30 minuti.',
        'Unsolicited request imposing a 30-minute deadline.'
      )
    }
  },
  {
    title: bi('Cambio IBAN fornitore', 'Supplier bank-detail change'),
    observed: bi(
      'Un fornitore abituale scrive chiedendo di aggiornare l’IBAN per le prossime fatture. SPF, DKIM e DMARC risultano tutti superati sul dominio atteso, ma non hai ancora sentito il referente aziendale.',
      'A regular supplier writes asking to update the IBAN for upcoming invoices. SPF, DKIM and DMARC all pass for the expected domain, yet you have not spoken with the supplier contact.'
    ),
    answer: 'verify-elsewhere',
    why: bi(
      'Un account reale del fornitore potrebbe essere stato compromesso: l’autenticazione tecnica prova il dominio di invio, ma non autorizza variazioni bancarie senza conferma fuori banda.',
      'A real supplier inbox may be compromised: technical auth proves the sending domain, not authority to alter payment coordinates without out-of-band confirmation.'
    ),
    guideSlug: 'payments',
    clues: {
      from: '"Amministrazione Alfa" <fatture@fornitore-alfa.example>',
      auth: 'spf=pass · dkim=pass · dmarc=pass (header.from=fornitore-alfa.example)',
      context: bi(
        'Prima modifica bancaria comunicata solo via email; nessun riscontro telefonico in anagrafica.',
        'First bank-detail change sent solely via email; no phone check against master vendor records.'
      )
    }
  },
  {
    title: bi('Promemoria di scadenza', 'Deadline reminder'),
    observed: bi(
      'Arriva un promemoria per un appuntamento previsto domani alle 10:00. Controllando la tua agenda personale, l’incontro esiste con lo stesso codice prenotazione e il messaggio non chiede credenziali né clic urgenti.',
      'A reminder arrives for an appointment tomorrow at 10:00. Checking your own calendar, the booking exists with the same reference code and the email asks for neither credentials nor urgent clicks.'
    ),
    answer: 'legitimate',
    why: bi(
      'La corrispondenza con un impegno già registrato in autonomia e la coerenza tecnica degli header confermano la legittimità dell’avviso.',
      'Alignment with an independently booked appointment and consistent header telemetry confirm the reminder is legitimate.'
    ),
    guideSlug: 'headers',
    clues: {
      from: '"Sportello Prenotazioni" <noreply@servizi.example>',
      auth: 'spf=pass · dkim=pass · dmarc=pass (header.from=servizi.example)',
      context: bi(
        'Codice pratica #PR-904 presente nella ricevuta salvata al momento della prenotazione.',
        'Reference #PR-904 matches the receipt saved when booking.'
      )
    }
  },
  {
    title: bi('Codice usa-e-getta richiesto', 'One-time code requested'),
    observed: bi(
      'Un messaggio seguito da una telefonata chiede di comunicare il codice OTP a 6 cifre appena arrivato via SMS per “completare la migrazione di sicurezza”. Un link porta a un modulo esterno su IP numerico.',
      'An email followed by a phone call asks you to share the 6-digit OTP just sent via SMS to “complete the security migration”. A link points to an external form hosted on a raw IP.'
    ),
    answer: 'phishing',
    why: bi(
      'Nessun team IT legittimo chiede codici OTP/MFA personali né ospita portali di accesso su indirizzi IP numerici con autenticazione assente.',
      'No legitimate IT team asks for personal OTP/MFA codes or hosts login forms on bare IP literals without authentication.'
    ),
    guideSlug: 'social-engineering',
    clues: {
      from: '"IT Service Desk" <helpdesk@migrazione-it.example>',
      auth: 'spf=softfail · dkim=none · dmarc=fail',
      link: 'hxxps://203[.]0[.]113[.]45/sso-otp',
      context: bi(
        'Pressione telefonica simultanea per ottenere il secondo fattore MFA.',
        'Simultaneous phone pressure to harvest the second-factor token.'
      )
    }
  },
  {
    title: bi('Fattura inattesa', 'Unexpected invoice'),
    observed: bi(
      'Un fornitore con cui collabori invia un PDF intitolato “Saldo ordine #7741”, ma nei tuoi registri quell’ordine non compare. L’email proviene comunque dal dominio reale del fornitore.',
      'A supplier you work with sends a PDF titled “Order settlement #7741”, yet that order does not appear in your records. The email still originates from the supplier’s real domain.'
    ),
    answer: 'verify-elsewhere',
    why: bi(
      'Un errore contabile o una compromissione della casella del fornitore producono lo stesso sintomo: prima di aprire o pagare, occorre verificare con il referente noto.',
      'An accounting mix-up and a compromised vendor mailbox look identical at first glance: verify with your known contact before opening or paying.'
    ),
    guideSlug: 'payments',
    clues: {
      from: '"Contabilità Beta" <billing@beta-forniture.example>',
      auth: 'spf=pass · dkim=pass · dmarc=pass',
      attachment: 'Saldo_7741.pdf · 184 KB (nessun ordine #7741 in ERP)',
      context: bi(
        'Discrepanza tra numero d’ordine dichiarato e registro acquisti interno.',
        'Mismatch between claimed purchase order and internal procurement ledger.'
      )
    }
  },
  {
    title: bi('Mittente della newsletter', 'Newsletter sender'),
    observed: bi(
      'Una newsletter a cui sei iscritto mostra un Return-Path appartenente a un servizio di distribuzione esterno (`mailer.example`). Gli header includono `List-Id`, `DKIM` è firmata dal dominio dell’editore e il numero è visibile anche sul sito ufficiale.',
      'A newsletter you subscribed to shows a Return-Path belonging to an external distributor (`mailer.example`). Headers include `List-Id`, `DKIM` is signed by the publisher domain, and the issue also lives on the official site.'
    ),
    answer: 'legitimate',
    why: bi(
      'I servizi di invio massivo (ESP) usano il proprio Return-Path per gestire i rimbalzi, mantenendo l’allineamento DMARC grazie alla firma DKIM sul dominio dell’editore.',
      'Email service providers (ESPs) use their own Return-Path for bounce handling while keeping DMARC aligned via the publisher’s DKIM signature.'
    ),
    guideSlug: 'authentication',
    clues: {
      from: '"Rivista Tecnica" <redazione@rivista.example>',
      returnPath: '<bounce-419@mailer.example>',
      auth: 'spf=pass (mailer.example) · dkim=pass (rivista.example) · dmarc=pass',
      context: bi(
        'Presenti header List-Id e List-Unsubscribe coerenti.',
        'Consistent List-Id and List-Unsubscribe headers present.'
      )
    }
  },
  {
    title: bi('Documento condiviso', 'Shared document'),
    observed: bi(
      'Ricevi una notifica di condivisione file apparentemente inviata da un collega. L’etichetta del pulsante cita il tuo cloud aziendale, ma l’URL di destinazione punta a un dominio esterno appena creato e il mittente reale è un indirizzo diverso.',
      'You receive a file-share alert seemingly from a colleague. The button text names your corporate cloud, yet the underlying URL targets a newly registered external domain and the real sender differs.'
    ),
    answer: 'phishing',
    why: bi(
      'Mascheramento del nome visualizzato (Display Name Spoofing) combinato con href mismatch su dominio estraneo è una tecnica classica per rubare credenziali SSO.',
      'Display-name spoofing paired with an href mismatch to an unfamiliar domain is a textbook SSO credential-theft lure.'
    ),
    guideSlug: 'oauth-and-cloud-phishing',
    clues: {
      from: '"collega@azienda.example" <notifiche@share-docs-cloud.example>',
      auth: 'spf=pass (share-docs-cloud.example) · dkim=pass · dmarc=pass',
      link: 'Label: drive.azienda.example → Target: hxxps://share-docs-cloud[.]example/auth',
      context: bi(
        'Nota: DMARC passa sul dominio dell’attaccante, non su quello dell’azienda imitata.',
        'Note: DMARC passes on the attacker’s own domain, not the impersonated company.'
      )
    }
  },
  {
    title: bi('Nuova responsabile', 'New manager'),
    observed: bi(
      'Un messaggio da una casella di webmail personale porta il nome visualizzato della “Nuova Direttrice Operativa” e chiede con urgenza l’elenco aggiornato di fornitori e stipendi perché “non ha ancora accesso alla VPN”.',
      'A message from a personal webmail account carries the display name “New Operations Director” and urgently asks for the updated supplier and payroll list because she “does not have VPN access yet”.'
    ),
    answer: 'verify-elsewhere',
    why: bi(
      'Chiunque può impostare qualsiasi ruolo aziendale nel Display Name di una webmail gratuita; urgenza e aggiramento dei canali interni impongono verifica su directory aziendale.',
      'Anyone can set an executive title in a free webmail display name; urgency and bypassing internal tools demand verification via your internal directory.'
    ),
    guideSlug: 'payments',
    clues: {
      from: '"Direttrice Operativa" <direzione.op.2026@outlook.com>',
      auth: 'spf=pass · dkim=pass · dmarc=pass (header.from=outlook.com)',
      context: bi(
        'Casella gratuita esterna + richiesta di dati riservati in urgenza.',
        'Free external webmail + urgent request for sensitive records.'
      )
    }
  },
  {
    title: bi('Bonifico del fornitore', 'Supplier wire request'),
    observed: bi(
      'Una richiesta di pagamento immediato supera DMARC sul dominio del fornitore, ma il Reply-To devia le risposte su un dominio simile registrato ieri e l’avviso SOC segnala una compromissione in corso su quella casella.',
      'An immediate wire request passes DMARC on the supplier’s domain, yet Reply-To diverts answers to a lookalike domain registered yesterday and a SOC bulletin flags that mailbox as compromised.'
    ),
    answer: 'phishing',
    why: bi(
      'La compromissione di un account legittimo produce email con DMARC valido; Reply-To su dominio clone e conferma di compromissione qualificano l’attacco.',
      'A compromised legitimate mailbox emits DMARC-passing mail; a clone Reply-To domain and compromise telemetry confirm the attack.'
    ),
    guideSlug: 'payments',
    clues: {
      from: '"Pagamenti Fornitore" <cassa@fornitore.example>',
      replyTo: 'cassa@fornltore-pay.example',
      auth: 'spf=pass · dkim=pass · dmarc=pass (fornitore.example)',
      context: bi(
        'Reply-To su dominio typosquatted + avviso di compromissione lato fornitore.',
        'Typosquatted Reply-To domain + active compromise advisory on supplier tenant.'
      )
    }
  },
  {
    title: bi('Risposta a un ticket', 'Ticket reply'),
    observed: bi(
      'La risposta a una richiesta di assistenza che hai aperto stamattina ha il Reply-To sul dominio della piattaforma di ticketing. Aprendo il portale dai tuoi segnalibri trovi esattamente lo stesso messaggio nel thread del ticket.',
      'A reply to a support request you opened this morning uses a Reply-To on the ticketing platform’s domain. Opening the portal from your bookmark shows the exact same reply in your ticket thread.'
    ),
    answer: 'legitimate',
    why: bi(
      'I sistemi di helpdesk SaaS usano spesso un proprio dominio nel Reply-To per instradare le risposte nel ticket; il riscontro sul portale noto lo conferma.',
      'SaaS helpdesks routinely use their own Reply-To domain to thread replies; checking the known portal directly confirms it.'
    ),
    guideSlug: 'headers',
    clues: {
      from: '"Supporto Fornitore" <support@fornitore.example>',
      replyTo: 'reply+tk9182@inbound.helpdesk-saas.example',
      auth: 'spf=pass · dkim=pass · dmarc=pass',
      context: bi('Ticket #TK-9182 aperto da te poche ore prima.', 'Ticket #TK-9182 opened by you a few hours earlier.')
    }
  },
  {
    title: bi('Invito in calendario', 'Calendar invite'),
    observed: bi(
      'Ricevi un invito `.ics` per una revisione di bilancio da un organizzatore esterno sconosciuto. Sai che è prevista una riunione su quel tema questa settimana, ma a un orario e con un referente diverso.',
      'You receive an `.ics` invite for a budget review from an unknown external organizer. You know a meeting on that topic is scheduled this week, yet at a different time and with a different host.'
    ),
    answer: 'verify-elsewhere',
    why: bi(
      'La coincidenza tematica non basta quando organizzatore e orario non corrispondono: un invito calendario può veicolare link malevoli.',
      'Topic plausibility is not enough when organizer and time mismatch: calendar invites are often used to slip phishing links into calendars.'
    ),
    guideSlug: 'headers',
    clues: {
      from: 'external-coord@calendar-invite.example',
      auth: 'spf=pass · dkim=none · dmarc=none',
      attachment: 'invite.ics',
      context: bi(
        'Disallineamento di orario e organizzatore rispetto al calendario interno.',
        'Time and organizer mismatch against your internal schedule.'
      )
    }
  },
  {
    title: bi('Avviso inoltrato in lista', 'Forwarded list notice'),
    observed: bi(
      'Un messaggio distribuito da una mailing list universitaria mostra DKIM fallito perché il server della lista ha aggiunto un footer al testo e modificato l’oggetto. Gli header ARC riportano `cv=pass` e il portale del dipartimento pubblica lo stesso avviso.',
      'A message distributed by a university mailing list shows DKIM failing because the list server appended a footer and tagged the subject. ARC headers record `cv=pass` and the department portal displays the same notice.'
    ),
    answer: 'legitimate',
    why: bi(
      'Le mailing list che alterano corpo o oggetto rompono la firma DKIM originaria; ARC documenta la validità iniziale e la fonte ufficiale conferma il contenuto.',
      'Mailing lists that alter bodies or subjects break the original DKIM signature; ARC records prior validity and the official portal confirms the content.'
    ),
    guideSlug: 'authentication',
    clues: {
      from: '"Segreteria Dip." <avvisi@dipartimento.example>',
      auth: 'dkim=fail (body hash did not verify) · ARC-Seal: cv=pass · List-Id: <corso.lists.example>',
      context: bi(
        'Avviso identico pubblicato sul portale ufficiale del dipartimento.',
        'Identical notice published on the department’s official portal.'
      )
    }
  },
  {
    title: bi('Richiesta di pagamento autenticata', 'Authenticated payment request'),
    observed: bi(
      'Un dirigente interno chiede via email di saldare una fattura fuori budget entro oggi. SPF, DKIM e DMARC passano sul dominio aziendale, ma la procedura prevede la doppia firma sul portale tesoreria.',
      'An internal executive emails asking to settle an off-budget invoice today. SPF, DKIM and DMARC pass for the corporate domain, yet your policy requires dual approval in the treasury portal.'
    ),
    answer: 'verify-elsewhere',
    why: bi(
      'Anche con autenticazione interna valida, un’anomalia di processo (cifra fuori budget, assenza di workflow formale) richiede conferma su un secondo canale.',
      'Even with valid internal authentication, process anomalies (off-budget amount, missing workflow) require secondary verification.'
    ),
    guideSlug: 'payments',
    clues: {
      from: 'direzione@azienda.example',
      auth: 'spf=pass · dkim=pass · dmarc=pass (azienda.example)',
      context: bi(
        'Nessuna richiesta aperta nel sistema approvativo aziendale.',
        'No matching approval workflow exists in the internal ERP.'
      )
    }
  },
  {
    title: bi('Allegato senza contesto', 'Unexplained attachment'),
    observed: bi(
      'Dall’indirizzo di un collega arriva un archivio `.zip` chiamato con il nome di un progetto reale, ma senza alcun testo esplicativo nel corpo e con l’avviso che la firma DKIM è assente.',
      'A `.zip` archive named after an active project arrives from a colleague’s address with an empty body and no DKIM signature.'
    ),
    answer: 'verify-elsewhere',
    why: bi(
      'Il nome di un file è scelto liberamente da chi invia e l’assenza di contesto su un archivio compresso richiede una verifica vocale o via chat interna prima dell’apertura.',
      'Filenames are arbitrary and an unexplained compressed archive demands a quick check over internal chat or phone before opening.'
    ),
    guideSlug: 'attachment-and-container-analysis',
    clues: {
      from: 'collega@azienda.example',
      auth: 'spf=neutral · dkim=none · dmarc=none',
      attachment: 'Progetto_Q2_Doc.zip · 412 KB',
      context: bi(
        'Nessuna consegna concordata e corpo del messaggio vuoto.',
        'No delivery was expected and message body is blank.'
      )
    }
  },
  {
    title: bi('Modulo con errori di lingua', 'Form with language errors'),
    observed: bi(
      'Una comunicazione amministrativa di un ente pubblico contiene evidenti refusi di traduzione. Tuttavia SPF, DKIM e DMARC passano sul dominio istituzionale ufficiale e il contatto telefonico in rubrica conferma la campagna in corso.',
      'An administrative notice from a public agency contains awkward translation typos. Still, SPF, DKIM and DMARC pass on the official institutional domain and the agency’s saved phone line confirms the notice.'
    ),
    answer: 'legitimate',
    why: bi(
      'Gli errori grammaticali possono comparire anche in messaggi reali: non sostituiscono l’analisi tecnica degli header né la verifica indipendente.',
      'Grammar mistakes also happen in genuine notices: never rely on spelling alone over header telemetry and independent verification.'
    ),
    guideSlug: 'headers',
    clues: {
      from: '"Ufficio Pratiche" <notifiche@ente-pubblico.example>',
      auth: 'spf=pass · dkim=pass · dmarc=pass (ente-pubblico.example)',
      link: 'https://modulistica.ente-pubblico.example/avviso-2026',
      context: bi(
        'Dominio ufficiale autenticato e conferma ottenuta sul centralino noto.',
        'Authenticated official domain and confirmation via saved switchboard number.'
      )
    }
  },
  {
    title: bi('Portale con dominio simile', 'Lookalike portal'),
    observed: bi(
      'Un link invita ad accedere al portale HR. L’URL sembra corretto a colpo d’occhio, ma l’ispezione rivela caratteri cirillici mescolati a lettere latine (`xn--...` in Punycode) e una pagina di login estranea all’azienda.',
      'A link invites you to sign in to the HR portal. The URL looks right at a glance, yet inspection reveals Cyrillic homoglyphs mixed with Latin letters (`xn--...` Punycode) leading to an external login page.'
    ),
    answer: 'phishing',
    why: bi(
      'Gli attacchi omografi IDN sfruttano caratteri Unicode visivamente indistinguibili per ingannare l’occhio umano mentre indirizzano a un dominio controllato dall’attaccante.',
      'IDN homograph attacks exploit visually identical Unicode characters to deceive human readers while routing traffic to an attacker-controlled domain.'
    ),
    guideSlug: 'links-and-spoofing',
    clues: {
      from: '"Risorse Umane" <hr@xn--aziend-1qa.example>',
      auth: 'spf=pass (xn--aziend-1qa.example) · dkim=pass · dmarc=pass',
      link: 'hxxps://xn--aziend-1qa[.]example/hr-login',
      context: bi(
        'Scheletro Unicode confusable rilevato sul dominio del mittente e del link.',
        'Confusable Unicode skeleton flagged on both sender and link domains.'
      )
    }
  },
  {
    title: bi('Messaggio di lista senza originale', 'List message without original'),
    observed: bi(
      'Un messaggio passato attraverso un inoltro esterno mostra DMARC fallito e un header `ARC-Seal` aggiunto dal relay intermedio, ma non hai accesso al sorgente originale né a una conferma del moderatore.',
      'A message routed through an external forwarder shows DMARC failing and an `ARC-Seal` added by the intermediate relay, yet you have neither the original message nor moderator confirmation.'
    ),
    answer: 'verify-elsewhere',
    why: bi(
      'ARC fornisce contesto sui passaggi intermedi ma non garantisce da solo la bontà del mittente originario se il relay non è noto o verificato.',
      'ARC provides context on intermediate hops, not proof of the original sender when the relay is unverified.'
    ),
    guideSlug: 'authentication',
    clues: {
      from: 'coordinamento@associazione.example',
      auth: 'dmarc=fail · ARC-Seal: i=1; cv=pass (relay-esterno.example)',
      context: bi(
        'Catena di inoltro parziale; impossibile verificare se il messaggio iniziale fosse autentico.',
        'Partial forwarding trace; impossible to confirm original ingress state without moderator check.'
      )
    }
  },
  {
    title: bi('Ricevuta senza firma', 'Unsigned receipt'),
    observed: bi(
      'Un piccolo esercente invia una ricevuta d’acquisto priva di firma DKIM perché il suo server SMTP datato non la supporta. Tuttavia SPF passa per il dominio dell’esercente e l’ordine coincide con l’acquisto effettuato pochi minuti fa.',
      'A small merchant sends a purchase receipt without a DKIM signature because their legacy SMTP server lacks it. Still, SPF passes for the merchant’s domain and the receipt matches an order placed minutes ago.'
    ),
    answer: 'legitimate',
    why: bi(
      'L’assenza di DKIM riduce la copertura crittografica ma non è sinonimo automatico di frode quando SPF è allineato e la transazione è verificata.',
      'Missing DKIM reduces cryptographic proof, not legitimacy, when SPF aligns and the transaction is independently confirmed.'
    ),
    guideSlug: 'authentication',
    clues: {
      from: 'ordini@bottega-locale.example',
      auth: 'spf=pass (bottega-locale.example) · dkim=none · dmarc=none',
      context: bi(
        'Ricevuta coerente con importo e orario dell’acquisto appena concluso.',
        'Receipt matches exact amount and timestamp of a just-completed purchase.'
      )
    }
  },
  {
    title: bi('Link al portale paghe', 'Payroll portal link'),
    observed: bi(
      'Un’email sulle “nuove buste paga” mostra un link con etichetta `paghe.azienda.example`, ma l’attributo href punta a un sottodominio di hosting gratuito e il mittente ha Reply-To verso un indirizzo personale.',
      'An email about “updated payslips” labels a link `paghe.azienda.example`, while the underlying href points to a free-hosting subdomain and Reply-To goes to a personal mailbox.'
    ),
    answer: 'phishing',
    why: bi(
      'Etichetta HTML ingannevole combinata con deviazione delle risposte verso una casella estranea rivela una campagna mirata alle credenziali HR.',
      'Deceptive link text combined with an external Reply-To trap reveals a targeted HR credential-harvesting campaign.'
    ),
    guideSlug: 'links-and-spoofing',
    clues: {
      from: '"Ufficio Paghe" <noreply@notifiche-hr.example>',
      replyTo: 'hr.raccolta@webmail-esterna.example',
      auth: 'spf=none · dkim=none · dmarc=fail',
      link: 'Label: paghe.azienda.example → Target: hxxps://login-hr-2026[.]freehost[.]example',
      context: bi(
        'Discordanza netta tra testo visibile del link e dominio reale.',
        'Sharp discrepancy between visible link text and target domain.'
      )
    }
  },
  {
    title: bi('Archivio protetto da password', 'Password-protected archive'),
    observed: bi(
      'Attendevi un documento cifrato da un consulente, ma l’email contiene un’istruzione anomala con una password diversa da quella concordata telefonicamente la settimana scorsa.',
      'You were expecting an encrypted archive from a consultant, yet the email instructs you to use a different password than the one agreed by phone last week.'
    ),
    answer: 'verify-elsewhere',
    why: bi(
      'Gli attaccanti usano archivi protetti da password per aggirare le scansioni antivirus automatiche: ogni scostamento dalla procedura concordata va verificato a voce.',
      'Attackers use password-protected archives to evade gateway scanners: any deviation from the agreed protocol must be verified by voice.'
    ),
    guideSlug: 'attachment-and-container-analysis',
    clues: {
      from: 'consulente@studio-esterno.example',
      auth: 'spf=pass · dkim=pass · dmarc=pass',
      attachment: 'Documenti_Riservati.zip (cifrato)',
      context: bi(
        'Deviazione dalla password condivisa in precedenza fuori banda.',
        'Deviation from the previously agreed out-of-band password.'
      )
    }
  },
  {
    title: bi('Link di tracciamento', 'Tracking link'),
    observed: bi(
      'In una newsletter regolarmente sottoscritta i link passano da un sottodominio di click-tracking dell’editore (`click.editore.example`). SPF, DKIM e DMARC sono validi e lo stesso articolo è raggiungibile dalla home page ufficiale.',
      'In a subscribed newsletter, links route through the publisher’s click-tracking domain (`click.editore.example`). SPF, DKIM and DMARC pass and the same article is linked on the official homepage.'
    ),
    answer: 'legitimate',
    why: bi(
      'I redirect di tracciamento su sottodomini o fornitori dell’editore sono comuni nell’editoria digitale e qui sono supportati da autenticazione e riscontro diretto.',
      'Click-tracking redirects via publisher subdomains or ESPs are routine in publishing and here align with auth and direct site verification.'
    ),
    guideSlug: 'oauth-and-cloud-phishing',
    clues: {
      from: '"Redazione Quotidiano" <news@editore.example>',
      auth: 'spf=pass · dkim=pass (editore.example) · dmarc=pass',
      link: 'https://click.editore.example/track/4412',
      context: bi(
        'Sottodominio organizzativo allineato e contenuto presente sul sito principale.',
        'Aligned organizational subdomain and matching article on main website.'
      )
    }
  },
  {
    title: bi('Sblocco di una consegna', 'Delivery release'),
    observed: bi(
      'Un messaggio afferma che un pacco è bloccato in dogana e chiede 2,90 € tramite link verso un dominio generico registrato da poche ore. Il campo Authentication-Results mostra `dmarc=fail` sul dominio del corriere imitato.',
      'A message claims a parcel is held at customs and asks for €2.90 via a link to a newly registered generic domain. Authentication-Results shows `dmarc=fail` for the imitated courier.'
    ),
    answer: 'phishing',
    why: bi(
      'Micro-pagamenti urgenti per sbloccare spedizioni inesistenti uniti a DMARC fallito e domini estranei sono un classico schema di phishing per clonare carte di pagamento.',
      'Urgent micro-fee lures paired with failed DMARC and unrelated domains are a standard payment-card harvesting scheme.'
    ),
    guideSlug: 'links-and-spoofing',
    clues: {
      from: '"Servizio Consegne" <tracking@corriere-espresso.example>',
      auth: 'spf=fail · dkim=none · dmarc=fail',
      link: 'hxxps://sblocco-dogana-99[.]example/paga',
      context: bi(
        'Richiesta di carta di credito per micro-importo con link estraneo al corriere.',
        'Card payment request for a small fee via an unrelated domain.'
      )
    }
  },
  {
    title: bi('Solo uno screenshot', 'Only a screenshot'),
    observed: bi(
      'Un collega ti inoltra solo uno screenshot parziale dove si legge “SPF: PASS” chiedendoti se può procedere a inviare dati riservati al mittente, senza fornire né il file `.eml` né gli header completi.',
      'A colleague forwards only a cropped screenshot reading “SPF: PASS” asking whether they can send confidential data to the sender, without providing the `.eml` file or full headers.'
    ),
    answer: 'verify-elsewhere',
    why: bi(
      'Uno screenshot non mostra quale dominio sia stato autenticato, quale ricevente abbia firmato l’esito né eventuali incongruenze tra From, Reply-To e link.',
      'A screenshot hides which domain was authenticated, which boundary host issued the verdict, and any From/Reply-To/link mismatches.'
    ),
    guideSlug: 'forensic-triage',
    clues: {
      from: 'Sconosciuto (immagine ritagliata)',
      auth: 'Visibile solo "SPF: PASS" senza dominio né authserv-id',
      context: bi(
        'Dati insufficienti: richiedere il messaggio originale (.eml/.msg) o verificare fuori banda.',
        'Insufficient data: request the original (.eml/.msg) message or verify out-of-band.'
      )
    }
  }
];

const limits = {
  legitimate: bi(
    'La verifica vale per questa singola operazione; messaggi successivi vanno comunque valutati nel proprio contesto.',
    'Verification covers this single transaction; future messages still require their own context check.'
  ),
  phishing: bi(
    'Ogni singolo indizio isolato potrebbe comparire anche in casi leciti: è la convergenza degli indicatori a qualificare il rischio.',
    'Individual clues in isolation can appear in legitimate mail; risk comes from their convergence.'
  ),
  'verify-elsewhere': bi(
    'Senza riscontro indipendente né dati completi non è possibile attribuire con certezza l’identità reale del mittente.',
    'Without independent confirmation or complete telemetry, the sender’s true identity cannot be established.'
  )
};

const actions = {
  legitimate: bi(
    'Prosegui accedendo sempre dal portale o segnalibro ufficiale già verificato.',
    'Proceed by opening the verified official portal or bookmark directly.'
  ),
  phishing: bi(
    'Non cliccare né rispondere: interrompi l’operazione, esporta gli IOC e segnala al team sicurezza/IT.',
    'Do not click or reply: abort the request, collect IOCs and report through your security/IT channel.'
  ),
  'verify-elsewhere': bi(
    'Contatta il referente usando un recapito telefonico o portale noto prima di prendere qualsiasi decisione.',
    'Reach the contact through an already-known phone number or portal before acting.'
  )
};

export const SCENARIOS: Scenario[] = rows.map((row, i) => ({
  id: 'BR-' + String(i + 1).padStart(2, '0'),
  level: (1 + Math.floor(i / 8)) as Level,
  title: row.title,
  observed: row.observed,
  whyItMatters: row.why,
  answer: row.answer,
  whatYouCannotConclude: limits[row.answer],
  safeAction: actions[row.answer],
  guideSlug: row.guideSlug,
  clues: row.clues
}));

export function dailyScenario(date: Date, pool = SCENARIOS) {
  const day = Math.floor(date.getTime() / 86400000);
  return pool[((day % pool.length) + pool.length) % pool.length] ?? null;
}

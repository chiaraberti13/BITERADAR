import { bi, type Localized } from '../types';
import type { MailContent } from './mailBodies';
import type { ChatContent } from './chat';
import { CHAT_ROWS } from './chatRows';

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
  reassess?: Localized;
  answer: GameAnswer;
  safeActionChoice?: 'proceed' | 'report' | 'verify';
  guideSlug?: string;
  clues?: ScenarioClues;
  /** Chat (SMS / WhatsApp) simulation; scenarios with this field have no email `clues`. */
  chat?: ChatContent;
  /** Optional synthetic message text shown in the webmail mock (trainer-written). */
  mail?: MailContent;
}

type Row = {
  level?: Level;
  safeActionChoice?: Scenario['safeActionChoice'];
  title: Localized;
  observed: Localized;
  answer: GameAnswer;
  why: Localized;
  limit: Localized;
  reassess: Localized;
  action: Localized;
  guideSlug: string;
  clues?: ScenarioClues;
  chat?: ChatContent;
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
    reassess: bi(
      'Se la scadenza nel catalogo fosse diversa, chiederesti alla biblioteca quale rinnovo è stato registrato.',
      'If the catalogue showed a different date, you would ask the library which renewal was recorded.'
    ),
    limit: bi(
      'La data verificata riguarda questo prestito; un’altra richiesta richiederebbe un nuovo confronto.',
      'The verified date applies to this loan; another request would need a fresh check.'
    ),
    action: bi(
      'Consulta la scadenza dalla scheda del prestito già aperta nel catalogo.',
      'Read the due date from the loan record already open in the catalogue.'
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
    reassess: bi(
      'Un reset presente nell’account ufficiale confermerebbe l’evento, ma il dominio del pulsante richiederebbe comunque verifica.',
      'A reset recorded in the official account would confirm the event; the button’s domain would still need checking.'
    ),
    limit: bi(
      'Il dominio imitativo indica dove porta il pulsante; non dice se qualcuno possiede già la tua password.',
      'The lookalike domain shows where the button leads; it does not establish that anyone has your password.'
    ),
    action: bi(
      'Segnala il falso reset. Per controllare gli accessi apri l’account dal tuo segnalibro.',
      'Report the false reset. To check sign-ins, open your account from your bookmark.'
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
      'Un account reale del fornitore potrebbe essere stato compromesso: l’autenticazione tecnica prova il dominio di invio, ma non autorizza variazioni bancarie senza una conferma su un canale separato.',
      'A real supplier inbox may be compromised: technical auth proves the sending domain, not authority to alter payment coordinates without out-of-band confirmation.'
    ),
    reassess: bi(
      'La conferma del referente già in anagrafica, secondo la procedura acquisti, permetterebbe di aggiornare le coordinate.',
      'Confirmation from the contact on file under the purchasing procedure would support updating the account details.'
    ),
    limit: bi(
      'Una firma del dominio non identifica chi può cambiare il conto del fornitore.',
      'A domain signature does not establish who may change the supplier’s bank account.'
    ),
    action: bi(
      'Sospendi la modifica e chiama il referente al numero già registrato prima di aggiornare l’IBAN.',
      'Hold the change and call the contact on file before updating the bank details.'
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
    reassess: bi(
      'Un codice prenotazione diverso ti porterebbe a verificare con lo sportello prima dell’appuntamento.',
      'A different booking reference would prompt a check with the office before the appointment.'
    ),
    limit: bi(
      'Il codice in agenda conferma l’appuntamento; non autorizza eventuali nuove richieste di pagamento.',
      'The calendar reference confirms the appointment; it does not authorize a new payment request.'
    ),
    action: bi(
      'Usa l’orario della prenotazione che hai già in agenda.',
      'Use the time in your existing calendar booking.'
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
    reassess: bi(
      'Un avviso di accesso non riconosciuto nell’app ufficiale richiederebbe anche di mettere in sicurezza l’account.',
      'An unfamiliar sign-in in the official app would also call for securing the account.'
    ),
    limit: bi(
      'Conoscere il tuo numero non dimostra che chi telefona gestisca il tuo account.',
      'Knowing your phone number does not establish that the caller manages your account.'
    ),
    action: bi(
      'Interrompi la chiamata senza leggere il codice e segnala la richiesta al supporto ufficiale.',
      'End the call without reading out the code and report the request to official support.'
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
    reassess: bi(
      'L’ordine autorizzato nel gestionale e il riscontro del fornitore permetterebbero di avviare la riconciliazione.',
      'An approved order in the purchasing system and supplier confirmation would allow reconciliation to begin.'
    ),
    limit: bi(
      'L’assenza dell’ordine 7741 può dipendere anche da un errore amministrativo.',
      'Order 7741 might be missing because of a bookkeeping error.'
    ),
    action: bi(
      'Tieni la fattura in sospeso e chiedi all’ufficio acquisti di riconciliare il numero d’ordine.',
      'Put the invoice on hold and ask purchasing to reconcile the order number.'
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
    reassess: bi(
      'Un numero assente dall’archivio o smentito dalla redazione richiederebbe una nuova valutazione.',
      'An issue missing from the archive or disowned by the publisher would warrant reassessment.'
    ),
    limit: bi(
      'Il servizio di distribuzione spiega il Return-Path; la verifica riguarda questo numero della newsletter.',
      'The distributor explains the Return-Path; the check covers this issue of the newsletter.'
    ),
    action: bi(
      'Leggi il numero nell’archivio dell’editore che hai già verificato.',
      'Read this issue in the publisher’s archive you already checked.'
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
    reassess: bi(
      'Una condivisione visibile nell’app confermerebbe il file atteso; la destinazione esterna della notifica resterebbe da spiegare.',
      'A share visible in the company app would confirm the expected file; the notification’s external destination would still need explaining.'
    ),
    limit: bi(
      'Il collegamento estraneo non dimostra che il collega abbia perso il controllo del suo account.',
      'The unrelated link does not establish that your colleague’s account was compromised.'
    ),
    action: bi(
      'Segnala la notifica sospetta e consulta le condivisioni dall’app aziendale.',
      'Report the suspicious notification and check shared files in the company app.'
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
      'Un messaggio da una casella di webmail personale porta il nome visualizzato della “Nuova Direttrice Operativa” e chiede con urgenza l’elenco aggiornato di fornitori e stipendi perché “non ha ancora accesso alla VPN”. La procedura HR richiede di segnalare ogni richiesta di stipendi da caselle personali.',
      'A message from a personal webmail account carries the display name “New Operations Director” and urgently asks for the updated supplier and payroll list because she “does not have VPN access yet”. HR policy requires reporting payroll requests from personal mailboxes.'
    ),
    answer: 'verify-elsewhere',
    safeActionChoice: 'report',
    why: bi(
      'Chiunque può impostare qualsiasi ruolo aziendale nel Display Name di una webmail gratuita; urgenza e aggiramento dei canali interni impongono verifica su directory aziendale.',
      'Anyone can set an executive title in a free webmail display name; urgency and bypassing internal tools demand verification via your internal directory.'
    ),
    reassess: bi(
      'Una conferma interna dell’identità non autorizzerebbe da sola a spedire stipendi a una casella personale.',
      'Internal confirmation of identity alone would still not authorize sending payroll data to a personal mailbox.'
    ),
    limit: bi(
      'Il nome della direttrice è riproducibile; dal messaggio non puoi stabilire chi controlli la casella personale.',
      'The director’s name can be copied; the message does not establish who controls the personal mailbox.'
    ),
    action: bi(
      'Trattieni l’elenco stipendi e segnala la richiesta al referente interno per i dati del personale.',
      'Withhold the payroll list and report the request to your internal HR data contact.'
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
    reassess: bi(
      'Se la tesoreria confermasse separatamente la fattura, andrebbero comunque verificate le coordinate prima del bonifico.',
      'Independent confirmation of the invoice by treasury would still leave the bank details to verify.'
    ),
    limit: bi(
      'L’avviso sulla casella compromessa riguarda il mittente ma non rivela chi ha scritto questa richiesta.',
      'The mailbox compromise alert concerns the sender but does not identify who wrote this request.'
    ),
    action: bi(
      'Blocca il bonifico e segnala alla tesoreria la deviazione del Reply-To e l’avviso sulla casella.',
      'Stop the transfer and report the Reply-To change and mailbox alert to treasury.'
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
    reassess: bi(
      'Se il ticket mostrasse un testo diverso, chiedi all’assistenza quale risposta ha inviato.',
      'If the ticket contained different wording, ask support which reply it sent.'
    ),
    limit: bi(
      'La replica nel ticket conferma questa risposta, non tutte le email future della piattaforma.',
      'The copy in the ticket confirms this reply, not every future email from the platform.'
    ),
    action: bi(
      'Continua la conversazione nel ticket già aperto nel portale.',
      'Continue the conversation inside the ticket you already opened.'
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
      'You receive an `.ics` invite for a budget review from an unknown external organiser. You know a meeting on that topic is scheduled this week, yet at a different time and with a different host.'
    ),
    answer: 'verify-elsewhere',
    why: bi(
      'La coincidenza tematica non basta quando organizzatore e orario non corrispondono: un invito calendario può veicolare link malevoli.',
      'Topic plausibility is not enough when organiser and time mismatch: calendar invites are often used to slip phishing links into calendars.'
    ),
    reassess: bi(
      'La conferma di organizzatore e orario nel calendario interno permetterebbe di accettare da lì.',
      'Confirmation of both organiser and time in the internal calendar would support accepting there.'
    ),
    limit: bi(
      'Il tema previsto rende plausibile l’invito; orario e organizzatore restano da confermare.',
      'The expected topic makes the invitation plausible; its time and organiser still need confirmation.'
    ),
    action: bi(
      'Chiedi al referente della riunione sull’agenda interna prima di accettare il file calendario.',
      'Check with the meeting owner in the internal directory before accepting the calendar file.'
    ),
    guideSlug: 'headers',
    clues: {
      from: 'external-coord@calendar-invite.example',
      auth: 'spf=pass · dkim=none · dmarc=none',
      attachment: 'invite.ics',
      context: bi(
        'Disallineamento di orario e organizzatore rispetto al calendario interno.',
        'Time and organiser mismatch against your internal schedule.'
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
      'Le mailing list che alterano corpo o oggetto rompono la firma DKIM originaria; ARC riporta informazioni sulla catena di inoltro e la fonte ufficiale conferma il contenuto.',
      'Mailing lists that alter bodies or subjects break the original DKIM signature; ARC reports information about the forwarding chain and the official portal confirms the content.'
    ),
    reassess: bi(
      'Se il portale pubblicasse una data diversa, l’avviso della lista andrebbe verificato con la segreteria.',
      'A different date on the portal would call for checking the list notice with the department office.'
    ),
    limit: bi(
      'Il sigillo ARC riguarda la catena di inoltro. Il riscontro sul portale riguarda il contenuto dell’avviso.',
      'The ARC seal concerns the forwarding chain. The portal corroborates the notice itself.'
    ),
    action: bi(
      'Usa l’avviso pubblicato sul portale del dipartimento per consultare le indicazioni.',
      'Use the notice published on the department portal to read the instructions.'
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
    reassess: bi(
      'La doppia approvazione registrata in tesoreria permetterebbe di seguire il normale iter di pagamento.',
      'Two approvals recorded in treasury would allow the normal payment workflow to proceed.'
    ),
    limit: bi(
      'Un messaggio autenticato non documenta la seconda approvazione di spesa.',
      'An authenticated message does not document the second spending approval.'
    ),
    action: bi(
      'Sospendi il pagamento finché le due approvazioni richieste risultano nel portale tesoreria.',
      'Hold payment until both required approvals appear in the treasury portal.'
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
    reassess: bi(
      'Se il collega smentisse l’invio, passa dalla verifica alla segnalazione del messaggio.',
      'If the colleague denied sending the archive, move from verification to reporting the message.'
    ),
    limit: bi(
      'Il nome del progetto è noto a più persone; l’assenza di DKIM non stabilisce il contenuto dello ZIP.',
      'Several people know the project name; absent DKIM does not establish what is inside the ZIP.'
    ),
    action: bi(
      'Chiedi al collega sulla chat aziendale quale archivio intendeva inviare, lasciandolo chiuso.',
      'Leave the archive closed and ask your colleague in company chat which file they intended to send.'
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
      'Una comunicazione amministrativa di un ente pubblico contiene evidenti refusi di traduzione. Tuttavia SPF, DKIM e DMARC passano sul dominio istituzionale ufficiale e il contatto telefonico in rubrica conferma il riferimento e la scadenza di questo specifico avviso.',
      'An administrative notice from a public agency contains awkward translation typos. Still, SPF, DKIM and DMARC pass on the official institutional domain and the agency’s saved phone line confirms the notice.'
    ),
    answer: 'legitimate',
    why: bi(
      'Gli errori grammaticali possono comparire anche in messaggi reali: non sostituiscono l’analisi tecnica degli header né la verifica indipendente.',
      'Grammar mistakes also happen in genuine notices: never rely on spelling alone over header telemetry and independent verification.'
    ),
    reassess: bi(
      'Una conferma generica della campagna lascerebbe ancora da verificare questo riferimento e questa scadenza.',
      'General confirmation of the campaign would still leave this reference and deadline unverified.'
    ),
    limit: bi(
      'Un refuso non annulla la conferma ottenuta sullo specifico avviso; la conferma non si estende ad altri moduli.',
      'A typo does not invalidate confirmation of this notice; that confirmation does not extend to other forms.'
    ),
    action: bi(
      'Recupera il modulo corrispondente al riferimento confermato sul portale dell’ente.',
      'Retrieve the form with the confirmed reference from the agency portal.'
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
      'Un link invita ad accedere al portale HR. L’URL sembra corretto a colpo d’occhio, ma l’ispezione rivela la lettera latina accentata Ó in aziendÓ.example, mentre l’intranet rimanda ad azienda.example. La pagina esterna chiede la password aziendale.',
      'A link invites you to sign in to the HR portal. The URL looks right at a glance, yet inspection reveals an accented Latin Ó in aziendÓ.example, while the intranet lists azienda.example. The external page asks for your company password.'
    ),
    answer: 'phishing',
    why: bi(
      'Gli attacchi omografi IDN sfruttano caratteri Unicode visivamente indistinguibili per ingannare l’occhio umano mentre indirizzano a un dominio controllato dall’attaccante.',
      'IDN homograph attacks exploit visually identical Unicode characters to deceive human readers while routing traffic to an attacker-controlled domain.'
    ),
    reassess: bi(
      'Solo una conferma del servizio HR attraverso l’intranet potrebbe spiegare l’uso di un secondo dominio.',
      'Confirmation from HR through the intranet could explain use of a second domain.'
    ),
    limit: bi(
      'Una lettera accentata è ammessa nei domini. Conta la differenza dal dominio HR registrato insieme alla richiesta di accesso.',
      'Accented letters are allowed in domains. The mismatch with the registered HR domain matters alongside the sign-in request.'
    ),
    action: bi(
      'Segnala il dominio diverso e apri il servizio paghe dall’intranet.',
      'Report the domain mismatch and open payroll from the intranet.'
    ),
    guideSlug: 'links-and-spoofing',
    clues: {
      from: '"Risorse Umane" <hr@xn--aziend-1qa.example>',
      auth: 'spf=pass (xn--aziend-1qa.example) · dkim=pass · dmarc=pass',
      link: 'hxxps://xn--aziend-1qa[.]example/hr-login',
      context: bi(
        'Confronto con l’intranet: aziendÓ.example e azienda.example sono domini distinti.',
        'Intranet comparison: aziendÓ.example and azienda.example are different domains.'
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
    reassess: bi(
      'Una copia coincidente nell’archivio ufficiale della lista darebbe un riscontro sul contenuto anche senza il sorgente originale.',
      'A matching copy in the official list archive would corroborate the content even without the original source.'
    ),
    limit: bi(
      'Il primo sigillo ARC da solo non ricostruisce l’autenticazione all’ingresso della lista.',
      'The first ARC seal alone does not reconstruct authentication at the list’s entry point.'
    ),
    action: bi(
      'Chiedi al moderatore tramite l’elenco ufficiale l’avviso originale prima di distribuirlo.',
      'Ask the moderator through the official directory for the original notice before distributing it.'
    ),
    guideSlug: 'authentication',
    clues: {
      from: 'coordinamento@associazione.example',
      auth: 'dmarc=fail · ARC-Seal: i=1; cv=none (relay-esterno.example)',
      context: bi(
        'Catena di inoltro parziale; impossibile verificare se il messaggio iniziale fosse autentico.',
        'Partial forwarding trace; impossible to confirm original ingress state without moderator check.'
      )
    }
  },
  {
    title: bi('Ricevuta senza firma', 'Unsigned receipt'),
    observed: bi(
      'Un piccolo esercente invia una ricevuta d’acquisto priva di firma DKIM perché il suo server SMTP datato non la supporta. Tuttavia SPF passa per il dominio dell’esercente e l’ordine coincide con l’acquisto effettuato pochi minuti fa. Accedendo separatamente all’area ordini ritrovi numero e importo della ricevuta.',
      'A small merchant sends a purchase receipt without a DKIM signature because their legacy SMTP server lacks it. Still, SPF passes for the merchant’s domain and the receipt matches an order placed minutes ago. Opening your order history independently shows the same receipt number and amount.'
    ),
    answer: 'legitimate',
    why: bi(
      'L’assenza di DKIM riduce la copertura crittografica ma non è sinonimo automatico di frode quando SPF è allineato e la transazione è verificata.',
      'Missing DKIM reduces cryptographic proof, not legitimacy, when SPF aligns and the transaction is independently confirmed.'
    ),
    reassess: bi(
      'Se il negozio non trovasse il numero di ricevuta, l’orario coincidente non basterebbe più.',
      'If the merchant could not find the receipt number, a matching timestamp alone would be insufficient.'
    ),
    limit: bi(
      'La copia nell’area ordini conferma l’acquisto; l’assenza di DKIM lascia senza riscontro la firma del messaggio.',
      'The copy in the order history confirms the purchase; the missing DKIM signature leaves the message unsigned.'
    ),
    action: bi(
      'Archivia la ricevuta dall’area ordini dove hai confrontato numero e importo.',
      'Save the receipt from the order history where you matched its reference and amount.'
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
      'Etichetta HTML ingannevole combinata con deviazione delle risposte verso una casella estranea sostiene il sospetto di phishing a tema paghe.',
      'Deceptive link text combined with an external Reply-To trap supports a phishing assessment for this payroll message.'
    ),
    reassess: bi(
      'Se paghe confermasse il cedolino nell’intranet, potresti recuperarlo da lì senza usare il link esterno.',
      'If payroll confirmed the payslip in the intranet, you could retrieve it there without using the external link.'
    ),
    limit: bi(
      'La destinazione diversa è visibile; il messaggio non prova che siano già state sottratte credenziali.',
      'The destination mismatch is visible; the message does not show that credentials have already been taken.'
    ),
    action: bi(
      'Segnala a chi gestisce le paghe il testo del link e la destinazione effettiva senza visitarla.',
      'Report the link text and actual destination to payroll without visiting it.'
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
    reassess: bi(
      'Se il consulente smentisse il cambio di password, conserva chiuso l’archivio per la segnalazione.',
      'If the consultant denied changing the password, retain the unopened archive for reporting.'
    ),
    limit: bi(
      'La cifratura spiega perché il contenuto non è visibile; non spiega il cambio di password.',
      'Encryption explains why the contents are hidden; it does not explain the password change.'
    ),
    action: bi(
      'Verifica col consulente al numero concordato il nome del file e il cambio di procedura.',
      'Call the consultant at the agreed number to verify the filename and the change in procedure.'
    ),
    guideSlug: 'attachment-and-container-analysis',
    clues: {
      from: 'consulente@studio-esterno.example',
      auth: 'spf=pass · dkim=pass · dmarc=pass',
      attachment: 'Documenti_Riservati.zip (cifrato)',
      context: bi(
        'Deviazione dalla password condivisa in precedenza su un canale separato.',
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
    reassess: bi(
      'Un avviso dell’editore che disconosce il dominio di tracciamento cambierebbe la valutazione del link.',
      'A publisher notice disowning the tracking domain would change the assessment of the link.'
    ),
    limit: bi(
      'L’articolo sul sito conferma il contenuto; non hai verificato ogni destinazione del servizio di tracciamento.',
      'The article on the site corroborates the content; you have not checked every tracking destination.'
    ),
    action: bi(
      'Leggi l’articolo dalla home dell’editore, evitando il reindirizzamento.',
      'Read the article from the publisher’s homepage to skip the redirect.'
    ),
    guideSlug: 'oauth-and-cloud-phishing',
    clues: {
      from: '"Redazione Quotidiano" <news@editore.example>',
      auth: 'spf=pass · dkim=pass (editore.example) · dmarc=pass',
      link: 'https://click.editore.example/track/4412',
      context: bi(
        'Sottodominio organizzativo allineato e contenuto presente sul sito principale.',
        'Aligned organisational subdomain and matching article on main website.'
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
      'Micro-pagamenti urgenti per sbloccare spedizioni inesistenti uniti a DMARC fallito e domini estranei sono un classico schema di phishing a tema pagamenti.',
      'Urgent micro-fee lures paired with failed DMARC and unrelated domains are a standard payment phishing pattern.'
    ),
    reassess: bi(
      'Un dazio visibile nell’app confermerebbe un costo reale, ma il pagamento andrebbe gestito nell’app stessa.',
      'A duty shown in the carrier’s app would confirm a real charge; payment would still belong in that app.'
    ),
    limit: bi(
      'La richiesta su un dominio estraneo è osservabile; l’identità dell’autore e l’eventuale uso dei dati della carta restano ignoti.',
      'The unrelated payment domain is observable; the author’s identity and any use of card details remain unknown.'
    ),
    action: bi(
      'Segnala il falso avviso; controlla la spedizione nell’app del corriere senza inserire la carta.',
      'Report the false notice and check the shipment in the carrier’s app without entering card details.'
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
    reassess: bi(
      'L’originale consentirebbe di esaminare le intestazioni; prima dell’invio occorrerebbe comunque verificare chi può ricevere i dati.',
      'The original would allow header inspection; authorization to receive the data would still need checking before sending.'
    ),
    limit: bi(
      'Il ritaglio omette il dominio controllato e il sistema che ha registrato SPF; manca anche l’autorizzazione a ricevere i dati.',
      'The crop omits the checked domain and the system reporting SPF; authorization to receive the data is also missing.'
    ),
    action: bi(
      'Trattieni i dati riservati e chiedi il messaggio originale e la conferma del destinatario autorizzato.',
      'Withhold confidential data and request the original message and confirmation of the authorized recipient.'
    ),
    guideSlug: 'forensic-triage',
    clues: {
      from: 'Sconosciuto (immagine ritagliata)',
      auth: 'Visibile solo "SPF: PASS" senza dominio né authserv-id',
      context: bi(
        'Dati insufficienti: richiedere il messaggio originale (.eml/.msg) o verificare su un canale separato.',
        'Insufficient data: request the original (.eml/.msg) message or verify out-of-band.'
      )
    }
  },
  {
    title: bi('Codice QR per l’autenticazione a più fattori', 'QR code for multi-factor enrolment'),
    observed: bi(
      'Un messaggio che sembra dell’ufficio IT chiede di “riattivare la protezione dell’account” inquadrando entro due ore un codice QR incorporato come immagine. Nel corpo non c’è alcun link testuale. L’autenticazione del mittente risulta allineata, ma il dominio è registrato da pochi giorni.',
      'A message styled as the IT desk asks you to “re-enable account protection” by scanning, within two hours, a QR code embedded as an image. The body contains no text link. Sender authentication is aligned, but the domain was registered a few days ago.'
    ),
    answer: 'phishing',
    why: bi(
      'Il QR sposta l’apertura sul telefono, fuori dai controlli sui link del gateway, e nasconde la destinazione. Una richiesta di “riattivare” l’MFA che non hai avviato è l’inverso di un’iscrizione reale, dove sei tu a partire dal portale. L’allineamento SPF/DKIM prova solo che il dominio imitativo è configurato bene.',
      'The QR moves the open to a phone, outside gateway link checks, and hides the destination. A request to “re-enable” MFA that you did not start is the reverse of a genuine enrolment, where you begin from the portal. SPF/DKIM alignment only proves the lookalike domain is well configured.'
    ),
    reassess: bi(
      'Se il portale IT, aperto dal tuo segnalibro, mostrasse una scadenza di iscrizione MFA con la stessa procedura, la richiesta sarebbe reale ma dovresti comunque iniziare dal portale.',
      'If the IT portal, opened from your bookmark, showed an MFA enrolment deadline with the same procedure, the request would be genuine, but you would still start from the portal.'
    ),
    limit: bi(
      'L’immagine non è stata decodificata: la destinazione del codice resta sconosciuta e non si può dire se raccolga credenziali o codici monouso.',
      'The image was not decoded: the code’s destination is unknown, and it cannot be said whether it harvests credentials or one-time codes.'
    ),
    action: bi(
      'Non inquadrare il codice. Segnala il messaggio al team IT tramite il canale ufficiale e, se vuoi, decodifica il QR solo su un dispositivo isolato.',
      'Do not scan the code. Report the message to the IT team through the official channel and, if needed, decode the QR only on an isolated device.'
    ),
    guideSlug: 'links-and-spoofing',
    clues: {
      from: '"IT Service Desk" <noreply@accessi-sicuri.example>',
      auth: 'spf=pass · dkim=pass · dmarc=pass (header.from=accessi-sicuri.example)',
      attachment: 'Immagine incorporata 480×480 (nessun link testuale)',
      context: bi(
        'Dominio registrato da pochi giorni; richiesta non avviata da te, con scadenza di due ore.',
        'Domain registered a few days ago; request not started by you, with a two-hour deadline.'
      )
    }
  },
  {
    title: bi('Anteprima nascosta in una newsletter', 'Hidden preview line in a newsletter'),
    observed: bi(
      'Hai chiesto tu l’iscrizione a una newsletter tecnica. Il messaggio ha List-Id e DKIM allineato. L’analisi segnala testo nascosto con `display:none`: una riga di anteprima di circa 90 caratteri seguita da spazi invisibili. Il corpo visibile contiene articoli con link allo stesso dominio.',
      'You subscribed yourself to a technical newsletter. The message carries List-Id and aligned DKIM. The analysis flags text hidden with `display:none`: a preview line of about 90 characters followed by invisible padding. The visible body holds articles with links to the same domain.'
    ),
    answer: 'legitimate',
    why: bi(
      'Il testo nascosto è la tecnica del “preheader”, comune nelle newsletter: da solo è un segnale debole e non cambia l’esito. Ciò che regge la valutazione è indipendente da esso: iscrizione avviata da te, List-Id, DKIM allineato e link coerenti.',
      'Hidden text is the “preheader” technique, common in newsletters: alone it is a weak signal and does not change the outcome. What supports the assessment is independent of it: a subscription you started, List-Id, aligned DKIM and consistent links.'
    ),
    reassess: bi(
      'Se il testo nascosto fosse lungo centinaia di caratteri, estraneo alla newsletter e privo di spazi di riempimento, sospetteresti un tentativo di diluire i filtri antispam.',
      'If the hidden text ran to hundreds of characters, unrelated to the newsletter and without padding, you would suspect an attempt to dilute spam filters.'
    ),
    limit: bi(
      'L’analisi legge solo lo stile in linea: un testo nascosto con una classe CSS non sarebbe stato rilevato. L’iscrizione conferma l’origine, non la sicurezza di ogni link futuro.',
      'The analysis reads inline styles only: text hidden through a CSS class would not have been detected. The subscription confirms the origin, not the safety of every future link.'
    ),
    action: bi(
      'Prosegui dalla newsletter, aprendo gli articoli dal sito noto e non da eventuali richieste di credenziali nel messaggio.',
      'Proceed with the newsletter, opening articles from the known site and not from any credential request inside the message.'
    ),
    guideSlug: 'infrastructure-and-detection',
    clues: {
      from: '"Redazione Tecnica" <news@rivista-tecnica.example>',
      auth: 'spf=pass · dkim=pass · dmarc=pass (header.from=rivista-tecnica.example)',
      link: 'https://rivista-tecnica.example/articoli/2026/03',
      context: bi(
        'Iscrizione avviata da te; List-Id presente; testo nascosto di circa 90 caratteri.',
        'Subscription started by you; List-Id present; about 90 characters of hidden text.'
      )
    }
  },
  {
    title: bi('Il fornitore cambia IBAN: tutto “pass”', 'The supplier changes bank details: everything “pass”'),
    observed: bi(
      'Un fornitore abituale ti scrive nel filo di una fattura reale: “Da questo mese il bonifico va fatto sul nuovo IBAN, in allegato la comunicazione”. SPF, DKIM e DMARC sono tutti superati e il dominio è quello di sempre.',
      'A regular supplier writes inside the thread of a real invoice: “From this month please pay the new IBAN, notice attached”. SPF, DKIM and DMARC all pass and the domain is the usual one.'
    ),
    answer: 'verify-elsewhere',
    safeActionChoice: 'verify',
    why: bi(
      'Un’autenticazione perfetta prova che il messaggio parte davvero dal dominio del fornitore, non che a scriverlo sia il fornitore: la casella può essere stata compromessa e l’attaccante risponde dentro un filo vero. Il cambio di coordinate bancarie è la richiesta che va sempre confermata fuori dal messaggio.',
      'Perfect authentication proves the message really leaves the supplier’s domain, not that the supplier wrote it: the mailbox may be compromised and the attacker replies inside a genuine thread. A change of bank details is the request that must always be confirmed outside the message.'
    ),
    reassess: bi(
      'Se il fornitore confermasse la variazione da un numero in anagrafica, e un secondo addetto la registrasse, potresti procedere.',
      'If the supplier confirmed the change from a number on file and a second clerk recorded it, you could proceed.'
    ),
    limit: bi(
      'L’esito dei controlli non permette di stabilire chi abbia digitato il messaggio, né se l’IBAN nuovo sia quello del fornitore.',
      'The check results cannot tell who typed the message, nor whether the new IBAN belongs to the supplier.'
    ),
    action: bi(
      'Non pagare sul nuovo IBAN. Richiama il fornitore a un numero già in anagrafica (non quello nel messaggio) e fai approvare la variazione da una seconda persona.',
      'Do not pay the new IBAN. Call the supplier on a number already on file (not the one in the message) and have a second person approve the change.'
    ),
    guideSlug: 'payments',
    clues: {
      from: '"Ufficio Amministrazione" <amministrazione@fornitore-verdi.example>',
      auth: 'spf=pass · dkim=pass · dmarc=pass (header.from=fornitore-verdi.example)',
      attachment: 'variazione-coordinate.pdf',
      context: bi(
        'Messaggio dentro il filo di una fattura reale; richiesta di nuovo IBAN; nessun contatto telefonico.',
        'Message inside a real invoice thread; request for a new IBAN; no phone contact.'
      )
    }
  },
  {
    title: bi('Newsletter vera, ma “fail” e dominio diverso', 'Genuine newsletter, yet “fail” and a different domain'),
    observed: bi(
      'Hai chiesto tu di ricevere gli avvisi di un negozio online. Il messaggio arriva da un servizio di invio esterno: Return-Path e DKIM usano il dominio del servizio, DMARC risulta “fail” per un solo controllo, e il link passa da un dominio di tracciamento. Il negozio, aprendo il sito dal segnalibro, mostra la stessa promozione.',
      'You asked to receive a web shop’s alerts. The message comes from an external sending service: Return-Path and DKIM use the service’s domain, DMARC shows “fail” on one check, and the link goes through a tracking domain. The shop, opened from your bookmark, shows the same promotion.'
    ),
    answer: 'legitimate',
    why: bi(
      'Le aziende usano spesso piattaforme di invio che firmano con il proprio dominio. L’iscrizione volontaria e il riscontro indipendente sul sito ufficiale pesano più di un singolo “fail”, soprattutto se la richiesta non chiede dati né pagamenti.',
      'Companies often use sending platforms that sign with their own domain. A voluntary subscription and independent confirmation on the official site weigh more than a single “fail”, especially when the message asks for no data or payment.'
    ),
    reassess: bi(
      'Se il messaggio ti chiedesse di accedere per “non perdere il codice sconto”, la verifica andrebbe ripetuta dal sito.',
      'If the message asked you to sign in “to keep the discount code”, you would repeat the check from the site.'
    ),
    limit: bi(
      'Il riscontro vale per questa promozione. Un messaggio simile con richiesta di accesso o pagamento andrebbe verificato da capo.',
      'The confirmation applies to this promotion. A similar message asking for sign-in or payment would need checking afresh.'
    ),
    action: bi(
      'Leggi la promozione dal sito aperto dal segnalibro; se non vuoi più gli avvisi, gestisci l’iscrizione dalle impostazioni del tuo account.',
      'Read the promotion from the site opened from your bookmark; if you no longer want alerts, manage the subscription from your account settings.'
    ),
    guideSlug: 'authentication',
    clues: {
      from: '"Negozio Aurora" <news@negozio-aurora.example>',
      returnPath: 'bounce@mailer-esterno.example',
      auth: 'spf=pass (smtp.mailfrom=mailer-esterno.example) · dkim=pass (d=mailer-esterno.example) · dmarc=fail (header.from=negozio-aurora.example)',
      link: 'https://click.mailer-esterno.example/r/8c1f?u=negozio-aurora.example/promo',
      context: bi(
        'Iscrizione avviata da te; la promozione compare sul sito ufficiale.',
        'Subscription started by you; the promotion appears on the official site.'
      )
    }
  },
  {
    title: bi(
      'Invito a un documento condiviso da un servizio vero',
      'Invitation to a shared document from a real service'
    ),
    observed: bi(
      'Un messaggio dal servizio di condivisione documenti che usi in azienda (autenticazione superata) dice che un collega “Marta R.” ti ha condiviso “Retribuzioni 2026”. Non conosci nessuna Marta R. e non aspettavi un file. Il link porta davvero al servizio, a un documento che chiede di accedere con un’altra pagina di login.',
      'A message from the document-sharing service your company uses (authentication passes) says a colleague “Marta R.” shared “Salaries 2026” with you. You know no Marta R. and expected no file. The link really goes to the service, to a document that asks you to sign in through another login page.'
    ),
    answer: 'phishing',
    safeActionChoice: 'report',
    why: bi(
      'Il servizio è vero, ma il contenuto è dell’attaccante: i servizi legittimi vengono abusati per far passare filtri e controlli. L’esca (retribuzioni), il mittente sconosciuto e la richiesta di un secondo accesso sono i segnali decisivi, non l’autenticazione.',
      'The service is real but the content is the attacker’s: legitimate services are abused to pass filters and checks. The bait (salaries), the unknown sender and the request for a second sign-in are the decisive signals, not authentication.'
    ),
    reassess: bi(
      'Se Marta R. fosse una collega reale che ti conferma di persona la condivisione, il giudizio cambierebbe.',
      'If Marta R. were a real colleague confirming the share in person, the judgement would change.'
    ),
    limit: bi(
      'L’autenticazione conferma che il messaggio viene dal servizio, non che il documento sia sicuro o che “Marta R.” esista.',
      'Authentication confirms the message comes from the service, not that the document is safe or that “Marta R.” exists.'
    ),
    action: bi(
      'Non aprire il documento. Segnala il messaggio alla sicurezza e verifica nell’elenco dei “Condivisi con me” dell’app, non dal link.',
      'Do not open the document. Report the message to security and check the app’s “Shared with me” list, not the link.'
    ),
    guideSlug: 'oauth-and-cloud-phishing',
    clues: {
      from: '"Marta R. via DocShare" <notifiche@docshare.example>',
      auth: 'spf=pass · dkim=pass · dmarc=pass (header.from=docshare.example)',
      link: 'https://docshare.example/d/retribuzioni-2026',
      context: bi(
        'Nessuna collega di nome Marta R.; nessun file atteso; il documento chiede un nuovo accesso.',
        'No colleague named Marta R.; no file expected; the document asks for a fresh sign-in.'
      )
    }
  },
  {
    title: bi('Risposta dentro un filo che hai davvero scritto', 'Reply inside a thread you really wrote'),
    observed: bi(
      'Hai scritto tu a un hotel per chiedere un preventivo. Dopo due giorni arriva una risposta nello stesso filo, con il tuo testo citato, da un indirizzo quasi uguale (un dominio con “hotell” al posto di “hotel”): “Ecco il preventivo, per bloccare la data versa la caparra con il link”.',
      'You wrote to a hotel yourself asking for a quote. Two days later a reply arrives in the same thread, quoting your text, from an almost identical address (a domain with “hotell” instead of “hotel”): “Here is the quote, to hold the date pay the deposit with the link”.'
    ),
    answer: 'phishing',
    safeActionChoice: 'verify',
    why: bi(
      'Chi risponde dentro un filo reale ha letto il tuo messaggio: il contesto è credibile proprio per questo. Ma il dominio non è quello dell’hotel (un carattere in più) e la richiesta è di pagare tramite link. Il filo vero non convalida il mittente.',
      'Whoever replies inside a real thread has read your message: the context is believable for that reason. But the domain is not the hotel’s (one extra character) and the request is to pay by link. A real thread does not validate the sender.'
    ),
    reassess: bi(
      'Se il dominio fosse esattamente quello del sito ufficiale dell’hotel e il link portasse al suo dominio, il giudizio sarebbe diverso.',
      'If the domain exactly matched the hotel’s official site and the link went to its domain, the judgement would differ.'
    ),
    limit: bi(
      'Non puoi sapere come l’attaccante abbia visto il filo (casella compromessa, messaggio intercettato). Il fatto che citi il tuo testo non prova nulla sul mittente.',
      'You cannot know how the attacker saw the thread (compromised mailbox, intercepted message). Quoting your text proves nothing about the sender.'
    ),
    action: bi(
      'Non pagare dal link. Cerca il sito dell’hotel in autonomia, usa il numero lì indicato e chiedi di confermare il preventivo e la caparra.',
      'Do not pay from the link. Find the hotel’s website yourself, use the number listed there and ask them to confirm the quote and deposit.'
    ),
    guideSlug: 'links-and-spoofing',
    clues: {
      from: '"Hotel Miramare" <prenotazioni@hotell-miramare.example>',
      replyTo: 'prenotazioni@hotell-miramare.example',
      auth: 'spf=pass · dkim=pass · dmarc=pass (header.from=hotell-miramare.example)',
      link: 'https://pagamenti.hotell-miramare.example/caparra/20481',
      context: bi(
        'Hai scritto tu all’hotel; il filo cita il tuo testo; il dominio ha una lettera in più.',
        'You wrote to the hotel yourself; the thread quotes your text; the domain has an extra letter.'
      )
    }
  },
  {
    title: bi('Avviso di accesso nuovo: arriva davvero', 'New sign-in alert: it really is genuine'),
    observed: bi(
      'Hai appena effettuato l’accesso al tuo account da un telefono nuovo e ricevi subito un avviso “Nuovo accesso rilevato”. Il messaggio non contiene link né richiede azioni: indica il dispositivo e l’ora, che coincidono con quelli appena usati, e suggerisce di cambiare password dalle impostazioni se non sei stato tu.',
      'You have just signed in to your account from a new phone and immediately receive a “New sign-in detected” alert. The message contains no link and asks for no action: it names the device and time, which match what you just used, and suggests changing your password in settings if it was not you.'
    ),
    answer: 'legitimate',
    why: bi(
      'Il messaggio è atteso, coerente con un’azione appena compiuta, non contiene link né chiede dati: non c’è nessuna richiesta da sfruttare. Il riscontro sta nei dettagli (dispositivo e ora) che solo tu potevi verificare.',
      'The message is expected, consistent with an action you just took, contains no link and asks for no data: there is no request to exploit. The confirmation lies in the details (device and time) that only you could check.'
    ),
    reassess: bi(
      'Se l’avviso arrivasse senza un tuo accesso recente, apriresti le impostazioni del servizio dall’app, non dal messaggio.',
      'If the alert arrived without a recent sign-in of yours, you would open the service settings from the app, not the message.'
    ),
    limit: bi(
      'Vale per questo avviso. Un avviso simile arrivato senza che tu abbia fatto nulla andrebbe trattato diversamente.',
      'This holds for this alert. A similar alert arriving when you did nothing would need different handling.'
    ),
    action: bi(
      'Non serve alcuna azione. Se vuoi controllare, apri le impostazioni di sicurezza dal tuo segnalibro e verifica l’elenco dei dispositivi.',
      'No action needed. If you wish to check, open the security settings from your bookmark and review the device list.'
    ),
    guideSlug: 'passwords-and-mfa',
    clues: {
      from: '"Account Notifiche" <sicurezza@servizio-posta.example>',
      auth: 'spf=pass · dkim=pass · dmarc=pass (header.from=servizio-posta.example)',
      context: bi(
        'Accesso da te effettuato pochi secondi prima; dispositivo e ora coincidono; nessun link.',
        'Sign-in made by you seconds earlier; device and time match; no link.'
      )
    }
  },
  {
    title: bi('Chiamata della banca che poi ti scrive', 'Bank call that then writes to you'),
    observed: bi(
      'Ti telefona una persona che dice di essere dell’antifrode della tua banca e ti invia, mentre parlate, un SMS con un codice “per annullare l’operazione sospetta”. Subito dopo arriva un’email, formalmente perfetta, che conferma la pratica e riporta il numero di telefono da cui ti stanno chiamando.',
      'A caller says they are from your bank’s anti-fraud team and, while talking, sends an SMS with a code “to cancel the suspicious transaction”. Right after, a formally perfect email arrives confirming the case and quoting the phone number they are calling from.'
    ),
    answer: 'phishing',
    safeActionChoice: 'report',
    why: bi(
      'Il codice ricevuto per SMS autorizza un pagamento o un accesso: nessuna banca ti chiede di leggerlo a voce. L’email “di conferma” è stata mandata per rinforzare la telefonata e il numero che riporta è proprio quello dell’attaccante.',
      'The code received by SMS authorises a payment or a sign-in: no bank asks you to read it out. The “confirmation” email is sent to reinforce the call and the number it quotes is the attacker’s own.'
    ),
    reassess: bi(
      'Se tu avessi chiamato la banca dal numero sul retro della carta e avessi ricevuto quel codice, la situazione sarebbe diversa.',
      'If you had called the bank on the number on the back of your card and then received that code, the situation would differ.'
    ),
    limit: bi(
      'Nessun controllo sull’email può smentire una truffa che si regge su una telefonata. Il numero scritto nel messaggio non è una verifica.',
      'No check on the email can disprove a scam resting on a phone call. The number written in the message is not a verification.'
    ),
    action: bi(
      'Non comunicare il codice e chiudi la chiamata. Richiama tu il numero sul retro della carta (da un altro telefono) e segnala il tentativo.',
      'Do not share the code and hang up. Call back yourself on the number on the back of your card (from another phone) and report the attempt.'
    ),
    guideSlug: 'sms-voice-and-messaging-scams',
    clues: {
      from: '"Banca Riva Antifrode" <antifrode@bancariva.example>',
      auth: 'spf=pass · dkim=pass · dmarc=pass (header.from=bancariva.example)',
      context: bi(
        'Telefonata non richiesta con richiesta del codice SMS; l’email ripete il numero del chiamante.',
        'Unrequested call asking for the SMS code; the email repeats the caller’s number.'
      )
    }
  },
  {
    level: 1,
    title: bi('Conferma d’ordine che hai fatto davvero', 'Order confirmation you really placed'),
    observed: bi(
      'Ieri sera hai ordinato un libro su un negozio online. Stamattina arriva la conferma con numero d’ordine e link di tracciamento. Aprendo il negozio dal tuo segnalibro, l’ordine compare nel tuo account.',
      'Last night you ordered a book from an online shop. This morning the confirmation arrives with an order number and a tracking link. Opening the shop from your bookmark, the order appears in your account.'
    ),
    answer: 'legitimate',
    why: bi(
      'L’operazione l’hai avviata tu e il riscontro nell’account ufficiale coincide con il messaggio; mittente e link hanno lo stesso dominio.',
      'You started the operation yourself and the official account matches the message; sender and link share the same domain.'
    ),
    limit: bi(
      'Un messaggio coerente non dimostra che il negozio sia onesto: dice solo che l’ordine esiste.',
      'A consistent message does not prove the shop is honest: it only shows the order exists.'
    ),
    reassess: bi(
      'Se il numero d’ordine non comparisse nell’account, tratteresti il messaggio come sospetto.',
      'If the order number did not appear in the account, you would treat the message as suspicious.'
    ),
    action: bi(
      'Procedi pure; per il tracciamento usa l’app o il sito che apri tu.',
      'Go ahead; for tracking use the app or the site you open yourself.'
    ),
    guideSlug: 'delivery-bank-and-authority-messages',
    clues: {
      from: '"Libreria Aurora" <ordini@libreria-aurora.example>',
      auth: 'spf=pass · dkim=pass · dmarc=pass (header.from=libreria-aurora.example)',
      context: bi(
        'Ordine fatto ieri; il numero corrisponde a quello nel tuo account.',
        'Order placed yesterday; the number matches your account.'
      ),
      link: 'https://libreria-aurora.example/ordini/55120'
    }
  },
  {
    level: 1,
    title: bi('Pacco in giacenza: paga le spese', 'Parcel on hold: pay the fees'),
    observed: bi(
      'Non aspetti nessun pacco, ma ricevi un’email: «Pacco in giacenza, paga 1,95 € entro 24 ore». Il pulsante «Verifica spedizione» punta a un dominio che non è quello del corriere e il controllo DMARC fallisce.',
      'You expect no parcel, yet an email says: “Parcel on hold, pay €1.95 within 24 hours”. The “Check delivery” button points to a domain that is not the courier’s and DMARC fails.'
    ),
    answer: 'phishing',
    why: bi(
      'Un piccolo importo e una scadenza breve servono a farti inserire i dati della carta in una pagina falsa; il dominio non appartiene al corriere e l’autenticazione fallisce.',
      'A small amount and a short deadline get you to type card data into a fake page; the domain does not belong to the courier and authentication fails.'
    ),
    limit: bi(
      'Il dominio errato mostra dove porta il pulsante, non dice se esista davvero un pacco a tuo nome.',
      'The wrong domain shows where the button leads; it does not say whether a parcel in your name exists.'
    ),
    reassess: bi(
      'Se avessi un ordine in corso e il corriere confermasse la giacenza sul sito digitato a mano, la giacenza potrebbe essere vera, ma non il pagamento da quel link.',
      'If you had an order in progress and the courier confirmed a hold on the hand-typed site, the hold could be real, but not the payment from that link.'
    ),
    action: bi(
      'Non pagare. Se aspetti un pacco, controlla il tracciamento dal sito ufficiale digitato a mano e segnala l’email.',
      'Do not pay. If you expect a parcel, check tracking on the official site typed by hand and report the email.'
    ),
    guideSlug: 'delivery-bank-and-authority-messages',
    clues: {
      from: '"Servizio Consegne" <avvisi@consegne-pacco.example>',
      auth: 'spf=fail · dkim=none · dmarc=fail (p=REJECT)',
      context: bi(
        'Non aspetti pacchi; richiesta di un pagamento con scadenza di 24 ore.',
        'You expect no parcel; a payment is requested with a 24-hour deadline.'
      ),
      replyTo: 'supporto@consegne-pacco-assistenza.example',
      link: 'Label: Verifica spedizione → Target: hxxps://consegna-pacco-verifica[.]example/p/88213'
    }
  },
  {
    level: 1,
    title: bi('Il tuo conto è stato sospeso', 'Your account has been suspended'),
    observed: bi(
      'Un’email dice che la tua banca ha «sospeso il conto per sicurezza» e ti chiede di accedere dal link per riattivarlo. L’indirizzo mittente contiene un dominio che non è quello della banca e il Reply-To va altrove.',
      'An email says your bank has “suspended the account for security” and asks you to log in via the link to reactivate. The sender address uses a domain that is not the bank’s and the Reply-To goes elsewhere.'
    ),
    answer: 'phishing',
    why: bi(
      'Il timore di perdere l’accesso al conto è la leva classica; il dominio diverso, il Reply-To estraneo e il link verso una pagina di accesso indicano raccolta di credenziali.',
      'Fear of losing account access is the classic lever; the different domain, the foreign Reply-To and the link to a login page point to credential harvesting.'
    ),
    limit: bi(
      'Non sappiamo se la banca abbia davvero un problema con il tuo conto: il messaggio dice solo che non viene da lei.',
      'We cannot tell whether the bank really has a problem with your account: the message only shows it does not come from the bank.'
    ),
    reassess: bi(
      'Se l’app ufficiale mostrasse un avviso identico, tratteresti comunque il link come non attendibile e useresti l’app.',
      'If the official app showed an identical notice, you would still treat the link as untrustworthy and use the app.'
    ),
    action: bi(
      'Non cliccare. Apri l’app della banca dal telefono o digita l’indirizzo, controlla gli avvisi e segnala l’email.',
      'Do not click. Open the bank’s app or type the address, check the alerts and report the email.'
    ),
    guideSlug: 'delivery-bank-and-authority-messages',
    clues: {
      from: '"Banca Riva" <avvisi@bancariva-sicurezza.example>',
      auth: 'spf=fail · dkim=none · dmarc=fail (p=REJECT)',
      context: bi(
        'Non hai ricevuto alcun avviso nell’app; messaggio generico con timore di blocco.',
        'No notice in the app; generic message playing on fear of a block.'
      ),
      replyTo: 'riattiva@conto-verifica.example',
      link: 'Label: bancariva.example/accesso → Target: hxxps://bancariva-accesso[.]example/riattiva'
    }
  },
  {
    level: 1,
    title: bi('Promemoria dell’appuntamento dal dentista', 'Dentist appointment reminder'),
    observed: bi(
      'Hai prenotato una visita dal dentista per giovedì. Il giorno prima arriva un promemoria con data e ora giuste, senza link e senza richieste di dati.',
      'You booked a dentist visit for Thursday. The day before, a reminder arrives with the correct date and time, no link and no data requests.'
    ),
    answer: 'legitimate',
    why: bi(
      'Il messaggio ricorda un evento che conosci, non chiede azioni e proviene da un dominio coerente con lo studio; l’autenticazione è allineata.',
      'The message recalls an event you know, requests no action and comes from a domain consistent with the clinic; authentication is aligned.'
    ),
    limit: bi(
      'Non si può escludere che un attaccante conosca la tua prenotazione; qui però non c’è nulla da cliccare né da pagare.',
      'One cannot exclude that an attacker knows your booking; here, however, there is nothing to click or pay.'
    ),
    reassess: bi(
      'Se il promemoria chiedesse di pagare un anticipo da un link, cambierebbe valutazione.',
      'If the reminder asked for an advance payment from a link, the assessment would change.'
    ),
    action: bi(
      'Nessuna azione; se hai dubbi sull’orario chiama lo studio al numero che già conosci.',
      'No action needed; if unsure about the time, call the clinic on the number you already know.'
    ),
    guideSlug: 'what-is-phishing',
    clues: {
      from: '"Studio Dentistico Bianchi" <info@studiobianchi.example>',
      auth: 'spf=pass · dkim=pass · dmarc=pass (header.from=studiobianchi.example)',
      context: bi(
        'Visita prenotata da te per giovedì; nessun link e nessuna richiesta di dati.',
        'Visit booked by you for Thursday; no link and no data request.'
      )
    }
  },
  {
    level: 2,
    title: bi('Rimborso fiscale disponibile', 'Tax refund available'),
    observed: bi(
      'Un’email annuncia un rimborso fiscale di 412,60 € e invita a compilare un modulo con IBAN e dati della carta. Il dominio non è quello dell’ente e l’indirizzo ha un nome generico.',
      'An email announces a tax refund of €412.60 and invites you to fill in a form with IBAN and card details. The domain is not the agency’s and the address has a generic name.'
    ),
    answer: 'phishing',
    why: bi(
      'Un rimborso atteso da nessuno e un modulo con dati di pagamento sono la combinazione tipica della frode del rimborso; l’ente usa aree riservate, non moduli da link.',
      'A refund nobody expected plus a form asking for payment data is the typical refund fraud; the agency uses personal areas, not forms from links.'
    ),
    limit: bi(
      'Il messaggio non prova che non ti spetti un rimborso: dice solo che questo canale non è affidabile.',
      'The message does not prove you are not owed a refund: it only shows this channel is not reliable.'
    ),
    reassess: bi(
      'Se la tua area riservata mostrasse un rimborso in corso, resterebbe vero che il modulo da link non va usato.',
      'If your personal area showed a refund in progress, it would still be true that the form from the link must not be used.'
    ),
    action: bi(
      'Non compilare il modulo. Accedi all’area riservata dell’ente digitando l’indirizzo e segnala l’email.',
      'Do not fill in the form. Log in to the agency’s personal area by typing the address and report the email.'
    ),
    guideSlug: 'delivery-bank-and-authority-messages',
    clues: {
      from: '"Agenzia Rimborsi" <noreply@rimborsi-fiscali.example>',
      auth: 'spf=fail · dkim=none · dmarc=fail (p=REJECT)',
      context: bi(
        'Non hai chiesto alcun rimborso; il modulo richiede IBAN e carta.',
        'You requested no refund; the form asks for IBAN and card.'
      ),
      replyTo: 'pratiche@rimborsi-online.example',
      link: 'https://rimborsi-fiscali-pratica.example/modulo/412'
    }
  },
  {
    level: 2,
    title: bi('Lavoro da casa: 150 € al giorno', 'Work from home: €150 a day'),
    observed: bi(
      'Non hai inviato candidature, ma arriva un’offerta: «150 € al giorno, 30 minuti, nessuna esperienza». Il mittente usa un indirizzo di un servizio di posta gratuito e chiede di scrivere su una chat privata.',
      'You sent no applications, yet an offer arrives: “€150 a day, 30 minutes, no experience”. The sender uses a free mail service address and asks you to write on a private chat.'
    ),
    answer: 'phishing',
    why: bi(
      'Offerta non richiesta, guadagno alto e spostamento su una chat privata sono i segnali tipici delle truffe del compito, che poi chiedono denaro per sbloccare i guadagni.',
      'An unsolicited offer, high earnings and a move to a private chat are the typical signals of task scams, which later ask for money to unlock earnings.'
    ),
    limit: bi(
      'Il messaggio non dimostra che il datore di lavoro non esista; mostra che il metodo di contatto non è affidabile.',
      'The message does not prove the employer does not exist; it shows the contact method is not reliable.'
    ),
    reassess: bi(
      'Se l’azienda comparisse nei canali ufficiali con la stessa offerta, avresti comunque modo di candidarti da lì.',
      'If the company appeared in official channels with the same offer, you could still apply from there.'
    ),
    action: bi(
      'Non rispondere e non spostare la conversazione. Segnala l’email; per un lavoro vero usa i portali ufficiali dell’azienda.',
      'Do not reply or move the conversation. Report the email; for a real job use the company’s official portals.'
    ),
    guideSlug: 'job-investment-and-romance-scams',
    clues: {
      from: '"Talent Plus HR" <selezione.talent@posta-libera.example>',
      auth: 'spf=pass · dkim=none · dmarc=none (header.from=posta-libera.example)',
      context: bi(
        'Nessuna candidatura inviata; guadagno promesso molto superiore al lavoro richiesto.',
        'No application sent; promised earnings far above the work required.'
      ),
      replyTo: 'lavoro.facile@posta-libera.example',
      link: 'https://chat-talent.example/candidati'
    }
  },
  {
    level: 2,
    title: bi('Un amico ti ha taggato in una foto', 'A friend tagged you in a photo'),
    observed: bi(
      'Un’email di notifica dice che un amico ti ha taggato in una foto sulla rete sociale che usi. Manca la firma DKIM e il link porta a un indirizzo che sembra quello della rete, ma non puoi esserne certo.',
      'A notification email says a friend tagged you in a photo on the social network you use. The DKIM signature is missing and the link goes to an address that looks like the network’s, but you cannot be sure.'
    ),
    answer: 'verify-elsewhere',
    why: bi(
      'Le notifiche vere esistono, ma l’assenza di firma e un link non verificabile impongono di non fidarsi del messaggio e di controllare dall’app.',
      'Genuine notifications exist, but a missing signature and an unverifiable link mean you should not trust the message and should check from the app.'
    ),
    limit: bi(
      'I dati non permettono di dire se la notifica sia vera o falsa: dicono solo che il messaggio da solo non basta.',
      'The data do not say whether the notification is genuine or fake: they only say the message alone is not enough.'
    ),
    reassess: bi(
      'Se l’app mostrasse davvero il tag, la notifica sarebbe attendibile, ma il link resterebbe da non usare.',
      'If the app really showed the tag, the notification would be reliable, but the link would still not be used.'
    ),
    action: bi(
      'Apri l’app o il sito digitato a mano e controlla le notifiche lì; non usare il link nell’email.',
      'Open the app or the hand-typed site and check notifications there; do not use the link in the email.'
    ),
    guideSlug: 'social-media-and-marketplace-scams',
    clues: {
      from: '"Rete Sociale" <notifiche@rete-sociale.example>',
      auth: 'spf=pass · dkim=none · dmarc=none (header.from=rete-sociale.example)',
      context: bi(
        'Usi quella rete, ma non aspettavi un tag; la notifica è generica.',
        'You use that network but expected no tag; the notification is generic.'
      ),
      link: 'https://rete-sociale.example/foto/tag?u=88'
    }
  },
  {
    level: 2,
    title: bi('Multa non pagata: paga entro 5 giorni', 'Unpaid fine: pay within 5 days'),
    observed: bi(
      'Un’email della «Polizia Locale» segnala una multa non pagata e un aumento dell’importo dopo 5 giorni, con un pulsante di pagamento. Il dominio non è istituzionale e il pulsante porta a una pagina diversa da quella del mittente.',
      'An email from the “Local Police” reports an unpaid fine with an increase after 5 days and a payment button. The domain is not institutional and the button leads to a page different from the sender’s.'
    ),
    answer: 'phishing',
    why: bi(
      'Sanzione generica, minaccia di aumento e pagamento da link sono la formula classica; gli enti veri notificano per canali ufficiali e non chiedono carte da un’email.',
      'A generic penalty, a threat of increase and payment from a link are the classic formula; real bodies notify through official channels and do not ask for cards from an email.'
    ),
    limit: bi(
      'Non si può sapere se tu abbia davvero una multa: il messaggio non è comunque un canale affidabile per scoprirlo.',
      'One cannot know whether you really have a fine: the message is not a reliable channel to find out anyway.'
    ),
    reassess: bi(
      'Se il portale ufficiale mostrasse una sanzione, pagheresti da lì e non dal link.',
      'If the official portal showed a penalty, you would pay from there, not from the link.'
    ),
    action: bi(
      'Non pagare dal link. Verifica sul portale dell’ente digitato a mano o con una telefonata al numero ufficiale, e segnala il messaggio.',
      'Do not pay from the link. Check on the agency’s hand-typed portal or with a call to the official number, and report the message.'
    ),
    guideSlug: 'delivery-bank-and-authority-messages',
    clues: {
      from: '"Polizia Locale" <sanzioni@polizialocale-sanzioni.example>',
      auth: 'spf=fail · dkim=none · dmarc=fail (p=REJECT)',
      context: bi(
        'Nessuna multa nota; importo non indicato e aumento dopo 5 giorni.',
        'No known fine; amount not stated and increase after 5 days.'
      ),
      link: 'Label: pagopa.example/sanzione → Target: hxxps://pagopa-sanzione-pagamento[.]example/p/7731'
    }
  },
  {
    level: 2,
    title: bi('Codice di accesso: lo hai appena richiesto', 'Login code: you just requested it'),
    observed: bi(
      'Stai accedendo al tuo account e un attimo dopo arriva un’email con un codice a sei cifre. Nel messaggio non ci sono link, il mittente ha autenticazione allineata e l’orario coincide con il tuo tentativo.',
      'You are signing in to your account and a moment later an email arrives with a six-digit code. The message contains no links, the sender has aligned authentication and the time matches your attempt.'
    ),
    answer: 'legitimate',
    why: bi(
      'Il codice è arrivato subito dopo la tua azione, senza link, da un dominio coerente: l’evento nasce da te.',
      'The code arrived right after your action, without links, from a consistent domain: the event originates from you.'
    ),
    limit: bi(
      'La mail da sola non prova che il sito su cui stai digitando il codice sia quello giusto: controlla l’indirizzo prima di inserirlo.',
      'The email alone does not prove that the site where you are typing the code is the right one: check the address before entering it.'
    ),
    reassess: bi(
      'Se il codice arrivasse senza che tu stessi accedendo, lo ignoreresti e cambieresti la password.',
      'If the code arrived when you were not signing in, you would ignore it and change the password.'
    ),
    action: bi(
      'Inserisci il codice solo nella pagina che hai aperto tu e non comunicarlo a nessuno.',
      'Enter the code only on the page you opened yourself and share it with nobody.'
    ),
    guideSlug: 'passwords-and-mfa',
    clues: {
      from: '"Accesso Sicuro" <no-reply@accessosicuro.example>',
      auth: 'spf=pass · dkim=pass · dmarc=pass (header.from=accessosicuro.example)',
      context: bi(
        'Codice arrivato pochi secondi dopo il tuo tentativo di accesso.',
        'Code arrived seconds after your sign-in attempt.'
      )
    }
  },
  {
    level: 3,
    title: bi('Ricevuta di pagamento in allegato .html', 'Payment receipt as an .html attachment'),
    observed: bi(
      'Un contatto commerciale ti manda «Ricevuta_8841.html» per un pagamento che non hai fatto. L’autenticazione è allineata, ma il corpo del messaggio è generico e l’allegato è una pagina HTML.',
      'A business contact sends “Receipt_8841.html” for a payment you did not make. Authentication is aligned, but the body is generic and the attachment is an HTML page.'
    ),
    answer: 'phishing',
    why: bi(
      'Un allegato HTML apre una finta pagina di accesso in locale; l’autenticazione corretta può dipendere da un account compromesso e non salva dal contenuto.',
      'An HTML attachment opens a fake login page locally; correct authentication may depend on a compromised account and does not clear the content.'
    ),
    limit: bi(
      'Il mittente reale potrebbe essere vittima di un furto di account: «pass» non dice che sia onesto.',
      'The real sender may be a victim of account takeover: “pass” does not say they are honest.'
    ),
    reassess: bi(
      'Se il fornitore confermasse per telefono l’invio, il file resterebbe comunque da non aprire e da far controllare.',
      'If the supplier confirmed the mailing by phone, the file would still not be opened and should be checked.'
    ),
    action: bi(
      'Non aprire l’allegato. Chiama il contatto a un numero noto, segnala l’email e avvisa l’IT.',
      'Do not open the attachment. Call the contact on a known number, report the email and tell IT.'
    ),
    guideSlug: 'attachment-and-container-analysis',
    clues: {
      from: '"Contabilità Fornitore" <amministrazione@fornitore-servizi.example>',
      auth: 'spf=pass · dkim=pass · dmarc=pass (header.from=fornitore-servizi.example)',
      context: bi(
        'Nessun pagamento effettuato; allegato HTML inatteso.',
        'No payment made; unexpected HTML attachment.'
      ),
      attachment: 'Ricevuta_8841.html'
    }
  },
  {
    level: 3,
    title: bi('Un conoscente ti propone un investimento', 'An acquaintance proposes an investment'),
    observed: bi(
      'Un nome che conosci ti scrive da un indirizzo gratuito: ha «cambiato vita» con una piattaforma e ti propone di provarla. L’indirizzo non è quello che usa di solito e il Reply-To rimanda a un’altra casella.',
      'A name you know writes from a free address: they “changed their life” with a platform and suggest you try it. The address is not the one they usually use and the Reply-To points to another mailbox.'
    ),
    answer: 'phishing',
    why: bi(
      'Nome conosciuto con indirizzo nuovo, promessa di guadagni e Reply-To diverso indicano un profilo impersonato o un account rubato usato per spingere un investimento.',
      'A known name with a new address, a promise of earnings and a different Reply-To point to an impersonated profile or a stolen account used to push an investment.'
    ),
    limit: bi(
      'Non sappiamo se l’amico sia stato truffato a sua volta: sappiamo che questo messaggio non è un canale affidabile.',
      'We do not know whether the friend was scammed in turn: we know this message is not a reliable channel.'
    ),
    reassess: bi(
      'Se l’amico confermasse a voce di aver scritto, dovresti comunque verificare l’intermediario negli elenchi ufficiali.',
      'If the friend confirmed by voice that they wrote, you would still check the intermediary in the official registers.'
    ),
    action: bi(
      'Non rispondere e non versare nulla. Chiama l’amico al numero che hai già e verifica l’intermediario negli elenchi ufficiali.',
      'Do not reply or send money. Call the friend on the number you already have and check the intermediary in the official registers.'
    ),
    guideSlug: 'job-investment-and-romance-scams',
    clues: {
      from: '"Luca Ferretti" <luca.ferretti@posta-libera.example>',
      auth: 'spf=pass · dkim=none · dmarc=none (header.from=posta-libera.example)',
      context: bi(
        'L’amico di solito usa un altro indirizzo; richiesta di provare una piattaforma.',
        'The friend normally uses another address; request to try a platform.'
      ),
      replyTo: 'investi.con.luca@posta-libera.example',
      link: 'https://piattaforma-trading-pro.example/registrati?ref=luca'
    }
  },
  {
    level: 3,
    title: bi('Nuovo numero di recupero aggiunto', 'New recovery number added'),
    observed: bi(
      'Un’email del tuo provider, con autenticazione allineata, dice che è stato aggiunto un numero di recupero al tuo account. Non ricordi di averlo fatto, ma potresti averlo fatto mesi fa e il link porta alla pagina ufficiale.',
      'An email from your provider, with aligned authentication, says a recovery number was added to your account. You do not recall doing it, but you may have done it months ago, and the link leads to the official page.'
    ),
    answer: 'verify-elsewhere',
    why: bi(
      'Il messaggio è autentico, ma proprio per questo l’evento può essere reale e opera di un attaccante: va controllato nelle impostazioni dell’account.',
      'The message is authentic, which is exactly why the event may be real and the attacker’s work: it must be checked in the account settings.'
    ),
    limit: bi(
      'L’email prova che il provider ha inviato l’avviso, non che l’aggiunta del numero sia stata legittima.',
      'The email proves the provider sent the notice, not that the number’s addition was legitimate.'
    ),
    reassess: bi(
      'Se nelle impostazioni trovassi un numero tuo, l’avviso sarebbe chiuso; se ne trovassi uno sconosciuto, dovresti agire come per un account compromesso.',
      'If you found your own number in the settings, the notice would be closed; if you found an unknown one, you would act as for a compromised account.'
    ),
    action: bi(
      'Apri il provider dal segnalibro, controlla numeri di recupero e accessi recenti, e se vedi qualcosa di strano cambia la password e revoca le sessioni.',
      'Open the provider from your bookmark, check recovery numbers and recent sign-ins, and if anything looks odd change the password and revoke sessions.'
    ),
    guideSlug: 'sim-swap-and-account-takeover',
    clues: {
      from: '"Sicurezza Account" <sicurezza@postafacile.example>',
      auth: 'spf=pass · dkim=pass · dmarc=pass (header.from=postafacile.example)',
      context: bi(
        'Non ricordi di aver aggiunto il numero; il messaggio è autentico.',
        'You do not remember adding the number; the message is authentic.'
      ),
      link: 'https://account.postafacile.example/sicurezza'
    }
  },
  {
    level: 3,
    title: bi('Verifica la tua identità con un selfie', 'Verify your identity with a selfie'),
    observed: bi(
      'Un’email richiede un «controllo identità» con selfie e documento entro 24 ore, altrimenti l’account sarà chiuso. Il testo è fluido e preciso, ma il dominio e il link non sono quelli del servizio e DMARC fallisce.',
      'An email requests an “identity check” with a selfie and document within 24 hours or the account will be closed. The text is fluent and precise, but the domain and link are not the service’s and DMARC fails.'
    ),
    answer: 'phishing',
    why: bi(
      'La qualità del testo non prova nulla: con l’IA i messaggi sono corretti. Contano dominio, fallimento DMARC e la richiesta di documenti da un link.',
      'Text quality proves nothing: with AI, messages are correct. What matters are the domain, the DMARC failure and the request for documents from a link.'
    ),
    limit: bi(
      'Non sappiamo se il servizio richieda mai una verifica d’identità: sappiamo che questo canale non è il suo.',
      'We do not know whether the service ever requires identity verification: we know this channel is not theirs.'
    ),
    reassess: bi(
      'Se l’app ufficiale chiedesse la stessa verifica, la faresti da lì, mai dal link.',
      'If the official app asked for the same verification, you would do it there, never from the link.'
    ),
    action: bi(
      'Non inviare documenti né selfie. Apri l’app o il sito ufficiale, controlla gli avvisi e segnala l’email.',
      'Do not send documents or selfies. Open the official app or site, check the alerts and report the email.'
    ),
    guideSlug: 'ai-generated-phishing-and-deepfakes',
    clues: {
      from: '"Verifica Account" <verifica@identita-controllo.example>',
      auth: 'spf=fail · dkim=none · dmarc=fail (p=REJECT)',
      context: bi(
        'Nessun avviso nell’app; richiesta di documento e selfie con scadenza.',
        'No notice in the app; request for document and selfie with a deadline.'
      ),
      link: 'https://identita-controllo.example/kyc/start'
    }
  },
  {
    level: 3,
    title: bi('Fattura mensile del tuo operatore', 'Monthly bill from your operator'),
    observed: bi(
      'Come ogni mese ricevi la fattura del tuo operatore telefonico, con importo coerente con il piano. Il PDF è allegato, il link porta all’area clienti ufficiale e l’autenticazione è allineata. L’importo coincide con quello nell’app.',
      'As every month you receive your phone operator’s bill, with an amount consistent with your plan. The PDF is attached, the link leads to the official customer area and authentication is aligned. The amount matches the one in the app.'
    ),
    answer: 'legitimate',
    why: bi(
      'Il messaggio è atteso, proviene dal dominio dell’operatore, e l’importo coincide con quello visibile nell’app ufficiale.',
      'The message is expected, comes from the operator’s domain and the amount matches the one visible in the official app.'
    ),
    limit: bi(
      'L’allegato non è stato analizzato da noi: la conferma viene dal riscontro nell’app, non dal file.',
      'We did not analyse the attachment: confirmation comes from the match in the app, not from the file.'
    ),
    reassess: bi(
      'Se l’importo nell’app fosse diverso o il link portasse a un altro dominio, cambieresti valutazione.',
      'If the amount in the app differed or the link led to another domain, you would change your assessment.'
    ),
    action: bi(
      'Puoi aprire il PDF o consultare la fattura dall’app; non servono altre azioni.',
      'You can open the PDF or read the bill in the app; no further action is needed.'
    ),
    guideSlug: 'delivery-bank-and-authority-messages',
    clues: {
      from: '"Telefonia Nova" <fatture@telefonianova.example>',
      auth: 'spf=pass · dkim=pass · dmarc=pass (header.from=telefonianova.example)',
      context: bi(
        'Fattura mensile attesa; importo identico a quello nell’app.',
        'Expected monthly bill; amount identical to the app.'
      ),
      link: 'https://clienti.telefonianova.example/fatture/2026-03',
      attachment: 'Fattura_2026-03.pdf'
    }
  },
  {
    level: 3,
    title: bi('«Ciao papà, paga questa bolletta per me»', '“Hi dad, pay this bill for me”'),
    observed: bi(
      'Ricevi un’email dalla casella personale di tua figlia (il nome è il suo): ti chiede di pagare una bolletta urgente per lei. L’autenticazione è allineata, ma di solito ti scrive in chat e non ha mai chiesto denaro così.',
      'You receive an email from your daughter’s personal mailbox (the name is hers): she asks you to pay an urgent bill for her. Authentication is aligned, but she usually writes in chat and has never asked for money this way.'
    ),
    answer: 'verify-elsewhere',
    why: bi(
      'Il messaggio è tecnicamente coerente, ma un canale insolito con urgenza e denaro richiede una conferma esterna: l’account potrebbe essere stato rubato.',
      'The message is technically consistent, but an unusual channel with urgency and money requires external confirmation: the account may have been stolen.'
    ),
    limit: bi(
      'I dati non dicono se sia davvero lei: dicono solo che il messaggio proviene dalla sua casella.',
      'The data do not say whether it is really her: they only say the message comes from her mailbox.'
    ),
    reassess: bi(
      'Se lei confermasse a voce e riconoscessi il beneficiario, potresti procedere con la stessa prudenza usata per altri pagamenti.',
      'If she confirmed by voice and you recognised the beneficiary, you could proceed with the same caution used for other payments.'
    ),
    action: bi(
      'Non pagare. Chiamala al numero che hai già, o usa la parola in codice di famiglia, e solo dopo decidi.',
      'Do not pay. Call her on the number you already have, or use the family code word, and only then decide.'
    ),
    guideSlug: 'protecting-family-and-colleagues',
    clues: {
      from: '"Chiara Rossi" <chiara.rossi@posta-famiglia.example>',
      auth: 'spf=pass · dkim=pass · dmarc=pass (header.from=posta-famiglia.example)',
      context: bi(
        'Canale insolito, richiesta di pagare in fretta e di non disturbare la mamma.',
        'Unusual channel, request to pay quickly and not to bother mum.'
      )
    }
  },
  {
    level: 3,
    title: bi('Il tuo profilo è stato segnalato', 'Your profile has been reported'),
    observed: bi(
      'Un’email dice che il tuo profilo social è stato segnalato e sarà chiuso entro 24 ore, a meno di contestare dal link. Il mittente imita l’assistenza della rete, ma il dominio è diverso e DMARC fallisce.',
      'An email says your social profile was reported and will be closed within 24 hours unless you appeal from the link. The sender imitates the network’s support, but the domain is different and DMARC fails.'
    ),
    answer: 'phishing',
    why: bi(
      'La minaccia di chiusura e il modulo di contestazione che chiede la password sono la formula del furto di profili; il dominio non è quello della rete.',
      'The threat of closure and an appeal form asking for your password are the profile-theft formula; the domain is not the network’s.'
    ),
    limit: bi(
      'Non sappiamo se il profilo sia stato davvero segnalato: dalla pagina ufficiale lo vedresti.',
      'We do not know whether the profile was really reported: you would see it on the official page.'
    ),
    reassess: bi(
      'Se nelle impostazioni dell’app trovassi un avviso di segnalazione, contesteresti da lì e non dal link.',
      'If you found a report notice in the app settings, you would appeal from there and not from the link.'
    ),
    action: bi(
      'Non cliccare. Apri l’app, controlla le notifiche di sicurezza, cambia la password se hai dubbi e segnala l’email.',
      'Do not click. Open the app, check security notices, change the password if in doubt and report the email.'
    ),
    guideSlug: 'social-media-and-marketplace-scams',
    clues: {
      from: '"Assistenza Rete" <supporto@rete-sociale-assistenza.example>',
      auth: 'spf=fail · dkim=none · dmarc=fail (p=REJECT)',
      context: bi(
        'Nessun avviso nell’app; minaccia di chiusura entro 24 ore.',
        'No notice in the app; threat of closure within 24 hours.'
      ),
      link: 'Label: rete-sociale.example/contesta → Target: hxxps://rete-sociale-contesta[.]example/appello'
    }
  },
  {
    level: 1,
    title: bi('SMS: pacco in giacenza', 'SMS: parcel on hold'),
    observed: bi(
      'Non aspetti pacchi, ma arriva un SMS dal mittente «POSTE», nello stesso thread dei messaggi veri del corriere: «Pacco in giacenza, paga 1,95 € entro 24 ore». Il link è accorciato.',
      'You expect no parcels, yet an SMS arrives from sender “POST”, inside the same thread as the courier’s genuine messages: “Parcel on hold, pay €1.95 within 24 hours”. The link is shortened.'
    ),
    answer: 'phishing',
    why: bi(
      'Il nome del mittente di un SMS può essere falsificato e inserito in un thread esistente; piccolo importo, scadenza e link accorciato sono la formula classica dello smishing.',
      'An SMS sender name can be forged and slipped into an existing thread; a small amount, a deadline and a shortened link are the classic smishing formula.'
    ),
    limit: bi(
      'Un thread «giusto» non prova che il messaggio sia del corriere: in un SMS non esistono controlli di autenticazione da leggere.',
      'A “right” thread does not prove the message is the courier’s: an SMS has no authentication checks to read.'
    ),
    reassess: bi(
      'Se avessi un ordine in corso e il sito del corriere, digitato a mano, mostrasse una giacenza, la giacenza potrebbe essere vera ma non il pagamento da quel link.',
      'If you had an order in progress and the courier’s hand-typed site showed a hold, the hold could be real but not the payment from that link.'
    ),
    action: bi(
      'Non aprire il link. Controlla il tracciamento dal sito ufficiale digitato a mano e inoltra l’SMS al servizio di segnalazione del tuo operatore.',
      'Do not open the link. Check tracking on the official site typed by hand and forward the SMS to your operator’s reporting service.'
    ),
    guideSlug: 'delivery-bank-and-authority-messages',
    chat: {
      channel: 'sms',
      sender: {
        name: bi('POSTE', 'POSTE'),
        number: 'POSTE (nome scelto da chi invia)',
        saved: false,
        facts: [
          bi(
            'Mittente alfanumerico: il nome lo sceglie chi invia, non è un numero verificato.',
            'Alphanumeric sender: the sender chooses the name, it is not a verified number.'
          ),
          bi(
            'Il messaggio compare nello stesso thread di un SMS reale di marzo.',
            'The message appears in the same thread as a genuine SMS from March.'
          )
        ]
      },
      day: bi('Oggi', 'Today'),
      messages: [
        {
          from: 'them',
          text: bi(
            'Il tuo pacco è stato consegnato al punto di ritiro. Codice ritiro: 7731.',
            'Your parcel was delivered to the pick-up point. Pick-up code: 7731.'
          ),
          time: 'Mar 12 · 10:02'
        },
        {
          from: 'them',
          text: bi(
            'POSTE: pacco in giacenza. Paga 1,95 € entro 24h per evitare la restituzione:',
            'POSTE: parcel on hold. Pay €1.95 within 24h to avoid return:'
          ),
          time: '09:41',
          link: { href: 'https://brevi.example/k9Pq', short: true }
        }
      ],
      replyNote: bi(
        'Rispondere conferma che il numero è attivo e ti espone a nuovi tentativi: non serve rispondere a un SMS che non aspettavi.',
        'Replying confirms the number is active and exposes you to more attempts: there is no need to answer an SMS you did not expect.'
      ),
      context: bi(
        'Non hai ordinato nulla; il thread contiene un messaggio vero di marzo.',
        'You ordered nothing; the thread holds a genuine message from March.'
      )
    }
  },
  {
    level: 1,
    title: bi('SMS: codice appena richiesto', 'SMS: code you just requested'),
    observed: bi(
      'Stai pagando con la carta su un sito e, un attimo dopo, ricevi un SMS dalla banca con un codice di conferma e l’importo esatto del tuo acquisto. Nessun link, nessuna richiesta di richiamare.',
      'You are paying by card on a site and, a moment later, receive an SMS from the bank with a confirmation code and the exact amount of your purchase. No link, no request to call back.'
    ),
    answer: 'legitimate',
    why: bi(
      'Il codice arriva subito dopo un’azione tua, riporta l’importo che conosci e non chiede nulla di diverso dall’inserirlo nella pagina di pagamento che hai aperto.',
      'The code arrives right after your own action, shows the amount you know and asks nothing other than entering it on the payment page you opened.'
    ),
    limit: bi(
      'Il testo dell’SMS non dimostra che la pagina in cui stai per digitarlo sia quella giusta: controlla il sito prima di inserire il codice.',
      'The SMS text does not prove the page where you are about to type it is the right one: check the site before entering the code.'
    ),
    reassess: bi(
      'Se il codice arrivasse senza che tu stessi pagando, o con un importo che non riconosci, non lo useresti e chiameresti la banca.',
      'If the code arrived when you were not paying, or with an amount you do not recognise, you would not use it and would call the bank.'
    ),
    action: bi(
      'Inserisci il codice solo nella pagina di pagamento che hai aperto tu e non comunicarlo a nessuno, nemmeno a chi dice di essere della banca.',
      'Enter the code only on the payment page you opened yourself and share it with nobody, not even someone claiming to be from the bank.'
    ),
    guideSlug: 'passwords-and-mfa',
    chat: {
      channel: 'sms',
      sender: {
        name: bi('BancaRiva', 'BancaRiva'),
        number: 'BancaRiva (nome del mittente)',
        saved: false,
        facts: [
          bi(
            'Mittente alfanumerico già presente nei tuoi messaggi della banca.',
            'Alphanumeric sender already present in your bank messages.'
          )
        ]
      },
      day: bi('Oggi', 'Today'),
      messages: [
        {
          from: 'them',
          text: bi(
            'BancaRiva: codice 482913 per confermare il pagamento di 39,90 € a LIBRERIA AURORA. Non comunicarlo a nessuno.',
            'BancaRiva: code 482913 to confirm the payment of €39.90 to LIBRERIA AURORA. Do not share it with anyone.'
          ),
          time: '11:03'
        }
      ],
      replyNote: bi(
        'Non serve rispondere: il codice si digita nella pagina di pagamento.',
        'No reply is needed: the code is typed into the payment page.'
      ),
      context: bi(
        'Stai pagando proprio ora e l’importo coincide con il carrello.',
        'You are paying right now and the amount matches the basket.'
      )
    }
  },
  {
    level: 2,
    title: bi('SMS: «accesso anomalo, richiama subito»', 'SMS: “unusual login, call back now”'),
    observed: bi(
      'Un SMS dal mittente «Antifrode» dice che il tuo conto è stato usato da un dispositivo sconosciuto e ti chiede di richiamare un numero entro 30 minuti. Il numero è diverso da quello stampato sulla tua carta.',
      'An SMS from sender “Antifraud” says your account was used from an unknown device and asks you to call a number within 30 minutes. The number differs from the one printed on your card.'
    ),
    answer: 'phishing',
    why: bi(
      'La richiesta di richiamare è il primo passo del vishing: al telefono un finto operatore ti guida a «annullare» un bonifico autorizzandolo davvero. Il numero non coincide con quello ufficiale.',
      'The call-back request is the first step of vishing: on the phone a fake agent guides you to “cancel” a transfer by really authorising it. The number does not match the official one.'
    ),
    limit: bi(
      'L’SMS non prova che il conto sia a rischio: dice solo che chi scrive vuole che tu chiami un numero scelto da lui.',
      'The SMS does not prove the account is at risk: it only shows the writer wants you to call a number of their choosing.'
    ),
    reassess: bi(
      'Se l’app della banca mostrasse un avviso identico, useresti comunque il numero stampato sulla carta e non quello dell’SMS.',
      'If the bank app showed an identical alert, you would still use the number printed on your card and not the SMS’s.'
    ),
    action: bi(
      'Non richiamare. Apri l’app o chiama il numero sulla carta, controlla i movimenti e inoltra l’SMS al servizio di segnalazione.',
      'Do not call back. Open the app or call the number on your card, check the transactions and forward the SMS to the reporting service.'
    ),
    guideSlug: 'delivery-bank-and-authority-messages',
    chat: {
      channel: 'sms',
      sender: {
        name: bi('Antifrode', 'Antifraud'),
        number: '+39 02 0000 0000 (numero indicato nel testo)',
        saved: false,
        facts: [
          bi('Mittente sconosciuto, non presente tra i contatti.', 'Unknown sender, not among your contacts.'),
          bi(
            'Il numero da richiamare non è quello sul retro della tua carta.',
            'The number to call is not the one on the back of your card.'
          )
        ]
      },
      day: bi('Oggi', 'Today'),
      messages: [
        {
          from: 'them',
          text: bi(
            'ANTIFRODE: rilevato accesso anomalo al tuo conto da dispositivo sconosciuto.',
            'ANTIFRAUD: unusual access to your account from an unknown device detected.'
          ),
          time: '08:15'
        },
        {
          from: 'them',
          text: bi(
            'Richiama entro 30 minuti il numero 02 0000 0000 per bloccare l’operazione.',
            'Call 02 0000 0000 within 30 minutes to block the operation.'
          ),
          time: '08:15'
        }
      ],
      replyNote: bi(
        'Non rispondere e non richiamare: chi scrive vuole portarti al telefono, dove la pressione è più forte.',
        'Do not reply or call back: the writer wants to bring you to the phone, where pressure is stronger.'
      ),
      context: bi(
        'Nessun avviso nell’app della banca; il numero non coincide con quello sulla carta.',
        'No alert in the bank app; the number does not match the one on your card.'
      )
    }
  },
  {
    level: 2,
    title: bi('SMS: pedaggio non pagato', 'SMS: unpaid toll'),
    observed: bi(
      'Un SMS da un numero sconosciuto dice che hai un pedaggio non pagato e che l’importo aumenterà dopo 48 ore. Il link porta a un dominio generico di pagamento, non al sito del gestore autostradale.',
      'An SMS from an unknown number says you have an unpaid toll and that the amount will increase after 48 hours. The link goes to a generic payment domain, not the toll operator’s site.'
    ),
    answer: 'phishing',
    why: bi(
      'Importo piccolo, minaccia di aumento e pagamento da un link ricevuto per SMS sono la formula tipica; i gestori usano aree riservate e bollettini ufficiali.',
      'A small amount, a threat of increase and payment from a link received by SMS are the typical formula; operators use personal areas and official payment slips.'
    ),
    limit: bi(
      'Non sappiamo se tu abbia davvero un pedaggio aperto: l’SMS non è però un canale affidabile per scoprirlo.',
      'We do not know whether you really have an open toll: the SMS is however not a reliable channel to find out.'
    ),
    reassess: bi(
      'Se l’area riservata del gestore mostrasse un pedaggio aperto, pagheresti da lì e non dal link.',
      'If the operator’s personal area showed an open toll, you would pay from there and not from the link.'
    ),
    action: bi(
      'Non pagare dal link. Accedi al sito del gestore digitando l’indirizzo e verifica; segnala e blocca il numero.',
      'Do not pay from the link. Log in to the operator’s site by typing the address and verify; report and block the number.'
    ),
    guideSlug: 'delivery-bank-and-authority-messages',
    chat: {
      channel: 'sms',
      sender: {
        name: bi('+39 351 000 0412', '+39 351 000 0412'),
        number: '+39 351 000 0412',
        saved: false,
        facts: [
          bi('Numero mobile sconosciuto, nessun nome salvato.', 'Unknown mobile number, no saved name.'),
          bi(
            'Il gestore autostradale non scrive da numeri privati.',
            'The toll operator does not write from private numbers.'
          )
        ]
      },
      day: bi('Oggi', 'Today'),
      messages: [
        {
          from: 'them',
          text: bi(
            'Gentile cliente, risulta un pedaggio non pagato di 3,40 €. Dopo 48 ore l’importo salirà a 29 €. Paga ora:',
            'Dear customer, an unpaid toll of €3.40 is recorded. After 48 hours the amount will rise to €29. Pay now:'
          ),
          time: '14:27',
          link: { href: 'https://pedaggio-pagamento-rapido.example/p/3399' }
        }
      ],
      replyNote: bi(
        'Rispondere segnala che il numero è attivo: aspettati altri messaggi simili.',
        'Replying shows the number is active: expect more messages like it.'
      ),
      context: bi(
        'Non ricordi tratte recenti; l’importo cresce da 3,40 € a 29 €.',
        'You recall no recent trips; the amount grows from €3.40 to €29.'
      )
    }
  },
  {
    level: 3,
    title: bi('SMS: consegna da un corriere che non ricordi', 'SMS: delivery from a courier you do not recall'),
    observed: bi(
      'Hai un ordine in arrivo, ma da un negozio che spedisce con più corrieri. Arriva un SMS con un codice di tracciamento e un link al sito del corriere: il dominio sembra quello corretto, ma non lo avevi mai visto.',
      'You have an order on the way, but from a shop that ships with several couriers. An SMS arrives with a tracking code and a link to the courier’s site: the domain looks right, but you had never seen it.'
    ),
    answer: 'verify-elsewhere',
    why: bi(
      'L’ordine esiste e il link porta a un dominio plausibile: i dati non bastano per dire se il messaggio sia vero, perché in un SMS non ci sono controlli da leggere.',
      'The order exists and the link goes to a plausible domain: the data are not enough to say whether the message is genuine, because an SMS has no checks to read.'
    ),
    limit: bi(
      'Il codice potrebbe essere vero o inventato: nessun elemento dell’SMS lo conferma da solo.',
      'The code could be genuine or invented: nothing in the SMS confirms it on its own.'
    ),
    reassess: bi(
      'Se il tuo ordine nel negozio mostrasse lo stesso codice di tracciamento e lo stesso corriere, il messaggio sarebbe attendibile.',
      'If your order in the shop showed the same tracking code and the same courier, the message would be reliable.'
    ),
    action: bi(
      'Non usare il link: apri l’ordine nell’app o nel sito del negozio e confronta corriere e codice di tracciamento.',
      'Do not use the link: open the order in the shop’s app or site and compare courier and tracking code.'
    ),
    guideSlug: 'delivery-bank-and-authority-messages',
    chat: {
      channel: 'sms',
      sender: {
        name: bi('Spedizioni', 'Shipping'),
        number: 'SPEDIZIONI (nome scelto da chi invia)',
        saved: false,
        facts: [
          bi('Mittente alfanumerico, nome non verificabile.', 'Alphanumeric sender, name not verifiable.'),
          bi('Nessun messaggio precedente da questo mittente.', 'No previous message from this sender.')
        ]
      },
      day: bi('Oggi', 'Today'),
      messages: [
        {
          from: 'them',
          text: bi(
            'La tua spedizione n. TRK-55120 è in consegna oggi. Segui il pacco:',
            'Your shipment no. TRK-55120 is out for delivery today. Track your parcel:'
          ),
          time: '09:58',
          link: { href: 'https://tracciamento-corriere.example/TRK-55120' }
        }
      ],
      replyNote: bi(
        'Non serve rispondere: per il tracciamento usa l’app o il sito del negozio.',
        'No reply is needed: for tracking use the shop’s app or site.'
      ),
      context: bi(
        'Hai davvero un ordine in arrivo, ma non conosci questo corriere.',
        'You do have an order on the way, but you do not know this courier.'
      )
    }
  },
  {
    level: 1,
    title: bi('WhatsApp: «Ciao mamma, ho cambiato numero»', 'WhatsApp: “Hi mum, I changed my number”'),
    observed: bi(
      'Un numero sconosciuto ti scrive: «Ciao mamma, ho rotto il telefono, questo è il mio nuovo numero». Dopo due messaggi chiede un bonifico urgente per una fattura e di non dirlo al padre.',
      'An unknown number writes: “Hi mum, I broke my phone, this is my new number”. After two messages they ask for an urgent transfer for an invoice and not to tell the father.'
    ),
    answer: 'phishing',
    why: bi(
      'Numero nuovo, urgenza, denaro e segreto sono i quattro segnali del falso figlio: un canale insolito che chiede un’azione immediata e di non verificare.',
      'New number, urgency, money and secrecy are the four signals of the fake child: an unusual channel asking for immediate action and no verification.'
    ),
    limit: bi(
      'Il messaggio non dice se il figlio abbia davvero cambiato numero: dice solo che non puoi saperlo da questa chat.',
      'The message does not say whether the child really changed number: it only says you cannot know from this chat.'
    ),
    reassess: bi(
      'Se il figlio rispondesse al telefono sul vecchio numero e confermasse tutto, potresti ragionare sulla richiesta, ma resta strano chiedere segretezza.',
      'If the child answered on the old number and confirmed everything, you could consider the request, but asking for secrecy would still be odd.'
    ),
    action: bi(
      'Non fare il bonifico. Chiama il numero che hai già salvato, o fai una domanda che sa solo lui, e segnala e blocca il contatto.',
      'Do not make the transfer. Call the number you already have saved, or ask a question only they know, and report and block the contact.'
    ),
    guideSlug: 'whatsapp-and-messaging-app-scams',
    chat: {
      channel: 'whatsapp',
      sender: {
        name: bi('+39 347 000 0188', '+39 347 000 0188'),
        number: '+39 347 000 0188',
        saved: false,
        facts: [
          bi('Non è nei tuoi contatti.', 'Not in your contacts.'),
          bi('Nessuna foto del profilo.', 'No profile photo.'),
          bi('Nessun gruppo in comune.', 'No groups in common.')
        ]
      },
      day: bi('Oggi', 'Today'),
      messages: [
        {
          from: 'them',
          text: bi(
            'Ciao mamma, ho rotto il telefono. Questo è il mio nuovo numero, puoi salvarlo?',
            'Hi mum, I broke my phone. This is my new number, can you save it?'
          ),
          time: '10:02'
        },
        { from: 'me', text: bi('Ciao! Chi sei?', 'Hi! Who are you?'), time: '10:04' },
        {
          from: 'them',
          text: bi(
            'Sono io, tuo figlio 😅 Mi serve un favore urgente: devo pagare una fattura e la banca non funziona dal nuovo telefono.',
            'It is me, your son 😅 I need an urgent favour: I must pay an invoice and the bank does not work from the new phone.'
          ),
          time: '10:05'
        },
        {
          from: 'them',
          text: bi(
            'Mi fai un bonifico? Non dire niente a papà, è una sorpresa.',
            'Can you make a transfer? Do not tell dad, it is a surprise.'
          ),
          time: '10:06'
        }
      ],
      replyNote: bi(
        'Rispondere con dati o conferme ti lega alla conversazione: il truffatore ha bisogno che tu continui a scrivere.',
        'Replying with details or confirmations ties you to the conversation: the scammer needs you to keep writing.'
      ),
      context: bi(
        'Tuo figlio non ti ha avvisato; il vecchio numero non è stato disattivato.',
        'Your son did not warn you; the old number was not switched off.'
      )
    }
  },
  {
    level: 2,
    title: bi('WhatsApp: «Mi giri il codice che ti è arrivato?»', 'WhatsApp: “Can you forward the code you received?”'),
    observed: bi(
      'Un contatto salvato ti scrive: «Ti è arrivato un codice per sbaglio? Me lo giri?». Pochi minuti prima hai ricevuto davvero un SMS con un codice di verifica che non hai richiesto.',
      'A saved contact writes: “Did you get a code by mistake? Can you forward it?”. A few minutes earlier you really received an SMS with a verification code you did not request.'
    ),
    answer: 'phishing',
    why: bi(
      'Il truffatore ha chiesto a WhatsApp di collegare il tuo numero al suo telefono: quel codice serve a lui. Il contatto è con ogni probabilità un account già rubato.',
      'The scammer asked WhatsApp to link your number to their phone: that code is for them. The contact is very probably an already stolen account.'
    ),
    limit: bi(
      'Il nome è quello del tuo amico, ma la chat non prova che a scrivere sia lui: il suo account potrebbe essere stato preso.',
      'The name is your friend’s, but the chat does not prove it is them writing: their account may have been taken over.'
    ),
    reassess: bi(
      'Se il tuo amico, chiamato al telefono, dicesse di non aver scritto nulla, avresti la conferma che l’account è compromesso.',
      'If your friend, called by phone, said they wrote nothing, you would have confirmation the account is compromised.'
    ),
    action: bi(
      'Non girare il codice a nessuno. Attiva la verifica in due passaggi, avvisa l’amico con una telefonata e segnala e blocca la chat.',
      'Do not forward the code to anyone. Turn on two-step verification, warn your friend with a phone call and report and block the chat.'
    ),
    guideSlug: 'whatsapp-and-messaging-app-scams',
    chat: {
      channel: 'whatsapp',
      sender: {
        name: bi('Marco (collega)', 'Marco (colleague)'),
        number: '+39 340 000 0276',
        saved: true,
        facts: [
          bi('È nei tuoi contatti come «Marco (collega)».', 'Saved in your contacts as “Marco (colleague)”.'),
          bi('Foto profilo uguale al solito.', 'Profile photo unchanged.'),
          bi(
            'Il suo stile di scrittura è più freddo del solito: tu non lo vedi da qui, ma lo sai.',
            'The writing style is colder than usual: you cannot see it here, but you know it.'
          )
        ]
      },
      day: bi('Oggi', 'Today'),
      messages: [
        { from: 'them', text: bi('Ciao! Scusa il disturbo 🙏', 'Hi! Sorry to bother you 🙏'), time: '16:21' },
        {
          from: 'them',
          text: bi(
            'Ti è arrivato un codice di 6 cifre per sbaglio? Me lo giri? È del mio telefono.',
            'Did you get a 6-digit code by mistake? Can you forward it? It is for my phone.'
          ),
          time: '16:21'
        }
      ],
      replyNote: bi(
        'Rispondere con il codice significherebbe cedere il controllo del tuo account: nessun amico vero ne ha bisogno.',
        'Replying with the code would hand over control of your account: no real friend needs it.'
      ),
      context: bi(
        'Hai appena ricevuto un SMS con un codice che non hai richiesto.',
        'You just received an SMS with a code you did not request.'
      )
    }
  },
  {
    level: 2,
    title: bi('WhatsApp: lavoro da casa a 150 € al giorno', 'WhatsApp: work from home at €150 a day'),
    observed: bi(
      'Un numero con prefisso estero ti scrive su WhatsApp senza che tu abbia candidato: offre 150 € al giorno per 30 minuti di compiti e ti manda a un link.',
      'A number with a foreign prefix writes to you on WhatsApp though you applied nowhere: it offers €150 a day for 30 minutes of tasks and sends you to a link.'
    ),
    answer: 'phishing',
    why: bi(
      'Offerta non richiesta, guadagno alto e spostamento su un canale privato sono i segnali delle truffe del compito, che poi chiedono denaro anticipato.',
      'An unsolicited offer, high earnings and a move to a private channel are the signals of task scams, which later ask for money up front.'
    ),
    limit: bi(
      'Non si può dire che l’azienda non esista: si può dire che nessun datore di lavoro serio contatta così.',
      'One cannot say the company does not exist: one can say no serious employer makes contact this way.'
    ),
    reassess: bi(
      'Se l’azienda comparisse con la stessa offerta sul suo sito ufficiale, potresti candidarti da lì, mai dal link ricevuto.',
      'If the company appeared with the same offer on its official site, you could apply from there, never from the received link.'
    ),
    action: bi(
      'Non rispondere e non aprire il link. Segnala e blocca il numero; per cercare lavoro usa portali e siti ufficiali.',
      'Do not reply or open the link. Report and block the number; to look for work use official portals and sites.'
    ),
    guideSlug: 'job-investment-and-romance-scams',
    chat: {
      channel: 'whatsapp',
      sender: {
        name: bi('+44 7700 900123', '+44 7700 900123'),
        number: '+44 7700 900123',
        saved: false,
        facts: [
          bi('Prefisso estero (+44), non è nei tuoi contatti.', 'Foreign prefix (+44), not in your contacts.'),
          bi('Nessuna foto profilo e account creato di recente.', 'No profile photo and recently created account.')
        ]
      },
      day: bi('Oggi', 'Today'),
      messages: [
        {
          from: 'them',
          text: bi(
            'Ciao! Siamo Talent Plus. Offriamo lavoro da casa: 150 €/giorno, solo 30 minuti, nessuna esperienza.',
            'Hi! We are Talent Plus. We offer work from home: €150/day, only 30 minutes, no experience.'
          ),
          time: '12:40'
        },
        {
          from: 'them',
          text: bi('Registrati qui e inizia oggi:', 'Sign up here and start today:'),
          time: '12:40',
          link: { href: 'https://talent-plus-lavoro.example/inizia' }
        }
      ],
      replyNote: bi(
        'Rispondere sposta la conversazione su un canale controllato da chi scrive: il passo successivo sarà una richiesta di denaro.',
        'Replying moves the conversation onto a channel controlled by the writer: the next step will be a money request.'
      ),
      context: bi(
        'Non hai inviato candidature; la cifra offerta è sproporzionata al lavoro.',
        'You sent no applications; the figure offered is out of proportion to the work.'
      )
    }
  },
  {
    level: 2,
    title: bi('WhatsApp: le foto che avevi chiesto', 'WhatsApp: the photos you asked for'),
    observed: bi(
      'Ieri hai chiesto a un’amica di mandarti le foto di sabato. Oggi la stessa amica, già salvata nei contatti e con cui chatti spesso, ti scrive: «Ecco l’album!» con un link al servizio di condivisione che usate sempre.',
      'Yesterday you asked a friend to send you Saturday’s photos. Today the same friend, already in your contacts and someone you chat with often, writes: “Here is the album!” with a link to the sharing service you always use.'
    ),
    answer: 'legitimate',
    why: bi(
      'Il messaggio risponde a una tua richiesta, arriva dal contatto giusto, nello stesso tono e dentro la conversazione che conosci: il contesto lo rende coerente.',
      'The message answers your own request, arrives from the right contact, in the same tone and inside the conversation you know: the context makes it consistent.'
    ),
    limit: bi(
      'Un account può sempre essere rubato: il contesto rende il messaggio credibile, non infallibile.',
      'An account can always be stolen: the context makes the message credible, not infallible.'
    ),
    reassess: bi(
      'Se l’amica scrivesse un messaggio inatteso o strano accanto al link, ti fermeresti e la chiameresti.',
      'If your friend wrote something unexpected or odd beside the link, you would stop and call her.'
    ),
    action: bi(
      'Puoi aprire l’album dal servizio che usate sempre. Se qualcosa ti sembra diverso dal solito, controlla con una telefonata.',
      'You can open the album from the service you always use. If anything seems different from usual, check with a phone call.'
    ),
    guideSlug: 'message-scam-field-guide',
    chat: {
      channel: 'whatsapp',
      sender: {
        name: bi('Giulia', 'Giulia'),
        number: '+39 338 000 0451',
        saved: true,
        facts: [
          bi('È nei tuoi contatti come «Giulia».', 'Saved in your contacts as “Giulia”.'),
          bi(
            'Conversazione attiva da anni, con molti messaggi precedenti.',
            'Active conversation for years, with many previous messages.'
          )
        ]
      },
      day: bi('Oggi', 'Today'),
      messages: [
        {
          from: 'me',
          text: bi('Mi mandi le foto di sabato quando puoi? 🙂', 'Can you send me Saturday’s photos when you can? 🙂'),
          time: 'Ieri · 21:10'
        },
        { from: 'them', text: bi('Certo, domani!', 'Sure, tomorrow!'), time: 'Ieri · 21:12' },
        {
          from: 'them',
          text: bi(
            'Ecco l’album! Le più belle sono quelle al tramonto 😍',
            'Here is the album! The best ones are at sunset 😍'
          ),
          time: '09:20',
          link: { href: 'https://album-foto.example/giulia/sabato' }
        }
      ],
      replyNote: bi(
        'Rispondere è normale: stai continuando una conversazione che hai avviato tu.',
        'Replying is normal: you are continuing a conversation you started yourself.'
      ),
      context: bi(
        'Avevi chiesto tu le foto; il servizio di condivisione è quello abituale.',
        'You asked for the photos yourself; the sharing service is the usual one.'
      )
    }
  },
  {
    level: 3,
    title: bi('WhatsApp: gruppo di «investitori»', 'WhatsApp: a group of “investors”'),
    observed: bi(
      'Sei stato aggiunto da uno sconosciuto a un gruppo di 247 «investitori». Un membro mostra screenshot di guadagni e un «analista» propone una piattaforma, con un link e un invito a non aspettare.',
      'You were added by a stranger to a group of 247 “investors”. A member shows profit screenshots and an “analyst” proposes a platform, with a link and an invitation not to wait.'
    ),
    answer: 'phishing',
    why: bi(
      'Aggiunta senza consenso, guadagni mostrati da altri membri e fretta di versare sono la costruzione di una truffa di investimento: i «membri» sono in gran parte account dello stesso gruppo.',
      'Being added without consent, profits shown by other members and urgency to deposit are the build-up of an investment scam: the “members” are largely accounts of the same group.'
    ),
    limit: bi(
      'Non si può dire che ogni messaggio sia falso: si può dire che nulla di ciò che vedi è verificabile e che i guadagni sono mostrati da chi ha interesse.',
      'One cannot say every message is false: one can say nothing you see is verifiable and that the profits are shown by those with an interest.'
    ),
    reassess: bi(
      'Se l’intermediario comparisse negli elenchi ufficiali di CONSOB e Banca d’Italia, potresti valutare l’offerta da quei canali, non dal gruppo.',
      'If the intermediary appeared in the official CONSOB and Bank of Italy registers, you could assess the offer from those channels, not from the group.'
    ),
    action: bi(
      'Esci dal gruppo, non aprire il link, non versare nulla. Segnala il gruppo e verifica l’intermediario negli elenchi ufficiali.',
      'Leave the group, do not open the link, deposit nothing. Report the group and check the intermediary in the official registers.'
    ),
    guideSlug: 'job-investment-and-romance-scams',
    chat: {
      channel: 'whatsapp',
      sender: {
        name: bi('Trading Italia VIP', 'Trading Italia VIP'),
        number: '+39 320 000 0933 (amministratore)',
        saved: false,
        facts: [
          bi('Gruppo con 247 membri; tu non lo avevi richiesto.', 'Group with 247 members; you did not ask to join.'),
          bi('Amministratore sconosciuto; nessun contatto in comune.', 'Unknown admin; no contacts in common.')
        ]
      },
      group: { name: bi('Trading Italia VIP', 'Trading Italia VIP'), members: 247 },
      day: bi('Oggi', 'Today'),
      messages: [
        {
          from: 'them',
          text: bi(
            'Sofia: Questo mese +38% in 9 giorni 🚀 grazie all’analista!',
            'Sofia: This month +38% in 9 days 🚀 thanks to the analyst!'
          ),
          time: '18:02'
        },
        {
          from: 'them',
          text: bi(
            'Analista Luca: Oggi apro 20 posti sulla piattaforma. Con 250 € parti subito, rendimento garantito.',
            'Analyst Luca: Today I open 20 spots on the platform. With €250 you start now, guaranteed return.'
          ),
          time: '18:05'
        },
        {
          from: 'them',
          text: bi('Registrati prima che chiudano i posti:', 'Sign up before the spots close:'),
          time: '18:05',
          link: { href: 'https://trading-vip-piattaforma.example/entra' }
        }
      ],
      replyNote: bi(
        'Scrivere nel gruppo o all’«analista» in privato è esattamente ciò che la costruzione richiede: da lì parte la pressione personale.',
        'Writing in the group or privately to the “analyst” is exactly what the build-up needs: personal pressure starts from there.'
      ),
      context: bi(
        'Non conosci nessuno; nessuno ti ha chiesto se volevi entrare; il rendimento è «garantito».',
        'You know nobody; nobody asked whether you wanted to join; the return is “guaranteed”.'
      )
    }
  },
  {
    level: 3,
    title: bi('WhatsApp: vocale del capo, «paga adesso»', 'WhatsApp: boss’s voice note, “pay now”'),
    observed: bi(
      'Il tuo responsabile, salvato in rubrica, ti manda un vocale di 23 secondi e un breve testo: devi pagare subito una fattura a un fornitore nuovo e non ha tempo di spiegare perché. Non scrive mai così.',
      'Your manager, saved in your contacts, sends a 23-second voice note and a short text: you must pay an invoice to a new supplier immediately and he has no time to explain why. He never writes like this.'
    ),
    answer: 'verify-elsewhere',
    why: bi(
      'Il contatto è quello giusto e la voce somiglia, ma voce clonata e account rubato sono possibili: urgenza, denaro e un fornitore nuovo richiedono conferma su un secondo canale.',
      'The contact is the right one and the voice sounds similar, but a cloned voice and a stolen account are possible: urgency, money and a new supplier require confirmation through a second channel.'
    ),
    limit: bi(
      'Il vocale non può essere analizzato qui: né il timbro né il contatto bastano per dire che sia davvero lui.',
      'The voice note cannot be analysed here: neither the timbre nor the contact is enough to say it is really him.'
    ),
    reassess: bi(
      'Se il responsabile confermasse a voce, al numero che già conosci, e il pagamento rispettasse la procedura aziendale, potresti procedere.',
      'If the manager confirmed by voice, on the number you already know, and the payment followed company procedure, you could proceed.'
    ),
    action: bi(
      'Non pagare. Richiama il responsabile al numero noto o usa la procedura aziendale di approvazione; avvisa l’IT del tentativo.',
      'Do not pay. Call the manager back on the known number or use the company approval procedure; tell IT about the attempt.'
    ),
    guideSlug: 'protecting-family-and-colleagues',
    chat: {
      channel: 'whatsapp',
      sender: {
        name: bi('Dott. Ferri (responsabile)', 'Mr. Ferri (manager)'),
        number: '+39 335 000 0720',
        saved: true,
        facts: [
          bi(
            'È nei tuoi contatti come «Dott. Ferri (responsabile)».',
            'Saved in your contacts as “Mr. Ferri (manager)”.'
          ),
          bi('Di solito ti scrive via email, mai con vocali.', 'He usually writes by email, never with voice notes.')
        ]
      },
      day: bi('Oggi', 'Today'),
      messages: [
        {
          from: 'them',
          text: bi('Vocale', 'Voice note'),
          time: '19:41',
          voice: {
            length: '0:23',
            transcript: bi(
              '«Sono in riunione, non posso parlare. Devi fare subito un bonifico a questo fornitore, è urgente, poi ti spiego. Ti mando l’IBAN qui sotto.»',
              '“I am in a meeting, I cannot talk. You must make a transfer to this supplier right away, it is urgent, I will explain later. I am sending the IBAN below.”'
            )
          }
        },
        {
          from: 'them',
          text: bi(
            'IBAN: IT00 X000 0000 0000 0000 0000 000 · 4.800 €. Non mi chiamare, ti scrivo dopo.',
            'IBAN: IT00 X000 0000 0000 0000 0000 000 · €4,800. Do not call me, I will write later.'
          ),
          time: '19:42'
        }
      ],
      replyNote: bi(
        'Rispondere «ok, pago» chiude la porta alla verifica: l’unica risposta utile è una telefonata al numero noto.',
        'Replying “ok, I will pay” closes the door to verification: the only useful reply is a call to the known number.'
      ),
      context: bi(
        'Non è la procedura abituale, il fornitore è nuovo e ti chiede di non chiamare.',
        'This is not the usual procedure, the supplier is new and you are told not to call.'
      )
    }
  },
  {
    level: 3,
    title: bi('WhatsApp: «supporto» e QR per ricevere un premio', 'WhatsApp: “support” and a QR to claim a prize'),
    observed: bi(
      'Un numero che si presenta come «Supporto WhatsApp» ti scrive: hai vinto un premio e, per riceverlo, devi scansionare un QR con la funzione «Dispositivi collegati». Insiste che serve «per verificare l’account».',
      'A number presenting itself as “WhatsApp Support” writes: you won a prize and, to receive it, you must scan a QR with the “Linked devices” function. It insists this is “to verify the account”.'
    ),
    answer: 'phishing',
    why: bi(
      'Scansionare quel QR collega il TUO account al dispositivo di chi scrive, che leggerà le tue chat. Nessun supporto vero contatta per primo né chiede di collegare dispositivi.',
      'Scanning that QR links YOUR account to the writer’s device, who will read your chats. No genuine support contacts you first or asks you to link devices.'
    ),
    limit: bi(
      'Non si può sapere se esista un premio: sappiamo che il metodo per riceverlo è quello usato per rubare l’account.',
      'One cannot know whether a prize exists: we know the method to receive it is the one used to steal the account.'
    ),
    reassess: bi(
      'Se aprissi tu le impostazioni dell’app e vedessi un avviso ufficiale, lo gestiresti da lì, mai tramite una chat con uno sconosciuto.',
      'If you opened the app settings yourself and saw an official notice, you would handle it from there, never through a chat with a stranger.'
    ),
    action: bi(
      'Non scansionare il QR. Segnala e blocca il numero; controlla in Impostazioni → Dispositivi collegati che non ci siano dispositivi sconosciuti.',
      'Do not scan the QR. Report and block the number; check in Settings → Linked devices that there are no unknown devices.'
    ),
    guideSlug: 'whatsapp-and-messaging-app-scams',
    chat: {
      channel: 'whatsapp',
      sender: {
        name: bi('Supporto WhatsApp', 'WhatsApp Support'),
        number: '+234 800 000 0000',
        saved: false,
        facts: [
          bi('Prefisso estero (+234), non è un account ufficiale.', 'Foreign prefix (+234), not an official account.'),
          bi('Nessun nome verificato, nessuna spunta.', 'No verified name, no tick.')
        ]
      },
      day: bi('Oggi', 'Today'),
      messages: [
        {
          from: 'them',
          text: bi(
            'Gentile utente, il suo numero è stato estratto: ha vinto un premio da 500 €.',
            'Dear user, your number was drawn: you won a €500 prize.'
          ),
          time: '13:11'
        },
        {
          from: 'them',
          text: bi(
            'Per verificare l’account scansioni il QR con «Dispositivi collegati» entro 10 minuti.',
            'To verify the account, scan the QR with “Linked devices” within 10 minutes.'
          ),
          time: '13:11'
        }
      ],
      replyNote: bi(
        'Rispondere dà a chi scrive un motivo per insistere: la pressione dei 10 minuti serve a non farti ragionare.',
        'Replying gives the writer a reason to insist: the 10-minute pressure is meant to stop you thinking.'
      ),
      context: bi(
        'Non hai partecipato a nessun concorso; il «supporto» ti ha scritto per primo.',
        'You entered no contest; the “support” wrote to you first.'
      )
    }
  },
  {
    level: 1,
    title: bi('Messenger: «Sei tu in questo video?»', 'Messenger: “Is this you in this video?”'),
    observed: bi(
      'Un amico che non ti scrive da mesi manda, senza altro testo, «Sei tu in questo video? 😱» con un link. Il suo stile abituale è molto diverso: di solito usa il tuo soprannome e non manda link.',
      'A friend who has not written for months sends, with no other text, “Is this you in this video? 😱” and a link. His usual style is very different: he normally uses your nickname and never sends links.'
    ),
    answer: 'phishing',
    why: bi(
      'È il classico account violato: i truffatori scrivono ai contatti dell’account rubato con un’esca di curiosità e paura. Il link porta a una finta pagina di accesso che raccoglie le tue credenziali.',
      'This is the classic hijacked account: scammers write to the stolen account’s contacts with a curiosity-and-fear lure. The link leads to a fake login page that collects your credentials.'
    ),
    limit: bi(
      'Il nome è proprio quello del tuo amico: sappiamo che lo stile non coincide, non che l’account sia certamente violato.',
      'The name really is your friend’s: we know the style does not match, not that the account is certainly hijacked.'
    ),
    reassess: bi(
      'Se il tuo amico confermasse per telefono di aver inviato proprio quel video, il messaggio sarebbe attendibile.',
      'If your friend confirmed by phone that he really sent that video, the message would be reliable.'
    ),
    action: bi(
      'Non aprire il link. Avvisa l’amico con un altro canale (telefono o SMS), segnala la chat e, se hai già inserito la password, cambiala subito e attiva la verifica in due passaggi.',
      'Do not open the link. Warn your friend through another channel (phone or SMS), report the chat and, if you already typed your password, change it now and turn on two-step verification.'
    ),
    guideSlug: 'whatsapp-and-messaging-app-scams',
    chat: {
      channel: 'messenger',
      sender: {
        name: bi('Davide Conti', 'Davide Conti'),
        number: 'Profilo Messenger di Davide Conti',
        saved: true,
        facts: [
          bi(
            'Contatto già tra i tuoi amici, ma lo stile del messaggio non è il suo.',
            'Already among your friends, but the message style is not his.'
          ),
          bi(
            'Nessuna conversazione recente: l’ultimo scambio risale a mesi fa.',
            'No recent conversation: the last exchange was months ago.'
          )
        ]
      },
      day: bi('Oggi', 'Today'),
      messages: [
        {
          from: 'them',
          text: bi('Sei tu in questo video? 😱', 'Is this you in this video? 😱'),
          time: '18:22',
          link: { href: 'https://video-condiviso.example/watch/Zk82' }
        },
        {
          from: 'them',
          text: bi('Guarda subito, lo stanno vedendo tutti!', 'Watch it now, everyone is seeing it!'),
          time: '18:22'
        }
      ],
      replyNote: bi(
        'Rispondere non serve: se l’account è violato, a leggere è chi lo controlla ora.',
        'Replying does not help: if the account is hijacked, whoever reads it is whoever controls it now.'
      ),
      context: bi(
        'Non ricordi nessun video che ti riguardi; Davide non usa mai link nei messaggi.',
        'You recall no video involving you; Davide never uses links in messages.'
      )
    }
  },
  {
    level: 2,
    title: bi('Messenger: acquirente che «paga» da un link', 'Messenger: buyer who “pays” via a link'),
    observed: bi(
      'Hai messo in vendita una bicicletta su un marketplace. Un acquirente ti scrive su Messenger: «La prendo, pago con il servizio sicuro, clicca qui per ricevere i soldi». Il link chiede il numero della carta «per accreditare l’importo».',
      'You listed a bicycle on a marketplace. A buyer writes on Messenger: “I’ll take it, I pay through the secure service, click here to receive the money”. The link asks for your card number “to credit the amount”.'
    ),
    answer: 'phishing',
    why: bi(
      'Per ricevere un pagamento non serve mai inserire il numero della tua carta o il codice di conferma: chi lo chiede sta cercando di addebitare, non di accreditare.',
      'To receive a payment you never need to enter your card number or confirmation code: whoever asks is trying to charge, not to credit.'
    ),
    limit: bi(
      'Non si può sapere se l’acquirente voglia davvero la bici: sappiamo che il metodo di pagamento proposto non è quello di un acquirente onesto.',
      'One cannot know whether the buyer really wants the bike: we know the payment method proposed is not an honest buyer’s.'
    ),
    reassess: bi(
      'Se il pagamento comparisse nell’app del marketplace o come bonifico sul tuo conto, lo considereresti reale; mai da un link in chat.',
      'If the payment appeared in the marketplace’s app or as a transfer to your account, you would consider it real; never from a link in a chat.'
    ),
    action: bi(
      'Non inserire dati della carta. Concludi la vendita solo con i metodi del marketplace o di persona, e segnala l’utente.',
      'Do not enter card data. Complete the sale only with the marketplace’s methods or in person, and report the user.'
    ),
    guideSlug: 'whatsapp-and-messaging-app-scams',
    chat: {
      channel: 'messenger',
      sender: {
        name: bi('Luca R.', 'Luca R.'),
        number: 'Profilo creato da pochi giorni',
        saved: false,
        facts: [
          bi(
            'Profilo creato da pochi giorni, senza amici in comune.',
            'Profile created a few days ago, no mutual friends.'
          ),
          bi('Non fa parte dei tuoi contatti.', 'Not among your contacts.')
        ]
      },
      day: bi('Oggi', 'Today'),
      messages: [
        {
          from: 'them',
          text: bi(
            'Ciao, la bici è ancora disponibile? La prendo subito, non serve trattare.',
            'Hi, is the bike still available? I’ll take it right away, no need to haggle.'
          ),
          time: '10:05'
        },
        {
          from: 'them',
          text: bi(
            'Pago con il servizio sicuro: clicca qui per ricevere i soldi.',
            'I pay with the secure service: click here to receive the money.'
          ),
          time: '10:07',
          link: { href: 'https://ricevi-pagamento.example/ordine/5521' }
        }
      ],
      replyNote: bi(
        'Rispondere con il tuo numero o l’indirizzo dà al truffatore altri elementi per insistere: chiudi la conversazione dal marketplace.',
        'Replying with your number or address gives the scammer more to work with: close the conversation from the marketplace.'
      ),
      context: bi(
        'Nessuna offerta registrata nell’app del marketplace; l’utente ti ha portato fuori dalla piattaforma.',
        'No offer recorded in the marketplace app; the user took you off the platform.'
      )
    }
  },
  {
    level: 2,
    title: bi('Messenger: un amico organizza il weekend', 'Messenger: a friend plans the weekend'),
    observed: bi(
      'Giulia, che senti spesso, ti scrive su Messenger per sapere se sabato puoi venire alla cena: ti chiede l’orario preferito e cita la serata di giovedì di cui avevate parlato. Nessun link, nessuna richiesta di soldi o codici.',
      'Giulia, whom you hear from often, writes on Messenger asking whether you can come to dinner on Saturday: she asks your preferred time and mentions Thursday’s evening you talked about. No link, no request for money or codes.'
    ),
    answer: 'legitimate',
    why: bi(
      'Il tono è il suo, fa riferimento a un fatto che solo voi due conoscete e chiede soltanto una risposta semplice, senza fretta né azioni rischiose.',
      'The tone is hers, it refers to something only the two of you know and asks only for a simple answer, with no hurry and no risky action.'
    ),
    limit: bi(
      'Un account violato potrebbe imitare un tono familiare: qui però manca ogni richiesta pericolosa, quindi non c’è nulla da controllare per rispondere.',
      'A hijacked account might imitate a familiar tone: here, though, any dangerous request is missing, so there is nothing to check before replying.'
    ),
    reassess: bi(
      'Se a un certo punto chiedesse denaro, un codice o un link «urgente», cambieresti idea e la chiameresti.',
      'If at some point she asked for money, a code or an “urgent” link, you would change your mind and call her.'
    ),
    action: bi(
      'Puoi rispondere normalmente. Conserva l’abitudine di non cliccare link inattesi, anche da contatti noti.',
      'You can reply normally. Keep the habit of not clicking unexpected links, even from known contacts.'
    ),
    guideSlug: 'whatsapp-and-messaging-app-scams',
    chat: {
      channel: 'messenger',
      sender: {
        name: bi('Giulia Marchi', 'Giulia Marchi'),
        number: 'Profilo Messenger di Giulia Marchi',
        saved: true,
        facts: [
          bi(
            'Conversazione attiva da anni con messaggi simili.',
            'Conversation active for years with similar messages.'
          ),
          bi('Foto profilo e amici in comune coerenti.', 'Profile photo and mutual friends consistent.')
        ]
      },
      day: bi('Oggi', 'Today'),
      messages: [
        {
          from: 'them',
          text: bi(
            'Ciao! Sabato sera cena da noi, riesci a venire? Dopo la serata di giovedì mi avete fatto venire voglia di rivederci 😄',
            'Hi! Saturday dinner at ours, can you make it? After Thursday’s evening you made me want to see you again 😄'
          ),
          time: '17:40'
        },
        { from: 'them', text: bi('Per te meglio alle 20 o alle 20:30?', 'Better for you at 8 or 8:30?'), time: '17:41' }
      ],
      replyNote: bi(
        'Rispondere è normale: stai parlando con un’amica che conosci.',
        'Replying is normal: you are talking with a friend you know.'
      ),
      context: bi(
        'Giovedì sera siete stati davvero insieme e ne avete parlato anche di persona.',
        'You really were together on Thursday evening and talked about it in person too.'
      )
    }
  },
  {
    level: 3,
    title: bi(
      'Messenger: un vecchio compagno di scuola chiede il tuo numero',
      'Messenger: an old schoolmate asks for your number'
    ),
    observed: bi(
      'Una persona con il nome di un ex compagno di scuola ti scrive: «Ciao! Da quanto tempo, ti ricordi di me? Ho delle foto di classe, mi dai il tuo numero così te le mando?». Il profilo ha foto del liceo e due amici in comune, ma nessun post recente.',
      'A person with the name of a former schoolmate writes: “Hi! Long time, do you remember me? I have class photos, can you give me your number so I can send them?”. The profile has high-school photos and two mutual friends, but no recent posts.'
    ),
    answer: 'verify-elsewhere',
    why: bi(
      'Il messaggio non contiene link né soldi: non basta per dire se è un vecchio amico o un profilo creato per raccogliere numeri e preparare un inganno. Il profilo senza attività recente lascia il dubbio.',
      'The message has no link or money: it is not enough to say whether this is an old friend or a profile made to collect numbers and prepare a deception. The profile with no recent activity leaves doubt.'
    ),
    limit: bi(
      'Due amici in comune e foto del liceo sono compatibili con una persona vera, ma anche con un profilo copiato.',
      'Two mutual friends and high-school photos fit a real person, but also a copied profile.'
    ),
    reassess: bi(
      'Se uno dei due amici in comune confermasse che la persona è proprio lui e che ha un nuovo profilo, potresti risponderle.',
      'If one of the two mutual friends confirmed that this is really him and that he has a new profile, you could answer.'
    ),
    action: bi(
      'Non dare il tuo numero per ora. Chiedi a uno degli amici in comune e, se confermano, scambiatevi le foto direttamente nella chat.',
      'Do not give your number for now. Ask one of the mutual friends and, if they confirm, swap the photos right in the chat.'
    ),
    guideSlug: 'whatsapp-and-messaging-app-scams',
    chat: {
      channel: 'messenger',
      sender: {
        name: bi('Matteo Villa', 'Matteo Villa'),
        number: 'Profilo Messenger di Matteo Villa',
        saved: false,
        facts: [
          bi(
            'Non è tra i tuoi contatti, ma ha due amici in comune.',
            'Not among your contacts, but has two mutual friends.'
          ),
          bi('Nessun post negli ultimi due anni.', 'No posts in the last two years.')
        ]
      },
      day: bi('Oggi', 'Today'),
      messages: [
        {
          from: 'them',
          text: bi(
            'Ciao! Da quanto tempo, ti ricordi di me? Eravamo in classe insieme al liceo 😊',
            'Hi! Long time, do you remember me? We were in the same class in high school 😊'
          ),
          time: '15:12'
        },
        {
          from: 'them',
          text: bi(
            'Ho ritrovato delle foto di classe: mi dai il tuo numero così te le mando?',
            'I found some class photos: can you give me your number so I can send them?'
          ),
          time: '15:13'
        }
      ],
      replyNote: bi(
        'Rispondere con il numero ti espone a nuovi contatti: meglio scegliere un canale già verificato.',
        'Replying with your number exposes you to new contacts: better to pick a channel already verified.'
      ),
      context: bi(
        'Ricordi il nome, ma non hai sue notizie da anni; due amici in comune potrebbero confermarlo.',
        'You remember the name, but have had no news of him for years; two mutual friends could confirm.'
      )
    }
  },
  {
    level: 1,
    title: bi('Telegram: «segnali» di trading garantiti', 'Telegram: “guaranteed” trading signals'),
    observed: bi(
      'Un utente che non conosci ti scrive in privato: «Sono l’admin del gruppo Segnali VIP. Con 250 € oggi ne ricavi 1.000 entro sera, garantito». Ti manda l’indirizzo di un portafoglio per il deposito.',
      'A user you do not know writes in private: “I’m the admin of the VIP Signals group. With €250 today you make €1,000 by evening, guaranteed”. He sends you a wallet address for the deposit.'
    ),
    answer: 'phishing',
    why: bi(
      'Un messaggio privato non richiesto che garantisce un guadagno e chiede un deposito è la formula tipica della truffa degli investimenti: i rendimenti garantiti non esistono.',
      'An unsolicited private message that guarantees a gain and asks for a deposit is the typical investment-scam formula: guaranteed returns do not exist.'
    ),
    limit: bi(
      'Non si può dimostrare che il gruppo non esista: sappiamo che nessun intermediario autorizzato opera così.',
      'One cannot prove the group does not exist: we know no authorised intermediary works like this.'
    ),
    reassess: bi(
      'Se l’intermediario comparisse nell’elenco pubblico degli operatori autorizzati e il contratto fosse sul suo sito, potresti valutare l’offerta con calma.',
      'If the intermediary appeared in the public list of authorised operators and the contract were on its site, you could evaluate the offer calmly.'
    ),
    action: bi(
      'Non inviare nulla. Segnala l’utente a Telegram, esci dal gruppo e verifica sempre l’intermediario nell’elenco pubblico dell’autorità finanziaria.',
      'Send nothing. Report the user to Telegram, leave the group and always check the intermediary in the financial authority’s public list.'
    ),
    guideSlug: 'whatsapp-and-messaging-app-scams',
    chat: {
      channel: 'telegram',
      sender: {
        name: bi('Admin Segnali VIP', 'VIP Signals Admin'),
        number: '@segnali_vip_admin',
        saved: false,
        facts: [
          bi('Nome utente appena creato, nessun contatto in comune.', 'Username just created, no contacts in common.'),
          bi(
            'Ti ha scritto per primo dopo che sei entrato in un gruppo pubblico.',
            'Wrote to you first after you joined a public group.'
          )
        ]
      },
      day: bi('Oggi', 'Today'),
      messages: [
        {
          from: 'them',
          text: bi(
            'Ciao, sono l’admin del gruppo Segnali VIP. Con 250 € oggi ne ricavi 1.000 entro sera, garantito 🚀',
            'Hi, I’m the admin of the VIP Signals group. With €250 today you make €1,000 by evening, guaranteed 🚀'
          ),
          time: '12:30'
        },
        {
          from: 'them',
          text: bi(
            'Deposita qui entro le 15: wallet 0xF00D…BEEF (indirizzo di esempio). Ti confermo io il guadagno.',
            'Deposit here by 3 pm: wallet 0xF00D…BEEF (example address). I will confirm your gain myself.'
          ),
          time: '12:31'
        }
      ],
      replyNote: bi(
        'Rispondere dà all’interlocutore il tempo di costruire fiducia: le prime «vincite» false servono a convincerti a depositare di più.',
        'Replying gives the other person time to build trust: the first fake “wins” are meant to convince you to deposit more.'
      ),
      context: bi(
        'Non hai chiesto nessun consiglio di investimento; il rendimento promesso è quattro volte il capitale.',
        'You asked for no investment advice; the promised return is four times the capital.'
      )
    }
  },
  {
    level: 2,
    title: bi('Telegram: «inoltrami il codice di accesso»', 'Telegram: “forward me the login code”'),
    observed: bi(
      'Un contatto con foto del tuo collega ti scrive: «Ho sbagliato numero e ho inserito il tuo per l’accesso, mi hai ricevuto un codice? Inoltramelo, per favore». Pochi secondi dopo ricevi davvero un messaggio di Telegram con un codice.',
      'A contact with your colleague’s photo writes: “I typed your number by mistake for my login, did you get a code? Please forward it”. A few seconds later you really do receive a Telegram message with a code.'
    ),
    answer: 'phishing',
    why: bi(
      'Il codice che hai ricevuto serve ad accedere al TUO account: chi te lo chiede sta tentando di entrare nel tuo profilo proprio in quel momento. Il codice non va mai comunicato.',
      'The code you received is for logging in to YOUR account: whoever asks is trying to get into your profile right then. A code must never be shared.'
    ),
    limit: bi(
      'Non sappiamo se l’account sia quello del collega violato o un profilo imitato: in ogni caso la richiesta è la stessa.',
      'We do not know whether the account is the hijacked colleague or an imitation: either way the request is the same.'
    ),
    reassess: bi(
      'Se il collega ti chiamasse al telefono e ti spiegasse un guasto reale, il codice resterebbe comunque da non condividere.',
      'If your colleague called you and explained a real fault, the code would still not be for sharing.'
    ),
    action: bi(
      'Non inoltrare il codice. Controlla in Impostazioni → Dispositivi che non ci siano sessioni sconosciute, attiva la verifica in due passaggi e avvisa il collega con un altro canale.',
      'Do not forward the code. Check in Settings → Devices that there are no unknown sessions, turn on two-step verification and warn your colleague through another channel.'
    ),
    guideSlug: 'whatsapp-and-messaging-app-scams',
    chat: {
      channel: 'telegram',
      sender: {
        name: bi('Andrea Neri (ufficio)', 'Andrea Neri (office)'),
        number: '@andrea_neri_2',
        saved: false,
        facts: [
          bi(
            'Nome utente diverso da quello che il collega usa di solito.',
            'Username differs from the one your colleague usually uses.'
          ),
          bi(
            'Ti scrive a poche ore dalla creazione dell’account.',
            'Writes to you within hours of the account being created.'
          )
        ]
      },
      day: bi('Oggi', 'Today'),
      messages: [
        {
          from: 'them',
          text: bi(
            'Ciao, scusa il disturbo: ho sbagliato numero e ho inserito il tuo per l’accesso. Ti è arrivato un codice?',
            'Hi, sorry to bother you: I typed your number by mistake for my login. Did you get a code?'
          ),
          time: '09:12'
        },
        {
          from: 'them',
          text: bi(
            'Inoltramelo subito per favore, ho una riunione!',
            'Forward it to me right now please, I have a meeting!'
          ),
          time: '09:13'
        }
      ],
      replyNote: bi(
        'Non rispondere: ogni risposta insistente è un tentativo di farti passare il codice prima di accorgerti.',
        'Do not reply: every insistent answer is an attempt to get the code from you before you notice.'
      ),
      context: bi(
        'Hai ricevuto un messaggio di Telegram con un codice mentre NON stavi accedendo.',
        'You received a Telegram message with a code while you were NOT logging in.'
      )
    }
  },
  {
    level: 2,
    title: bi('Telegram: codice appena richiesto', 'Telegram: code you just requested'),
    observed: bi(
      'Stai installando Telegram su un nuovo computer: inserisci il tuo numero e, subito dopo, ricevi nell’app sul telefono un messaggio dal servizio «Telegram» con un codice. Il testo avverte di non condividerlo con nessuno.',
      'You are installing Telegram on a new computer: you type your number and, right after, you receive in the phone app a message from the “Telegram” service with a code. The text warns not to share it with anyone.'
    ),
    answer: 'legitimate',
    why: bi(
      'Il codice arriva subito dopo un’azione tua, dal canale di servizio dell’app, e va digitato solo nella finestra di accesso che hai aperto tu. Non chiede di inoltrarlo a nessuno.',
      'The code arrives right after your own action, from the app’s service channel, and is typed only into the login window you opened yourself. It does not ask you to forward it to anyone.'
    ),
    limit: bi(
      'Se non fossi stato tu ad avviare l’accesso, lo stesso messaggio sarebbe un segnale di tentativo di accesso da parte di altri.',
      'If you had not started the login, the same message would signal someone else trying to log in.'
    ),
    reassess: bi(
      'Se il codice arrivasse mentre non stai accedendo, non lo useresti e controlleresti le sessioni attive.',
      'If the code arrived while you were not logging in, you would not use it and would check active sessions.'
    ),
    action: bi(
      'Digita il codice solo nel computer che stai configurando e non condividerlo. Alla fine verifica che l’elenco dei dispositivi mostri solo i tuoi.',
      'Type the code only on the computer you are setting up and do not share it. At the end check that the device list shows only yours.'
    ),
    guideSlug: 'whatsapp-and-messaging-app-scams',
    chat: {
      channel: 'telegram',
      sender: {
        name: bi('Telegram', 'Telegram'),
        number: 'Canale di servizio ufficiale (con spunta)',
        saved: true,
        facts: [
          bi(
            'Canale di servizio ufficiale, già presente nella tua app.',
            'Official service channel, already present in your app.'
          ),
          bi(
            'Il messaggio arriva solo dopo che chiedi l’accesso.',
            'The message arrives only after you request a login.'
          )
        ]
      },
      day: bi('Oggi', 'Today'),
      messages: [
        {
          from: 'them',
          text: bi(
            'Codice di accesso: 53118. Non dare questo codice a nessuno, nemmeno se dicono di essere di Telegram: potrebbero usarlo per entrare nel tuo account.',
            'Login code: 53118. Do not give this code to anyone, even if they say they are from Telegram: they could use it to log in to your account.'
          ),
          time: '16:04'
        }
      ],
      replyNote: bi(
        'Non c’è nulla a cui rispondere: il codice si digita nella finestra di accesso.',
        'There is nothing to reply to: the code is typed into the login window.'
      ),
      context: bi(
        'Stai configurando proprio ora un nuovo computer e il codice è arrivato subito dopo il tuo numero.',
        'You are setting up a new computer right now and the code arrived right after you entered your number.'
      )
    }
  },
  {
    level: 3,
    title: bi(
      'Telegram: gruppo «lavoro da casa» con compiti pagati',
      'Telegram: “work from home” group with paid tasks'
    ),
    observed: bi(
      'Sei stato aggiunto a un gruppo dove un «responsabile» offre 30 € per mettere «mi piace» a dei video. Molti membri postano screenshot di pagamenti. Dopo i primi compiti pagati 5 €, chiede un «deposito di sblocco» per accedere alle attività più remunerative.',
      'You were added to a group where a “manager” offers €30 for liking videos. Many members post screenshots of payments. After the first tasks paid €5, he asks for an “unlock deposit” to access better-paid tasks.'
    ),
    answer: 'phishing',
    why: bi(
      'I piccoli pagamenti iniziali costruiscono fiducia, poi arriva la richiesta di versare denaro: nessun lavoro vero chiede di pagare per lavorare. I membri con screenshot spesso sono complici.',
      'The small initial payments build trust, then comes the request to pay money: no real job asks you to pay to work. Members posting screenshots are often accomplices.'
    ),
    limit: bi(
      'Non sappiamo se i pagamenti da 5 € siano veri: sappiamo che il passo successivo è la richiesta di deposito.',
      'We do not know whether the €5 payments are real: we know the next step is the deposit request.'
    ),
    reassess: bi(
      'Se un datore di lavoro verificabile, con contratto e dati fiscali, ti pagasse senza mai chiedere un deposito, lo considereresti un’offerta reale.',
      'If a verifiable employer, with a contract and tax details, paid you without ever asking for a deposit, you would consider it a real offer.'
    ),
    action: bi(
      'Non versare nulla. Esci dal gruppo, segnala il responsabile a Telegram e conserva gli screenshot nel caso dovessi denunciare alla Polizia Postale.',
      'Pay nothing. Leave the group, report the manager to Telegram and keep the screenshots in case you must file a report with the Postal Police.'
    ),
    guideSlug: 'whatsapp-and-messaging-app-scams',
    chat: {
      channel: 'telegram',
      sender: {
        name: bi('Responsabile Lavoro Facile', 'Easy Work Manager'),
        number: '@lavoro_facile_hr',
        saved: false,
        facts: [
          bi('Nome utente creato da poche settimane.', 'Username created a few weeks ago.'),
          bi(
            'Nel gruppo ci sono molti membri recenti con profili simili.',
            'The group has many recent members with similar profiles.'
          )
        ]
      },
      group: { name: bi('Lavoro da casa 💶', 'Lavoro da casa 💶'), members: 812 },
      day: bi('Oggi', 'Today'),
      messages: [
        {
          from: 'them',
          text: bi(
            'Congratulazioni, hai completato 3 compiti: 15 € accreditati ✅',
            'Congratulations, you completed 3 tasks: €15 credited ✅'
          ),
          time: '14:02'
        },
        {
          from: 'them',
          text: bi(
            'Per sbloccare i compiti da 30 € versa 100 € di deposito (rimborsabile). Scrivimi in privato per i dati.',
            'To unlock the €30 tasks pay a €100 deposit (refundable). Message me privately for the details.'
          ),
          time: '14:04'
        }
      ],
      replyNote: bi(
        'Rispondere in privato sposta la conversazione fuori dal gruppo, dove nessuno vede la richiesta.',
        'Replying in private moves the conversation out of the group, where nobody sees the request.'
      ),
      context: bi(
        'Non hai fatto nessun colloquio; per «lavorare» ti viene chiesto di pagare.',
        'You had no interview; to “work” you are asked to pay.'
      )
    }
  },
  {
    level: 2,
    title: bi('Multa di parcheggio con QR da inquadrare', 'Parking fine with a QR code to scan'),
    observed: bi(
      'Un’email da «Polizia Locale» dice che hai una sanzione di 42 € non pagata e che inquadrando il QR con il telefono puoi pagare «senza maggiorazioni» entro 24 ore. Nel testo non c’è nessun numero di verbale né targa; il QR è l’unico modo indicato per pagare.',
      'An email from “Local Police” says you have an unpaid €42 fine and that scanning the QR with your phone lets you pay “with no surcharge” within 24 hours. The text has no report number or plate; the QR is the only payment method shown.'
    ),
    answer: 'phishing',
    why: bi(
      'Un QR nasconde l’indirizzo e sposta l’azione dal computer (dove l’antivirus e il filtro vedono il link) al telefono personale. Una sanzione vera riporta numero di verbale, targa e data, e si paga dai canali ufficiali.',
      'A QR hides the address and moves the action from the computer (where antivirus and filters see the link) to your personal phone. A real fine shows a report number, plate and date, and is paid through official channels.'
    ),
    limit: bi(
      'Non si può decodificare il QR da qui: non sappiamo dove porti, ma sappiamo che il messaggio non fornisce nulla per riconoscere la sanzione.',
      'The QR cannot be decoded from here: we do not know where it leads, but we know the message gives nothing to recognise the fine.'
    ),
    reassess: bi(
      'Se l’app o il sito del Comune, aperto da te, mostrasse una sanzione con lo stesso verbale, il pagamento sarebbe reale ma da fare lì.',
      'If the municipality’s app or site, opened by you, showed a fine with the same report number, the payment would be real but to be made there.'
    ),
    action: bi(
      'Non inquadrare il QR. Controlla eventuali sanzioni dal sito ufficiale digitato a mano e segnala l’email.',
      'Do not scan the QR. Check any fines on the official site typed by hand and report the email.'
    ),
    guideSlug: 'qr-codes-and-quishing',
    clues: {
      from: '"Polizia Locale" <sanzioni@polizia-locale-pagamenti.example>',
      auth: 'spf=pass · dkim=none · dmarc=fail (header.from=polizia-locale-pagamenti.example)',
      context: bi(
        'Nessun verbale nella tua posta e nessuna sosta recente; scadenza di 24 ore.',
        'No report in your mail and no recent parking; 24-hour deadline.'
      )
    }
  },
  {
    level: 1,
    title: bi('Biglietto evento con QR per l’ingresso', 'Event ticket with an entry QR code'),
    observed: bi(
      'Hai acquistato un biglietto per un convegno dal sito dell’organizzatore e ricevi subito una conferma con il QR del biglietto, da mostrare all’ingresso. L’email non chiede di inquadrarlo, né di pagare o inserire dati.',
      'You bought a conference ticket from the organiser’s site and immediately receive a confirmation with the ticket QR, to show at the entrance. The email does not ask you to scan it, pay or enter data.'
    ),
    answer: 'legitimate',
    why: bi(
      'Il QR è un biglietto che mostri tu a chi controlla: non porta a una pagina dove inserire dati. L’email arriva subito dopo il tuo acquisto, con autenticazione valida.',
      'The QR is a ticket you show to the person checking: it does not lead to a page where you enter data. The email arrives right after your purchase, with valid authentication.'
    ),
    limit: bi(
      'L’autenticazione valida non dice che l’evento sia bello o ben organizzato: dice solo che il messaggio è coerente col tuo acquisto.',
      'Valid authentication does not say the event is good or well organised: it only says the message fits your purchase.'
    ),
    reassess: bi(
      'Se l’email ti chiedesse di inquadrare il QR per «confermare» o pagare un supplemento, cambieresti giudizio.',
      'If the email asked you to scan the QR to “confirm” or pay a surcharge, you would change your judgement.'
    ),
    action: bi(
      'Conserva il biglietto e mostralo all’ingresso. Per modifiche usa solo il sito da cui hai acquistato.',
      'Keep the ticket and show it at the entrance. For changes use only the site you bought from.'
    ),
    guideSlug: 'qr-codes-and-quishing',
    clues: {
      from: '"Convegno Sicurezza 2026" <biglietti@convegno-sicurezza.example>',
      auth: 'spf=pass · dkim=pass · dmarc=pass (header.from=convegno-sicurezza.example)',
      context: bi(
        'Hai acquistato il biglietto pochi minuti fa dal sito dell’organizzatore.',
        'You bought the ticket a few minutes ago from the organiser’s site.'
      )
    }
  },
  {
    level: 2,
    title: bi('Newsletter con pixel di tracciamento', 'Newsletter with a tracking pixel'),
    observed: bi(
      'Sei iscritto alla newsletter di una libreria. Nell’HTML c’è un’immagine 1×1 pixel che segnala quando apri il messaggio e un testo di anteprima nascosto. Il mittente è lo stesso di sempre, l’autenticazione è valida e non c’è nessuna richiesta di dati.',
      'You subscribed to a bookshop’s newsletter. The HTML has a 1×1 pixel image that reports when you open the message and a hidden preview text. The sender is the usual one, authentication is valid and nothing asks for data.'
    ),
    answer: 'legitimate',
    why: bi(
      'Il pixel e il testo nascosto sono tecniche di marketing comuni: dicono all’azienda che hai aperto il messaggio, ma non rubano nulla. Il messaggio è atteso e coerente con la tua iscrizione.',
      'The pixel and hidden text are common marketing techniques: they tell the company you opened the message, but steal nothing. The message is expected and fits your subscription.'
    ),
    limit: bi(
      'Il tracciamento è comunque una raccolta di informazioni su di te (quando apri, da dove, con che dispositivo): legittimo non significa privo di impatto sulla privacy.',
      'Tracking is still collection of information about you (when you open, from where, on which device): legitimate does not mean without privacy impact.'
    ),
    reassess: bi(
      'Se lo stesso tipo di pixel comparisse in un messaggio inatteso con richiesta di dati, sarebbe un indizio in più di invio massivo non richiesto.',
      'If the same kind of pixel appeared in an unexpected message asking for data, it would be one more clue of unsolicited mass mailing.'
    ),
    action: bi(
      'Puoi leggerla. Per ridurre il tracciamento disattiva il caricamento automatico delle immagini nel client di posta.',
      'You can read it. To reduce tracking, turn off automatic image loading in your mail client.'
    ),
    guideSlug: 'html-email-tracking-and-hidden-content',
    clues: {
      from: '"Libreria Aurora" <news@libreria-aurora.example>',
      auth: 'spf=pass · dkim=pass · dmarc=pass (header.from=libreria-aurora.example)',
      link: 'https://libreria-aurora.example/novita/marzo',
      context: bi(
        'Newsletter a cui sei iscritto; il link di disiscrizione è in fondo.',
        'A newsletter you subscribed to; the unsubscribe link is at the bottom.'
      )
    }
  },
  {
    level: 2,
    title: bi('Banca: dominio che sembra giusto', 'Bank: a domain that looks right'),
    observed: bi(
      'Un’email da «BancaRiva» segnala un addebito anomalo e chiede di verificarlo. Il mittente è assistenza@bancarlva.example (con una «l» al posto della «i»); SPF, DKIM e DMARC passano. Il pulsante porta allo stesso dominio.',
      'An email from “BancaRiva” flags an unusual charge and asks you to check it. The sender is assistenza@bancarlva.example (with an “l” in place of the “i”); SPF, DKIM and DMARC pass. The button goes to the same domain.'
    ),
    answer: 'phishing',
    why: bi(
      'L’autenticazione passa perché l’attaccante ha registrato proprio quel dominio e lo configura correttamente. Una sola lettera diversa basta a rendere falso l’indirizzo.',
      'Authentication passes because the attacker registered exactly that domain and configured it correctly. A single different letter is enough to make the address fake.'
    ),
    limit: bi(
      'Non sappiamo se l’addebito esista: sappiamo solo che il messaggio non viene dal dominio vero della banca.',
      'We do not know whether the charge exists: we only know the message does not come from the bank’s real domain.'
    ),
    reassess: bi(
      'Se l’app della banca, aperta da te, mostrasse lo stesso addebito, sarebbe reale ma da gestire lì e non da questo link.',
      'If the bank app, opened by you, showed the same charge, it would be real but to be handled there and not from this link.'
    ),
    action: bi(
      'Non cliccare. Confronta il dominio lettera per lettera con quello ufficiale, apri la banca dall’app e segnala l’email.',
      'Do not click. Compare the domain letter by letter with the official one, open the bank from its app and report the email.'
    ),
    guideSlug: 'lookalike-domains-and-brand-impersonation',
    clues: {
      from: '"BancaRiva Assistenza" <assistenza@bancarlva.example>',
      auth: 'spf=pass · dkim=pass · dmarc=pass (header.from=bancarlva.example)',
      link: 'https://accesso.bancarlva.example/verifica',
      context: bi(
        'Nessun avviso nell’app della banca; il dominio ha una lettera diversa dal sito ufficiale.',
        'No alert in the bank app; the domain has one letter different from the official site.'
      )
    }
  },
  {
    level: 1,
    title: bi('«Aggiornamento del browser richiesto»', '“Browser update required”'),
    observed: bi(
      'Un’email dice che il tuo browser è obsoleto e allega un file «aggiornamento-browser.zip» da eseguire entro la giornata per non perdere l’accesso alla posta. Il mittente è un indirizzo generico «supporto».',
      'An email says your browser is outdated and attaches a file “browser-update.zip” to run today so you do not lose access to your mail. The sender is a generic “support” address.'
    ),
    answer: 'phishing',
    why: bi(
      'I browser si aggiornano da soli o dalle loro impostazioni, mai tramite un allegato inviato per email. Un archivio compresso da eseguire è il modo tipico di far installare malware.',
      'Browsers update themselves or from their own settings, never through an emailed attachment. A compressed archive to run is the typical way to get malware installed.'
    ),
    limit: bi(
      'Non apriamo l’archivio, quindi non sappiamo cosa contenga: sappiamo che il metodo di consegna non è legittimo.',
      'We do not open the archive, so we do not know what it contains: we know the delivery method is not legitimate.'
    ),
    reassess: bi(
      'Se il tuo reparto IT avesse annunciato per canali interni un aggiornamento da una pagina aziendale, lo faresti da lì.',
      'If your IT department had announced an update through internal channels from a company page, you would do it from there.'
    ),
    action: bi(
      'Non aprire l’allegato. Aggiorna il browser dalle sue impostazioni e segnala l’email all’assistenza interna.',
      'Do not open the attachment. Update the browser from its own settings and report the email to internal support.'
    ),
    guideSlug: 'fake-updates-and-malicious-downloads',
    clues: {
      from: '"Supporto Tecnico" <supporto@aggiornamenti-sistema.example>',
      replyTo: 'help@update-center.example',
      auth: 'spf=softfail · dkim=none · dmarc=fail (header.from=aggiornamenti-sistema.example)',
      attachment: 'aggiornamento-browser.zip',
      context: bi(
        'Nessun annuncio dell’IT; il browser mostra di essere aggiornato.',
        'No announcement from IT; the browser shows it is up to date.'
      )
    }
  },
  {
    level: 2,
    title: bi('«La tua password è stata violata»', '“Your password was breached”'),
    observed: bi(
      'Un’email avverte che la tua password è comparsa in una violazione di dati e ti chiede di «verificare subito» inserendo email e password attuali in una pagina. Il servizio da cui sarebbe partita la violazione non è citato.',
      'An email warns that your password appeared in a data breach and asks you to “check immediately” by entering your current email and password on a page. The service the breach supposedly came from is not named.'
    ),
    answer: 'phishing',
    why: bi(
      'Sfrutta una paura reale per farti consegnare proprio la password. Chi ti avvisa di una violazione non ti chiede mai la password per verificarla.',
      'It exploits a real fear to make you hand over the very password. Whoever warns you of a breach never asks for your password to check it.'
    ),
    limit: bi(
      'Non sappiamo se la tua password sia davvero in una violazione: il messaggio non lo prova e non è il modo di scoprirlo.',
      'We do not know whether your password is really in a breach: the message does not prove it and is not the way to find out.'
    ),
    reassess: bi(
      'Se un servizio che usi davvero ti avvisasse dalla sua area riservata aperta da te, cambieresti la password lì.',
      'If a service you really use warned you from its personal area, opened by you, you would change the password there.'
    ),
    action: bi(
      'Non inserire la password. Se vuoi controllare, usa un servizio di verifica noto digitando l’indirizzo e cambia le password importanti dai siti ufficiali, attivando la verifica in due passaggi.',
      'Do not enter the password. If you want to check, use a known checking service by typing its address and change important passwords from official sites, turning on two-step verification.'
    ),
    guideSlug: 'data-breaches-and-privacy',
    clues: {
      from: '"Sicurezza Account" <avviso@sicurezza-dati-account.example>',
      auth: 'spf=pass · dkim=none · dmarc=fail (header.from=sicurezza-dati-account.example)',
      link: 'https://verifica-violazione.example/controlla',
      context: bi(
        'Non è citato il servizio violato; ti chiede la password per «verificare».',
        'The breached service is not named; it asks for your password to “check”.'
      )
    }
  },
  {
    level: 3,
    title: bi(
      'Dopo il clic: «sei stato compromesso, scarica lo strumento»',
      'After the click: “you were compromised, download the tool”'
    ),
    observed: bi(
      'Ieri hai cliccato un link sospetto. Oggi un’email, che sembra dall’«Assistenza Sicurezza», dice che il tuo computer è compromesso e che per ripulirlo devi scaricare uno «strumento di pulizia» o chiamare un numero. L’indirizzo mittente non è dell’IT aziendale.',
      'Yesterday you clicked a suspicious link. Today an email, seemingly from “Security Support”, says your computer is compromised and that to clean it you must download a “cleaning tool” or call a number. The sender address is not your company IT’s.'
    ),
    answer: 'phishing',
    why: bi(
      'Chi ti ha ingannato ritenta quando sai di essere vulnerabile: la «soluzione» proposta è un secondo attacco. Dopo un clic sbagliato si segnala al vero team di sicurezza e non si scarica nulla da email.',
      'Whoever deceived you tries again when you know you are vulnerable: the proposed “fix” is a second attack. After a wrong click you report to the real security team and download nothing from email.'
    ),
    limit: bi(
      'Il computer potrebbe davvero essere compromesso: l’email non lo dimostra e non è lo strumento giusto per rimediare.',
      'The computer may really be compromised: the email does not prove it and is not the right tool for fixing it.'
    ),
    reassess: bi(
      'Se il team di sicurezza vero ti contattasse tramite i canali interni indicati nella procedura, seguiresti le sue istruzioni.',
      'If the real security team contacted you through the internal channels listed in the procedure, you would follow its instructions.'
    ),
    action: bi(
      'Non scaricare e non chiamare. Scollega il dispositivo dalla rete, contatta il team di sicurezza dai riferimenti interni, cambia le password da un altro dispositivo e conserva i messaggi.',
      'Do not download or call. Disconnect the device from the network, contact the security team through internal references, change passwords from another device and keep the messages.'
    ),
    guideSlug: 'i-clicked-what-now',
    clues: {
      from: '"Assistenza Sicurezza" <risposta@assistenza-sicurezza-it.example>',
      replyTo: 'numero-verde@assistenza-sicurezza-it.example',
      auth: 'spf=pass · dkim=none · dmarc=fail (header.from=assistenza-sicurezza-it.example)',
      link: 'https://strumento-pulizia.example/scarica',
      context: bi(
        'Hai cliccato ieri; il mittente non è nell’elenco ufficiale dell’IT.',
        'You clicked yesterday; the sender is not in IT’s official list.'
      )
    }
  },
  {
    level: 3,
    title: bi(
      '«Notifica di atto giudiziario» da una casella non PEC',
      '“Notice of a court document” from a non-PEC mailbox'
    ),
    observed: bi(
      'Un’email dice di essere una notifica di atto giudiziario e allega un file HTML «atto.html» da aprire entro 48 ore. Il mittente è una normale casella di posta gratuita, non un indirizzo PEC, e non ci sono ricevute di accettazione e consegna.',
      'An email claims to be notice of a court document and attaches an HTML file “document.html” to open within 48 hours. The sender is an ordinary free mailbox, not a certified (PEC) address, and there are no acceptance and delivery receipts.'
    ),
    answer: 'phishing',
    why: bi(
      'Le notifiche legali valide viaggiano su PEC con ricevute, non da caselle gratuite con allegati HTML. La minaccia di conseguenze e la scadenza servono a farti agire senza controllare.',
      'Valid legal notices travel through PEC with receipts, not from free mailboxes with HTML attachments. The threat of consequences and the deadline are meant to make you act without checking.'
    ),
    limit: bi(
      'Non si può escludere che esista un procedimento vero: l’email però non è il canale con cui verrebbe notificato.',
      'A real proceeding cannot be excluded: the email is however not the channel through which it would be notified.'
    ),
    reassess: bi(
      'Se la tua PEC o il tuo avvocato mostrassero la stessa notifica con ricevute valide, il procedimento sarebbe reale.',
      'If your PEC or your lawyer showed the same notification with valid receipts, the proceeding would be real.'
    ),
    action: bi(
      'Non aprire l’allegato. Controlla la tua PEC e, se hai dubbi, chiedi al tuo legale o all’ufficio competente usando i riferimenti ufficiali; segnala l’email.',
      'Do not open the attachment. Check your PEC and, if in doubt, ask your lawyer or the competent office using official references; report the email.'
    ),
    guideSlug: 'pec-and-legal-notices',
    clues: {
      from: '"Tribunale — Cancelleria" <notifiche.tribunale@mailgratuita.example>',
      auth: 'spf=pass · dkim=none · dmarc=none (header.from=mailgratuita.example)',
      attachment: 'atto.html',
      context: bi('Non hai procedimenti noti; nessuna ricevuta PEC.', 'You know of no proceedings; no PEC receipts.')
    }
  },
  {
    level: 1,
    title: bi('Conferma di una segnalazione di phishing', 'Confirmation of a phishing report'),
    observed: bi(
      'Hai inoltrato un’email sospetta al team di sicurezza usando la procedura interna. Dopo pochi minuti arriva una risposta automatica dal sistema di ticket: numero di segnalazione, conferma di ricezione e promemoria di non aprire l’originale. Nessun link né richiesta di dati.',
      'You forwarded a suspicious email to the security team through the internal procedure. A few minutes later an automatic reply arrives from the ticket system: report number, confirmation of receipt and a reminder not to open the original. No link and no request for data.'
    ),
    answer: 'legitimate',
    why: bi(
      'La risposta arriva subito dopo un’azione tua, dall’indirizzo interno che hai usato, con autenticazione valida, e chiede solo di non fare qualcosa di rischioso.',
      'The reply arrives right after your own action, from the internal address you used, with valid authentication, and only asks you not to do something risky.'
    ),
    limit: bi(
      'La conferma automatica dice che la segnalazione è stata ricevuta, non che l’email originale fosse davvero phishing: quello lo valuta il team.',
      'The automatic confirmation says the report was received, not that the original email really was phishing: the team assesses that.'
    ),
    reassess: bi(
      'Se la risposta chiedesse di cliccare un link o inserire la password per «completare la segnalazione», sarebbe un sospetto.',
      'If the reply asked you to click a link or enter your password to “complete the report”, it would be suspicious.'
    ),
    action: bi(
      'Conserva il numero di segnalazione e non aprire l’email originale. Attendi le istruzioni del team di sicurezza.',
      'Keep the report number and do not open the original email. Wait for the security team’s instructions.'
    ),
    guideSlug: 'incident-reporting',
    clues: {
      from: '"Security Desk" <segnalazioni@azienda.example>',
      auth: 'spf=pass · dkim=pass · dmarc=pass (header.from=azienda.example)',
      context: bi(
        'Hai appena inoltrato tu la segnalazione all’indirizzo interno ufficiale.',
        'You just forwarded the report yourself to the official internal address.'
      )
    }
  },
  {
    level: 3,
    title: bi('QR per «riattivare» la ricarica dell’auto elettrica', 'QR to “reactivate” your EV charging account'),
    observed: bi(
      'Un’email dal gestore di colonnine di ricarica dice che il tuo account sarà sospeso e che per riattivarlo devi inquadrare un QR e inserire la carta. Il mittente usa un dominio nuovo e simile al gestore; il PDF allegato contiene soltanto il QR.',
      'An email from a charging-point operator says your account will be suspended and that to reactivate it you must scan a QR and enter your card. The sender uses a new, similar-looking domain; the attached PDF contains only the QR.'
    ),
    answer: 'phishing',
    why: bi(
      'Il QR dentro un PDF aggira i filtri sui link e porta a una pagina di pagamento falsa. Un gestore vero non sospende l’account chiedendo la carta tramite QR.',
      'A QR inside a PDF bypasses link filters and leads to a fake payment page. A real operator does not suspend your account asking for your card through a QR.'
    ),
    limit: bi(
      'Non possiamo dire dove porti il QR senza decodificarlo in un ambiente isolato; sappiamo che la richiesta non è un canale ufficiale.',
      'We cannot say where the QR leads without decoding it in an isolated environment; we know the request is not an official channel.'
    ),
    reassess: bi(
      'Se l’app del gestore, aperta da te, mostrasse un problema di pagamento, lo risolveresti lì.',
      'If the operator’s app, opened by you, showed a payment problem, you would solve it there.'
    ),
    action: bi(
      'Non inquadrare il QR. Apri l’app o il sito del gestore e verifica lo stato dell’account; segnala l’email.',
      'Do not scan the QR. Open the operator’s app or site and check the account status; report the email.'
    ),
    guideSlug: 'qr-codes-and-quishing',
    clues: {
      from: '"Ricarica Elettrica" <account@ricarica-elettrica-servizi.example>',
      auth: 'spf=pass · dkim=pass · dmarc=pass (header.from=ricarica-elettrica-servizi.example)',
      attachment: 'riattiva-account.pdf',
      context: bi(
        'Nessuna notifica nell’app del gestore; il dominio è diverso da quello del tuo contratto.',
        'No notification in the operator’s app; the domain differs from the one on your contract.'
      )
    }
  },
  ...CHAT_ROWS
];

export const SCENARIOS: Scenario[] = rows.map((row, i) => ({
  id: 'BR-' + String(i + 1).padStart(2, '0'),
  level: row.level ?? (Math.min(3, 1 + Math.floor(i / 8)) as Level),
  title: row.title,
  observed: row.observed,
  whyItMatters: row.why,
  answer: row.answer,
  whatYouCannotConclude: row.limit,
  safeAction: row.action,
  reassess: row.reassess,
  ...(row.safeActionChoice ? { safeActionChoice: row.safeActionChoice } : {}),
  guideSlug: row.guideSlug,
  ...(row.clues ? { clues: row.clues } : {}),
  ...(row.chat ? { chat: row.chat } : {})
}));

/** Dedicated payment/BEC practice without changing the existing daily rotation. */
export const BEC_SCENARIOS = SCENARIOS.filter((scenario) => scenario.guideSlug === 'payments');

export function dailyScenario(date: Date, pool = SCENARIOS) {
  const day = Math.floor(date.getTime() / 86400000);
  return pool[((day % pool.length) + pool.length) % pool.length] ?? null;
}

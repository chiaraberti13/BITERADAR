import { bi, type Localized } from '../types';

/** Synthetic message content shown in the interactive mail-client mock, one entry per built-in scenario. */
export interface MailContent {
  subject: Localized;
  /** Paragraphs shown above the call to action. */
  body: Localized[];
  /** Visible label and the real destination (what the status bar shows on hover). */
  cta?: { label: Localized; href: string };
  /** Paragraphs shown after the call to action. */
  after?: Localized[];
  signature?: Localized;
  footer?: Localized;
  attachment?: { name: string; size: string };
  /** Renders a decorative, non-scannable placeholder instead of a real QR code. */
  qr?: boolean;
  /** Message headers are not available (the case only has a screenshot). */
  noSource?: boolean;
  /** Overrides the sender line used by the mock (the case's `from` is not a plain address). */
  sender?: string;
  date?: string;
}

type P = [string, string];
const l = ([it, en]: P): Localized => bi(it, en);
const m = (
  date: string,
  subject: P,
  body: P[],
  signature: P,
  extra: {
    cta?: { label: P; href: string };
    after?: P[];
    footer?: P;
    attachment?: { name: string; size: string };
    qr?: boolean;
    noSource?: boolean;
    sender?: string;
  } = {}
): MailContent => ({
  date,
  subject: l(subject),
  body: body.map(l),
  signature: l(signature),
  ...(extra.cta ? { cta: { label: l(extra.cta.label), href: extra.cta.href } } : {}),
  ...(extra.after ? { after: extra.after.map(l) } : {}),
  ...(extra.footer ? { footer: l(extra.footer) } : {}),
  ...(extra.attachment ? { attachment: extra.attachment } : {}),
  ...(extra.qr ? { qr: true } : {}),
  ...(extra.noSource ? { noSource: true } : {}),
  ...(extra.sender ? { sender: extra.sender } : {})
});

export const MAIL_CONTENT: Record<string, MailContent> = {
  'BR-01': m(
    'Wed, 4 Mar 2026 09:12:07 +0100',
    ['Il tuo prestito è stato rinnovato', 'Your loan has been renewed'],
    [
      [
        'Gentile lettore, abbiamo rinnovato il prestito «Storia della crittografia» che avevi richiesto dal tuo account. La nuova data di restituzione è il 25 marzo 2026.',
        'Dear reader, we have renewed the loan “A History of Cryptography” you requested from your account. The new due date is 25 March 2026.'
      ]
    ],
    ['Servizio prestiti · Biblioteca Civica', 'Loans desk · Civic Library'],
    {
      cta: { label: ['Vedi il prestito', 'View loan'], href: 'https://catalogo.biblioteca.example/prestiti/4821' },
      footer: [
        'Ricevi questo messaggio perché hai un account attivo. Orari e contatti sul sito della biblioteca.',
        'You receive this message because you have an active account. Opening hours and contacts are on the library website.'
      ]
    }
  ),
  'BR-02': m(
    'Wed, 4 Mar 2026 03:41:19 +0100',
    ['Azione richiesta: reimposta la password entro 24 ore', 'Action required: reset your password within 24 hours'],
    [
      [
        'Abbiamo rilevato un tentativo di accesso anomalo al tuo account. Per motivi di sicurezza la password verrà sospesa tra 24 ore.',
        'We detected an unusual sign-in attempt on your account. For security reasons your password will be suspended in 24 hours.'
      ],
      [
        'Non hai richiesto tu questa operazione? Reimposta subito la password.',
        'Did you not request this? Reset your password now.'
      ]
    ],
    ['Supporto Account', 'Account Support'],
    {
      cta: {
        label: ['portale-azienda.example/reset', 'portale-azienda.example/reset'],
        href: 'https://portale-az1enda.example/reset'
      },
      footer: ['Messaggio automatico, non rispondere.', 'Automatic message, do not reply.']
    }
  ),
  'BR-03': m(
    'Tue, 3 Mar 2026 16:20:44 +0100',
    ['Aggiornamento coordinate bancarie', 'Update of bank details'],
    [
      [
        'Buongiorno, a seguito del cambio di banca comunichiamo che dalla prossima fattura il pagamento va effettuato sul nuovo IBAN IT00 X000 0000 0000 0000 0000 000.',
        'Hello, following a change of bank we inform you that from the next invoice payment must be made to the new IBAN IT00 X000 0000 0000 0000 0000 000.'
      ],
      [
        'Vi preghiamo di aggiornare l’anagrafica entro venerdì. Grazie.',
        'Please update your records by Friday. Thank you.'
      ]
    ],
    ['Amministrazione Alfa S.r.l.', 'Alfa S.r.l. Administration']
  ),
  'BR-04': m(
    'Wed, 4 Mar 2026 08:00:12 +0100',
    ['Promemoria: il tuo appuntamento è domani alle 10:30', 'Reminder: your appointment is tomorrow at 10:30'],
    [
      [
        'Ti ricordiamo l’appuntamento che hai prenotato allo sportello il 5 marzo alle 10:30. Per annullare o spostare l’appuntamento, accedi al tuo account dal sito.',
        'This is a reminder of the appointment you booked at the desk on 5 March at 10:30. To cancel or reschedule, sign in to your account on the website.'
      ]
    ],
    ['Sportello Prenotazioni', 'Booking desk'],
    {
      footer: [
        'Messaggio automatico: non rispondere a questo indirizzo.',
        'Automatic message: do not reply to this address.'
      ]
    }
  ),
  'BR-05': m(
    'Wed, 4 Mar 2026 11:05:31 +0100',
    ['Migrazione di sicurezza: serve il tuo codice', 'Security migration: your code is needed'],
    [
      [
        'Stiamo migrando gli account al nuovo sistema di accesso. Tra pochi minuti riceverai un SMS con un codice a 6 cifre: inseriscilo nel modulo, o leggilo al tecnico che ti sta chiamando.',
        'We are migrating accounts to the new sign-in system. In a few minutes you will receive an SMS with a 6-digit code: enter it in the form, or read it to the technician who is calling you.'
      ]
    ],
    ['IT Service Desk', 'IT Service Desk'],
    { cta: { label: ['Completa la migrazione', 'Complete the migration'], href: 'https://203.0.113.45/sso-otp' } }
  ),
  'BR-06': m(
    'Tue, 3 Mar 2026 14:02:50 +0100',
    ['Saldo ordine #7741', 'Balance for order #7741'],
    [
      [
        'Buongiorno, in allegato il saldo dell’ordine #7741. Vi preghiamo di procedere al pagamento entro 5 giorni.',
        'Hello, attached is the balance for order #7741. Please pay within 5 days.'
      ]
    ],
    ['Contabilità Beta Forniture', 'Beta Supplies Accounting'],
    { attachment: { name: 'Saldo_7741.pdf', size: '184 KB' } }
  ),
  'BR-07': m(
    'Thu, 5 Mar 2026 07:30:00 +0100',
    ['Numero di marzo: sicurezza della posta e nuovi standard', 'March issue: email security and new standards'],
    [
      [
        'In questo numero: come funziona DMARC in pratica, un’intervista a un gruppo di risposta agli incidenti e la rassegna dei nuovi RFC.',
        'In this issue: how DMARC works in practice, an interview with an incident response team and a roundup of new RFCs.'
      ]
    ],
    ['La redazione', 'The editors'],
    {
      cta: { label: ['Leggi il numero', 'Read the issue'], href: 'https://rivista.example/numero-marzo' },
      footer: [
        'Ricevi questa newsletter perché ti sei iscritto. Annulla l’iscrizione dal pulsante del tuo programma di posta.',
        'You receive this newsletter because you subscribed. Unsubscribe with the button in your mail program.'
      ]
    }
  ),
  'BR-08': m(
    'Wed, 4 Mar 2026 10:18:22 +0100',
    ['Un documento è stato condiviso con te', 'A document was shared with you'],
    [
      [
        'Un collega ha condiviso con te il file «Budget_2026_rivisto». Apri il documento per visualizzarlo e modificarlo.',
        'A colleague shared the file “Budget_2026_revised” with you. Open the document to view and edit it.'
      ]
    ],
    ['Il tuo cloud aziendale', 'Your company cloud'],
    {
      cta: { label: ['drive.azienda.example', 'drive.azienda.example'], href: 'https://share-docs-cloud.example/auth' }
    }
  ),
  'BR-09': m(
    'Wed, 4 Mar 2026 08:47:03 +0100',
    ['Urgente: servono dati prima di mezzogiorno', 'Urgent: data needed before noon'],
    [
      [
        'Buongiorno, sono la nuova Direttrice Operativa. Non ho ancora accesso alla VPN: potete inviarmi con urgenza l’elenco aggiornato dei fornitori e degli stipendi? Rispondete solo a questo indirizzo.',
        'Hello, I am the new Operations Director. I do not have VPN access yet: can you urgently send me the updated list of suppliers and salaries? Reply only to this address.'
      ]
    ],
    ['Direttrice Operativa', 'Operations Director']
  ),
  'BR-10': m(
    'Wed, 4 Mar 2026 15:33:09 +0100',
    ['Pagamento immediato fattura 2026/118', 'Immediate payment of invoice 2026/118'],
    [
      [
        'Buongiorno, la fattura 2026/118 risulta scaduta. Disporre il bonifico oggi stesso e inviare la contabile in risposta a questo messaggio.',
        'Hello, invoice 2026/118 is overdue. Please make the transfer today and send the receipt in reply to this message.'
      ]
    ],
    ['Ufficio Pagamenti', 'Payments office']
  ),
  'BR-11': m(
    'Wed, 4 Mar 2026 11:48:26 +0100',
    ['Re: [TK-9182] Problema con l’accesso al portale', 'Re: [TK-9182] Problem accessing the portal'],
    [
      [
        'Ciao, grazie per la segnalazione. Abbiamo ripristinato il tuo profilo: prova ad accedere di nuovo e dicci se il problema persiste.',
        'Hi, thanks for your report. We have restored your profile: try signing in again and tell us if the problem persists.'
      ]
    ],
    ['Supporto Fornitore · ticket TK-9182', 'Vendor Support · ticket TK-9182'],
    {
      footer: [
        'Rispondi a questo messaggio per aggiungere un commento al ticket.',
        'Reply to this message to add a comment to the ticket.'
      ]
    }
  ),
  'BR-12': m(
    'Wed, 4 Mar 2026 09:55:40 +0100',
    ['Invito: Revisione di bilancio — gio 5 mar, 17:30', 'Invitation: Budget review — Thu 5 Mar, 17:30'],
    [
      [
        'Sei stato invitato alla riunione «Revisione di bilancio». Accetta l’invito dal file allegato.',
        'You have been invited to the meeting “Budget review”. Accept the invitation from the attached file.'
      ]
    ],
    ['Coordinatore esterno', 'External coordinator'],
    { attachment: { name: 'invite.ics', size: '2 KB' } }
  ),
  'BR-13': m(
    'Tue, 3 Mar 2026 18:10:11 +0100',
    ['[Dip-avvisi] Sospensione delle lezioni di venerdì', '[Dept-notices] Lectures suspended on Friday'],
    [
      [
        'Si comunica che venerdì 6 marzo le lezioni sono sospese per lavori nell’edificio B. Il calendario aggiornato è pubblicato sul portale del dipartimento.',
        'Please note that on Friday 6 March lectures are suspended due to works in building B. The updated schedule is published on the department portal.'
      ]
    ],
    ['Segreteria del Dipartimento', 'Department Office'],
    {
      footer: [
        'Lista avvisi del dipartimento. Per uscire dalla lista scrivi all’amministratore.',
        'Department notices list. To leave the list write to the administrator.'
      ]
    }
  ),
  'BR-14': m(
    'Wed, 4 Mar 2026 12:20:55 +0100',
    ['Fattura da saldare oggi', 'Invoice to be settled today'],
    [
      [
        'Serve che disponiate oggi il pagamento della fattura allegata, fuori budget ma urgente. Sono in riunione e non rispondo al telefono: procedete e confermatemi per email.',
        'Please make payment of the attached invoice today, out of budget but urgent. I am in a meeting and not answering the phone: go ahead and confirm by email.'
      ]
    ],
    ['La Direzione', 'Management']
  ),
  'BR-15': m('Wed, 4 Mar 2026 13:05:17 +0100', ['(nessun oggetto)', '(no subject)'], [], ['', ''], {
    attachment: { name: 'Progetto_Q2_Doc.zip', size: '412 KB' }
  }),
  'BR-16': m(
    'Mon, 2 Mar 2026 10:00:00 +0100',
    ['Avviso: scadenza della modulistica 2026', 'Notice: 2026 forms deadline'],
    [
      [
        'Gentile utente, con la presente Le comunichiamo che Lei deve riconsegnare la modulistica nel termine del 31 marzo, altrimenti la pratica verrà annullata dai nostri uffici. Il modulo si trova scaricabile al collegamento sotto.',
        'Dear user, with the present we communicate to You that You must re-deliver the forms in the term of 31 March, otherwise the practice will be cancelled by our offices. The form finds itself downloadable at the link below.'
      ]
    ],
    ['Ufficio Pratiche', 'Case Office'],
    {
      cta: {
        label: ['Scarica il modulo', 'Download the form'],
        href: 'https://modulistica.ente-pubblico.example/avviso-2026'
      }
    }
  ),
  'BR-17': m(
    'Wed, 4 Mar 2026 09:30:48 +0100',
    ['Aggiorna il tuo profilo HR entro oggi', 'Update your HR profile today'],
    [
      [
        'Il nuovo portale delle Risorse Umane è attivo. Accedi con le credenziali aziendali per confermare i tuoi dati.',
        'The new Human Resources portal is live. Sign in with your company credentials to confirm your details.'
      ]
    ],
    ['Risorse Umane', 'Human Resources'],
    {
      cta: {
        label: ['Accedi al portale HR', 'Sign in to the HR portal'],
        href: 'https://xn--aziend-1qa.example/hr-login'
      }
    }
  ),
  'BR-18': m(
    'Tue, 3 Mar 2026 21:15:30 +0100',
    ['Assemblea straordinaria: ordine del giorno', 'Extraordinary assembly: agenda'],
    [
      [
        'Ecco l’ordine del giorno dell’assemblea di sabato. Chi non può partecipare deleghi un altro socio entro giovedì.',
        'Here is the agenda for Saturday’s assembly. Anyone who cannot attend should appoint another member by Thursday.'
      ]
    ],
    ['Il coordinamento', 'The coordination team']
  ),
  'BR-19': m(
    'Wed, 4 Mar 2026 16:41:09 +0100',
    ['La tua ricevuta d’acquisto n. 2318', 'Your purchase receipt no. 2318'],
    [
      [
        'Grazie per il tuo acquisto! Ecco il riepilogo: 1 × Caffè in grani 1 kg — 14,90 €.',
        'Thank you for your purchase! Here is the summary: 1 × Coffee beans 1 kg — €14.90.'
      ]
    ],
    ['Bottega Locale', 'Local Shop'],
    {
      footer: [
        'Conserva questa ricevuta. Le info sull’ordine sono nella tua area clienti.',
        'Keep this receipt. Order info is in your customer area.'
      ]
    }
  ),
  'BR-20': m(
    'Wed, 4 Mar 2026 07:58:21 +0100',
    ['Nuove buste paga disponibili', 'New payslips available'],
    [
      [
        'Le buste paga di marzo sono disponibili sul portale. Accedi per scaricarle e conferma i tuoi dati bancari.',
        'The March payslips are available on the portal. Sign in to download them and confirm your bank details.'
      ]
    ],
    ['Ufficio Paghe', 'Payroll'],
    {
      cta: {
        label: ['paghe.azienda.example', 'paghe.azienda.example'],
        href: 'https://login-hr-2026.freehost.example/'
      }
    }
  ),
  'BR-21': m(
    'Wed, 4 Mar 2026 10:44:02 +0100',
    ['Documenti riservati', 'Confidential documents'],
    [
      [
        'Buongiorno, in allegato l’archivio cifrato. La password per aprirlo è Nuova2026! (diversa da quella che ci siamo detti al telefono, per sicurezza).',
        'Hello, attached is the encrypted archive. The password to open it is Nuova2026! (different from the one we agreed by phone, for security).'
      ]
    ],
    ['Studio Consulenti', 'Consulting Firm'],
    { attachment: { name: 'Documenti_Riservati.zip', size: '1,2 MB' } }
  ),
  'BR-22': m(
    'Thu, 5 Mar 2026 06:45:00 +0100',
    ['La rassegna del mattino', 'The morning roundup'],
    [
      [
        'Ecco le notizie principali di oggi: l’economia in breve, l’intervista del giorno e l’analisi sulle reti elettriche.',
        'Here are today’s main stories: the economy in brief, the interview of the day and the analysis of power grids.'
      ]
    ],
    ['La redazione', 'The newsroom'],
    {
      cta: {
        label: ['Leggi l’analisi completa', 'Read the full analysis'],
        href: 'https://click.editore.example/track/4412'
      },
      footer: [
        'Ricevi questa newsletter perché ti sei iscritto.',
        'You receive this newsletter because you subscribed.'
      ]
    }
  ),
  'BR-23': m(
    'Wed, 4 Mar 2026 12:02:14 +0100',
    ['Il tuo pacco è fermo in dogana', 'Your parcel is held at customs'],
    [
      [
        'Il tuo pacco non può essere consegnato: sono dovuti 2,90 € di spese doganali. Paga entro 24 ore o il pacco verrà restituito.',
        'Your parcel cannot be delivered: €2.90 customs fees are due. Pay within 24 hours or the parcel will be returned.'
      ]
    ],
    ['Servizio Consegne', 'Delivery Service'],
    { cta: { label: ['Paga ora 2,90 €', 'Pay now €2.90'], href: 'https://sblocco-dogana-99.example/paga' } }
  ),
  'BR-24': m(
    'Wed, 4 Mar 2026 14:30:00 +0100',
    ['Fwd: posso rispondere con i dati?', 'Fwd: can I reply with the data?'],
    [
      [
        'Ciao, mi è arrivata questa email e mi chiedono i dati dei clienti. Ti allego lo screenshot: nella parte che si vede c’è scritto «SPF: PASS». Posso procedere?',
        'Hi, I received this email and they are asking for customer data. I am attaching the screenshot: the visible part says “SPF: PASS”. Can I go ahead?'
      ]
    ],
    ['Luca', 'Luca'],
    {
      attachment: { name: 'screenshot.png', size: '96 KB' },
      noSource: true,
      sender: '"Luca (collega)" <luca@azienda.example>'
    }
  ),
  'BR-25': m(
    'Wed, 4 Mar 2026 09:02:36 +0100',
    ['Riattiva la protezione dell’account entro 2 ore', 'Reactivate your account protection within 2 hours'],
    [
      [
        'La tua autenticazione a più fattori sta per scadere. Per riattivarla inquadra il codice con il telefono entro 2 ore, altrimenti l’account verrà sospeso.',
        'Your multi-factor authentication is about to expire. To reactivate it scan the code with your phone within 2 hours, otherwise the account will be suspended.'
      ]
    ],
    ['IT Service Desk', 'IT Service Desk'],
    { qr: true }
  ),
  'BR-26': m(
    'Thu, 5 Mar 2026 07:15:00 +0100',
    ['Gli articoli di marzo', 'March articles'],
    [
      [
        'Gli articoli di questo mese: performance dei database, un caso reale di recupero dopo un incidente e un confronto fra sistemi di monitoraggio.',
        'This month’s articles: database performance, a real case of recovery after an incident and a comparison of monitoring systems.'
      ]
    ],
    ['La redazione', 'The editors'],
    {
      cta: {
        label: ['Leggi gli articoli', 'Read the articles'],
        href: 'https://rivista-tecnica.example/articoli/2026/03'
      },
      footer: [
        'Ricevi questa newsletter perché ti sei iscritto.',
        'You receive this newsletter because you subscribed.'
      ]
    }
  ),
  'BR-27': m(
    'Tue, 3 Mar 2026 17:48:33 +0100',
    ['Re: Fattura n. 2026/044 — nuove coordinate', 'Re: Invoice no. 2026/044 — new bank details'],
    [
      [
        'Buongiorno, da questo mese il bonifico va fatto sul nuovo IBAN, in allegato la comunicazione ufficiale. Vi chiediamo di aggiornare l’anagrafica prima del prossimo pagamento.',
        'Hello, from this month please pay the new IBAN, the official notice is attached. Please update your records before the next payment.'
      ],
      [
        '---- Messaggio precedente ----\nVi inviamo la fattura 2026/044 con scadenza 31 marzo.',
        '---- Previous message ----\nWe send you invoice 2026/044 due 31 March.'
      ]
    ],
    ['Ufficio Amministrazione · Verdi Forniture', 'Administration · Verdi Supplies'],
    { attachment: { name: 'variazione-coordinate.pdf', size: '98 KB' } }
  ),
  'BR-28': m(
    'Thu, 5 Mar 2026 08:20:00 +0100',
    ['Weekend di sconti: fino al 30% su tutta la collezione', 'Discount weekend: up to 30% off the whole collection'],
    [
      [
        'Hai chiesto di ricevere i nostri avvisi: ecco la promozione del fine settimana.',
        'You asked to receive our alerts: here is the weekend promotion.'
      ]
    ],
    ['Negozio Aurora', 'Aurora Shop'],
    {
      cta: {
        label: ['Scopri la promozione', 'See the promotion'],
        href: 'https://click.mailer-esterno.example/r/8c1f?u=negozio-aurora.example/promo'
      },
      footer: ['Gestisci le preferenze dal tuo account.', 'Manage your preferences from your account.']
    }
  ),
  'BR-29': m(
    'Wed, 4 Mar 2026 10:11:52 +0100',
    ['Marta R. ha condiviso «Retribuzioni 2026» con te', 'Marta R. shared “Salaries 2026” with you'],
    [
      [
        'Marta R. ti ha invitato a visualizzare il documento «Retribuzioni 2026».',
        'Marta R. invited you to view the document “Salaries 2026”.'
      ]
    ],
    ['Il team DocShare', 'The DocShare team'],
    {
      cta: { label: ['Apri il documento', 'Open the document'], href: 'https://docshare.example/d/retribuzioni-2026' },
      footer: [
        'Hai ricevuto questo messaggio perché un utente ti ha invitato.',
        'You received this message because a user invited you.'
      ]
    }
  ),
  'BR-30': m(
    'Wed, 4 Mar 2026 09:40:05 +0100',
    ['Re: Richiesta di preventivo — settimana dal 12 giugno', 'Re: Quote request — week of 12 June'],
    [
      [
        'Gentile cliente, ecco il preventivo richiesto. Per bloccare la data versi la caparra del 30% con il link qui sotto, entro 48 ore.',
        'Dear guest, here is the quote you requested. To hold the date please pay the 30% deposit using the link below, within 48 hours.'
      ]
    ],
    ['Reception · Hotel Miramare', 'Reception · Hotel Miramare'],
    {
      cta: {
        label: ['Versa la caparra', 'Pay the deposit'],
        href: 'https://pagamenti.hotell-miramare.example/caparra/20481'
      },
      after: [
        [
          '> Il giorno 2 marzo hai scritto:\n> «Buongiorno, vorrei un preventivo per due persone…»',
          '> On 2 March you wrote:\n> “Hello, I would like a quote for two people…”'
        ]
      ]
    }
  ),
  'BR-31': m(
    'Wed, 4 Mar 2026 11:22:18 +0100',
    ['Nuovo accesso al tuo account', 'New sign-in to your account'],
    [
      [
        'Abbiamo rilevato un accesso al tuo account da un telefono nuovo (Android, Roma) alle 11:21. Se sei stato tu, non devi fare nulla.',
        'We detected a sign-in to your account from a new phone (Android, Rome) at 11:21. If it was you, you do not need to do anything.'
      ],
      [
        'Se non sei stato tu, apri le impostazioni di sicurezza dall’app e cambia la password.',
        'If it was not you, open the security settings from the app and change your password.'
      ]
    ],
    ['Il team Sicurezza', 'The Security team']
  ),
  'BR-32': m(
    'Wed, 4 Mar 2026 15:50:27 +0100',
    ['Pratica antifrode n. 55102 — conferma', 'Anti-fraud case no. 55102 — confirmation'],
    [
      [
        'Gentile cliente, come concordato nella telefonata odierna abbiamo aperto la pratica 55102. Per annullare l’operazione sospetta comunichi al nostro operatore il codice ricevuto via SMS. Può richiamarci al numero da cui la stiamo chiamando: +39 02 0000 0000.',
        'Dear customer, as agreed in today’s call we have opened case 55102. To cancel the suspicious transaction tell our operator the code received by SMS. You may call us back on the number we are calling you from: +39 02 0000 0000.'
      ]
    ],
    ['Servizio Antifrode · Banca Riva', 'Anti-fraud Service · Banca Riva']
  ),
  'BR-33': m(
    'Wed, 4 Mar 2026 08:31:12 +0100',
    ['Ordine #55120 confermato', 'Order #55120 confirmed'],
    [
      [
        'Grazie per il tuo ordine! Abbiamo ricevuto «Il codice segreto» e lo prepariamo per la spedizione. Consegna prevista entro venerdì 6 marzo.',
        'Thank you for your order! We received “The Secret Code” and are preparing it for shipping. Expected delivery by Friday 6 March.'
      ]
    ],
    ['Libreria Aurora · Servizio clienti', 'Aurora Books · Customer service'],
    {
      cta: { label: ['Segui l’ordine', 'Track order'], href: 'https://libreria-aurora.example/ordini/55120' },
      footer: [
        'Hai ricevuto questo messaggio perché hai effettuato un ordine. Non rispondere: usa l’area clienti.',
        'You received this message because you placed an order. Do not reply: use the customer area.'
      ]
    }
  ),
  'BR-34': m(
    'Wed, 4 Mar 2026 07:12:55 +0100',
    ['Pacco in giacenza: azione richiesta', 'Parcel on hold: action required'],
    [
      [
        'Il tuo pacco non è stato consegnato per mancato pagamento delle spese di dogana (1,95 €).',
        'Your parcel could not be delivered because customs fees (€1.95) were not paid.'
      ],
      [
        'Paga entro 24 ore, altrimenti il pacco verrà restituito al mittente.',
        'Pay within 24 hours or the parcel will be returned to the sender.'
      ]
    ],
    ['Servizio Consegne', 'Delivery service'],
    {
      cta: {
        label: ['Verifica spedizione', 'Check delivery'],
        href: 'https://consegna-pacco-verifica.example/p/88213'
      },
      footer: ['Messaggio automatico. Non rispondere.', 'Automatic message. Do not reply.']
    }
  ),
  'BR-35': m(
    'Wed, 4 Mar 2026 06:48:09 +0100',
    ['Conto sospeso: riattivalo ora', 'Account suspended: reactivate now'],
    [
      [
        'Gentile cliente, abbiamo rilevato attività insolite e il tuo conto è stato sospeso a scopo precauzionale.',
        'Dear customer, we detected unusual activity and your account has been suspended as a precaution.'
      ],
      [
        'Per riattivarlo accedi entro 12 ore e conferma i tuoi dati.',
        'To reactivate it, log in within 12 hours and confirm your details.'
      ]
    ],
    ['Sicurezza clienti · Banca Riva', 'Customer security · Banca Riva'],
    {
      cta: {
        label: ['bancariva.example/accesso', 'bancariva.example/accesso'],
        href: 'https://bancariva-accesso.example/riattiva'
      },
      footer: ['Non rispondere a questa email.', 'Do not reply to this email.']
    }
  ),
  'BR-36': m(
    'Wed, 4 Mar 2026 09:05:40 +0100',
    ['Promemoria: visita di giovedì alle 15:30', 'Reminder: Thursday visit at 3:30 pm'],
    [
      [
        'Gentile paziente, le ricordiamo la sua visita di controllo giovedì 5 marzo alle 15:30.',
        'Dear patient, we remind you of your check-up visit on Thursday 5 March at 3:30 pm.'
      ],
      ['Per spostare l’appuntamento ci chiami in segreteria.', 'To reschedule, please call our front desk.']
    ],
    ['Segreteria · Studio Dentistico Bianchi', 'Front desk · Bianchi Dental Clinic'],
    {
      footer: ['Messaggio automatico.', 'Automatic message.']
    }
  ),
  'BR-37': m(
    'Tue, 3 Mar 2026 18:20:33 +0100',
    ['Hai diritto a un rimborso di 412,60 €', 'You are entitled to a refund of €412.60'],
    [
      [
        'Dopo il controllo della tua posizione risulta un credito a tuo favore pari a 412,60 €.',
        'After reviewing your position, a credit in your favour of €412.60 has emerged.'
      ],
      [
        'Per ricevere l’accredito compila il modulo entro 48 ore con IBAN e dati della carta.',
        'To receive the credit, fill in the form within 48 hours with IBAN and card details.'
      ]
    ],
    ['Ufficio Rimborsi', 'Refunds office'],
    {
      cta: {
        label: ['Compila il modulo', 'Fill in the form'],
        href: 'https://rimborsi-fiscali-pratica.example/modulo/412'
      },
      footer: ['Questa è una comunicazione ufficiale.', 'This is an official communication.']
    }
  ),
  'BR-38': m(
    'Wed, 4 Mar 2026 10:14:27 +0100',
    ['Offerta di lavoro da casa: inizia oggi', 'Work-from-home offer: start today'],
    [
      [
        'Ciao, siamo Talent Plus. Cerchiamo collaboratori da casa: 150 € al giorno per 30 minuti di lavoro, nessuna esperienza richiesta.',
        'Hi, we are Talent Plus. We are looking for work-from-home collaborators: €150 a day for 30 minutes of work, no experience required.'
      ],
      [
        'Scrivici ora sulla nostra chat per ricevere le istruzioni.',
        'Write to us now on our chat to get the instructions.'
      ]
    ],
    ['Selezione del personale · Talent Plus', 'Recruitment · Talent Plus'],
    {
      cta: { label: ['Scrivici in chat', 'Write to us in chat'], href: 'https://chat-talent.example/candidati' },
      footer: ['Posti limitati.', 'Limited places.']
    }
  ),
  'BR-39': m(
    'Wed, 4 Mar 2026 12:02:09 +0100',
    ['Marco ti ha taggato in una foto', 'Marco tagged you in a photo'],
    [
      [
        'Marco R. ti ha taggato in una foto: «Gita di sabato». Guarda cosa ha scritto.',
        'Marco R. tagged you in a photo: “Saturday’s trip”. See what he wrote.'
      ]
    ],
    ['Il team di Rete Sociale', 'The Rete Sociale team'],
    {
      cta: { label: ['Vedi la foto', 'See the photo'], href: 'https://rete-sociale.example/foto/tag?u=88' },
      footer: ['Puoi modificare le notifiche dalle impostazioni.', 'You can change notifications in settings.']
    }
  ),
  'BR-40': m(
    'Mon, 2 Mar 2026 14:40:51 +0100',
    ['Sanzione non pagata: scadenza 5 giorni', 'Unpaid penalty: 5-day deadline'],
    [
      [
        'Risulta una sanzione amministrativa non pagata a suo carico. Dopo 5 giorni l’importo verrà maggiorato.',
        'An unpaid administrative penalty is recorded against you. After 5 days the amount will be increased.'
      ],
      ['Provveda al pagamento dal pulsante qui sotto.', 'Please pay using the button below.']
    ],
    ['Servizio Sanzioni · Polizia Locale', 'Penalties service · Local Police'],
    {
      cta: { label: ['Paga con PagoPA', 'Pay with PagoPA'], href: 'https://pagopa-sanzione-pagamento.example/p/7731' },
      footer: ['Comunicazione automatica.', 'Automatic communication.']
    }
  ),
  'BR-41': m(
    'Wed, 4 Mar 2026 11:03:16 +0100',
    ['Il tuo codice di accesso: 482 913', 'Your sign-in code: 482 913'],
    [
      [
        'Usa questo codice per completare l’accesso: 482 913. Scade tra 10 minuti.',
        'Use this code to finish signing in: 482 913. It expires in 10 minutes.'
      ],
      [
        'Non condividerlo con nessuno. Se non hai richiesto tu l’accesso, ignora questo messaggio e cambia la password.',
        'Do not share it with anyone. If you did not request the sign-in, ignore this message and change your password.'
      ]
    ],
    ['Accesso Sicuro', 'Accesso Sicuro'],
    {
      footer: ['Messaggio automatico.', 'Automatic message.']
    }
  ),
  'BR-42': m(
    'Wed, 4 Mar 2026 13:27:44 +0100',
    ['Ricevuta di pagamento n. 8841', 'Payment receipt no. 8841'],
    [
      [
        'Buongiorno, in allegato trova la ricevuta del pagamento effettuato. Apra il file per visualizzarla.',
        'Hello, attached you will find the receipt for the payment made. Open the file to view it.'
      ]
    ],
    ['Amministrazione · Fornitore Servizi', 'Accounting · Fornitore Servizi'],
    {
      attachment: { name: 'Ricevuta_8841.html', size: '12 KB' }
    }
  ),
  'BR-43': m(
    'Tue, 3 Mar 2026 21:15:03 +0100',
    ['Ti racconto cosa ho scoperto', 'Let me tell you what I found'],
    [
      [
        'Ciao! Ti scrivo da un nuovo indirizzo. Ho trovato una piattaforma che mi rende il 5% a settimana, senza rischi.',
        'Hi! I am writing from a new address. I found a platform that pays me 5% a week, with no risk.'
      ],
      [
        'Provala con poco: se non ti convince, ritiri quando vuoi.',
        'Try it with a little: if you are not convinced, withdraw whenever you want.'
      ]
    ],
    ['Luca', 'Luca'],
    {
      cta: {
        label: ['Registrati qui', 'Sign up here'],
        href: 'https://piattaforma-trading-pro.example/registrati?ref=luca'
      },
      footer: ['Non dire niente ad altri: è un’occasione riservata.', 'Tell no one: it is a reserved opportunity.']
    }
  ),
  'BR-44': m(
    'Wed, 4 Mar 2026 15:48:02 +0100',
    ['È stato aggiunto un numero di recupero', 'A recovery number was added'],
    [
      [
        'Al tuo account è stato aggiunto il numero di recupero che termina con •• 41.',
        'A recovery number ending in •• 41 was added to your account.'
      ],
      [
        'Se sei stato tu, non devi fare nulla. In caso contrario, controlla subito la sicurezza dell’account.',
        'If it was you, you do not need to do anything. Otherwise, check the account security right away.'
      ]
    ],
    ['Il team Sicurezza', 'The Security team'],
    {
      cta: {
        label: ['Controlla l’account', 'Check your account'],
        href: 'https://account.postafacile.example/sicurezza'
      },
      footer: ['Questa notifica è automatica.', 'This notice is automatic.']
    }
  ),
  'BR-45': m(
    'Wed, 4 Mar 2026 16:21:30 +0100',
    ['Controllo identità obbligatorio entro 24 ore', 'Mandatory identity check within 24 hours'],
    [
      [
        'Per rispettare la normativa dobbiamo verificare la tua identità. Carica un selfie e una foto del documento.',
        'To comply with regulations we must verify your identity. Upload a selfie and a photo of your document.'
      ],
      [
        'Se non completi la verifica entro 24 ore l’account verrà chiuso.',
        'If you do not complete the verification within 24 hours the account will be closed.'
      ]
    ],
    ['Team Conformità', 'Compliance team'],
    {
      cta: { label: ['Avvia la verifica', 'Start verification'], href: 'https://identita-controllo.example/kyc/start' },
      footer: ['Messaggio obbligatorio.', 'Mandatory message.']
    }
  ),
  'BR-46': m(
    'Wed, 4 Mar 2026 06:02:11 +0100',
    ['La tua fattura di marzo è disponibile', 'Your March bill is available'],
    [
      [
        'La tua fattura di marzo (importo 24,90 €) è disponibile. Scadenza addebito: 20 marzo 2026.',
        'Your March bill (amount €24.90) is available. Direct debit date: 20 March 2026.'
      ]
    ],
    ['Telefonia Nova · Area clienti', 'Telefonia Nova · Customer area'],
    {
      cta: {
        label: ['Vai all’area clienti', 'Go to customer area'],
        href: 'https://clienti.telefonianova.example/fatture/2026-03'
      },
      attachment: { name: 'Fattura_2026-03.pdf', size: '86 KB' },
      footer: ['Addebito automatico sul conto indicato.', 'Automatic debit on the indicated account.']
    }
  ),
  'BR-47': m(
    'Wed, 4 Mar 2026 17:44:20 +0100',
    ['Mi puoi aiutare? È urgente', 'Can you help me? It is urgent'],
    [
      [
        'Ciao papà, sono Chiara. Mi hanno bloccato la carta e devo pagare una bolletta di 380 € entro stasera.',
        'Hi dad, it is Chiara. They blocked my card and I must pay a €380 bill by tonight.'
      ],
      [
        'Puoi fare tu il bonifico? Ti do l’IBAN. Non dire niente alla mamma, ti spiego domani.',
        'Can you make the transfer? I will give you the IBAN. Do not tell mum anything, I will explain tomorrow.'
      ]
    ],
    ['Chiara', 'Chiara']
  ),
  'BR-48': m(
    'Wed, 4 Mar 2026 19:08:45 +0100',
    ['Profilo segnalato: contesta entro 24 ore', 'Profile reported: appeal within 24 hours'],
    [
      [
        'Il tuo profilo è stato segnalato per violazione delle regole e sarà chiuso a breve.',
        'Your profile was reported for breaking the rules and will be closed shortly.'
      ],
      ['Per contestare accedi dal pulsante entro 24 ore.', 'To appeal, sign in using the button within 24 hours.']
    ],
    ['Assistenza Rete Sociale', 'Rete Sociale Support'],
    {
      cta: {
        label: ['rete-sociale.example/contesta', 'rete-sociale.example/contesta'],
        href: 'https://rete-sociale-contesta.example/appello'
      },
      footer: ['Messaggio automatico.', 'Automatic message.']
    }
  ),
  'BR-69': m(
    'Thu, 5 Mar 2026 08:04:12 +0100',
    ['Sanzione non pagata: paga entro 24 ore', 'Unpaid fine: pay within 24 hours'],
    [
      [
        'Gentile cittadino, risulta una sanzione amministrativa di 42,00 € non ancora saldata. Per evitare la maggiorazione inquadra il codice QR con il tuo telefono entro 24 ore.',
        'Dear citizen, an administrative fine of €42.00 is recorded as unpaid. To avoid the surcharge scan the QR code with your phone within 24 hours.'
      ]
    ],
    ['Comando Polizia Locale · Ufficio Sanzioni', 'Local Police Command · Fines Office'],
    { qr: true }
  ),
  'BR-70': m(
    'Thu, 5 Mar 2026 10:21:40 +0100',
    ['Il tuo biglietto per Convegno Sicurezza 2026', 'Your ticket for Security Conference 2026'],
    [
      [
        'Grazie per l’acquisto. Questo è il tuo biglietto: mostra il codice QR all’ingresso il 14 maggio. Non serve stamparlo.',
        'Thank you for your purchase. This is your ticket: show the QR code at the entrance on 14 May. No need to print it.'
      ]
    ],
    ['Segreteria organizzativa', 'Organising secretariat'],
    { qr: true }
  ),
  'BR-71': m(
    'Thu, 5 Mar 2026 07:30:00 +0100',
    ['Le novità di marzo in libreria', 'March news at the bookshop'],
    [
      [
        'Ciao! Questo mese in libreria: tre gialli ambientati al mare, un saggio sulla memoria e il nostro incontro con l’autrice, sabato alle 17.',
        'Hi! This month at the bookshop: three seaside mysteries, an essay on memory and our meeting with the author on Saturday at 5 pm.'
      ]
    ],
    ['La Libreria Aurora', 'Libreria Aurora'],
    {
      cta: { label: ['Scopri le novità', 'See what is new'], href: 'https://libreria-aurora.example/novita/marzo' },
      footer: [
        'Ricevi questa email perché ti sei iscritto alla newsletter. Disiscriviti dal nostro sito.',
        'You receive this email because you subscribed to the newsletter. Unsubscribe from our site.'
      ]
    }
  ),
  'BR-72': m(
    'Thu, 5 Mar 2026 09:15:00 +0100',
    ['Addebito anomalo sul tuo conto: verifica ora', 'Unusual charge on your account: check now'],
    [
      [
        'Abbiamo rilevato un addebito di 389,00 € non abituale. Se non lo riconosci, verificalo subito dall’area riservata per evitare il blocco della carta.',
        'We detected an unusual charge of €389.00. If you do not recognise it, check it now from your personal area to avoid the card being blocked.'
      ]
    ],
    ['BancaRiva · Assistenza clienti', 'BancaRiva · Customer care'],
    { cta: { label: ['Verifica l’addebito', 'Check the charge'], href: 'https://accesso.bancarlva.example/verifica' } }
  ),
  'BR-73': m(
    'Thu, 5 Mar 2026 08:44:00 +0100',
    ['Browser obsoleto: aggiornamento obbligatorio', 'Outdated browser: mandatory update'],
    [
      [
        'Il tuo browser non è più supportato. Esegui il file allegato entro oggi per mantenere l’accesso alla posta ed evitare la sospensione.',
        'Your browser is no longer supported. Run the attached file today to keep access to your mail and avoid suspension.'
      ]
    ],
    ['Supporto Tecnico', 'Technical Support'],
    { attachment: { name: 'aggiornamento-browser.zip', size: '2.4 MB' } }
  ),
  'BR-74': m(
    'Thu, 5 Mar 2026 11:05:00 +0100',
    ['Allerta: la tua password è in un elenco di dati violati', 'Alert: your password is in a leaked-data list'],
    [
      [
        'Abbiamo trovato la tua email in un elenco di credenziali violate. Inserisci qui email e password attuali per verificare se sei esposto.',
        'We found your email in a list of breached credentials. Enter your current email and password here to check whether you are exposed.'
      ]
    ],
    ['Team Sicurezza Account', 'Account Security Team'],
    { cta: { label: ['Verifica ora', 'Check now'], href: 'https://verifica-violazione.example/controlla' } }
  ),
  'BR-75': m(
    'Fri, 6 Mar 2026 09:00:00 +0100',
    ['Il tuo computer è compromesso: azione immediata', 'Your computer is compromised: immediate action'],
    [
      [
        'Abbiamo rilevato attività sospetta dal tuo dispositivo dopo un clic su un link. Scarica subito lo strumento di pulizia oppure chiama il numero verde per assistenza.',
        'We detected suspicious activity from your device after a click on a link. Download the cleaning tool right away or call the toll-free number for help.'
      ]
    ],
    ['Assistenza Sicurezza', 'Security Support'],
    { cta: { label: ['Scarica lo strumento', 'Download the tool'], href: 'https://strumento-pulizia.example/scarica' } }
  ),
  'BR-76': m(
    'Fri, 6 Mar 2026 08:10:00 +0100',
    ['Notifica atto giudiziario — apertura entro 48 ore', 'Notice of court document — open within 48 hours'],
    [
      [
        'Si notifica l’atto allegato. L’apertura entro 48 ore è condizione per evitare il procedimento esecutivo.',
        'The attached document is hereby served. Opening it within 48 hours is a condition to avoid enforcement proceedings.'
      ]
    ],
    ['Cancelleria', 'Court Registry'],
    { attachment: { name: 'atto.html', size: '38 KB' } }
  ),
  'BR-77': m(
    'Fri, 6 Mar 2026 09:42:00 +0100',
    ['Segnalazione ricevuta · SEC-20417', 'Report received · SEC-20417'],
    [
      [
        'Abbiamo ricevuto la tua segnalazione e l’abbiamo presa in carico. Non aprire né rispondere al messaggio originale: ti scriveremo se servono altre informazioni.',
        'We received your report and have taken charge of it. Do not open or reply to the original message: we will write to you if we need more information.'
      ]
    ],
    ['Team Sicurezza Informatica', 'IT Security Team']
  ),
  'BR-78': m(
    'Fri, 6 Mar 2026 10:30:00 +0100',
    ['Account sospeso: riattivalo con il codice QR', 'Account suspended: reactivate it with the QR code'],
    [
      [
        'Il tuo account di ricarica sarà sospeso tra 24 ore per un pagamento non riuscito. Inquadra il codice QR nel PDF allegato e reinserisci la carta per riattivarlo.',
        'Your charging account will be suspended in 24 hours because of a failed payment. Scan the QR code in the attached PDF and re-enter your card to reactivate it.'
      ]
    ],
    ['Ricarica Elettrica · Servizio clienti', 'Ricarica Elettrica · Customer service'],
    { attachment: { name: 'riattiva-account.pdf', size: '112 KB' } }
  )
};

export const DEFAULT_DATE = 'Wed, 4 Mar 2026 09:00:00 +0100';

/** Decorative inbox rows shown around the case in the webmail mock (benign, synthetic, never selectable). */
export const INBOX_FILLER: {
  from: Localized;
  subject: Localized;
  snippet: Localized;
  time: string;
  unread?: boolean;
}[] = [
  {
    from: bi('Segreteria', 'Front office'),
    subject: bi('Verbale della riunione di lunedì', 'Minutes of Monday’s meeting'),
    snippet: bi('In allegato il verbale con le decisioni prese', 'The minutes with the decisions taken are attached'),
    time: '08:41'
  },
  {
    from: bi('Marco Ferri', 'Marco Ferri'),
    subject: bi('Pranzo di giovedì?', 'Lunch on Thursday?'),
    snippet: bi('Ci vediamo alle 13 al solito posto, ok?', 'Shall we meet at 1 pm at the usual place?'),
    time: '08:12'
  },
  {
    from: bi('Ufficio Acquisti', 'Purchasing'),
    subject: bi('Ordine cancelleria confermato', 'Stationery order confirmed'),
    snippet: bi('Abbiamo registrato il tuo ordine di cancelleria', 'We have registered your stationery order'),
    time: 'ieri'
  },
  {
    from: bi('Calendario', 'Calendar'),
    subject: bi('Promemoria: allenamento alle 18:00', 'Reminder: training at 18:00'),
    snippet: bi('Domani, palestra comunale, porta l’occorrente', 'Tomorrow, municipal gym, bring your kit'),
    time: 'ieri'
  },
  {
    from: bi('Nonna Lucia', 'Grandma Lucia'),
    subject: bi('Foto della domenica', 'Sunday photos'),
    snippet: bi(
      'Ti mando le foto del pranzo, siete venuti benissimo',
      'Sending you the lunch photos, you all look great'
    ),
    time: '2 mar'
  }
];
export const FOLDERS: { name: Localized; icon: string; count?: number }[] = [
  { name: bi('Posta in arrivo', 'Inbox'), icon: '📥', count: 5 },
  { name: bi('Speciali', 'Starred'), icon: '☆' },
  { name: bi('Posticipati', 'Snoozed'), icon: '🕒' },
  { name: bi('Inviata', 'Sent'), icon: '➤' },
  { name: bi('Bozze', 'Drafts'), icon: '📝' },
  { name: bi('Spam', 'Spam'), icon: '⚠' },
  { name: bi('Cestino', 'Trash'), icon: '🗑' }
];

/**
 * Message shown for a scenario: the trainer-supplied `mail`, the built-in text, or an honest
 * placeholder derived from the clues when no message text was provided.
 */
export function resolveMail(scenario: {
  id: string;
  title: Localized;
  mail?: MailContent;
  clues?: { link?: string; attachment?: string };
}): MailContent {
  const own = scenario.mail ?? MAIL_CONTENT[scenario.id];
  if (own) return own;
  return {
    subject: scenario.title,
    body: [
      bi(
        '[Il testo di questo messaggio non è stato scritto dal formatore: usa i campi della tabella e la descrizione del caso.]',
        '[The trainer did not write this message’s text: use the table fields and the case description.]'
      )
    ],
    ...(scenario.clues?.link
      ? { cta: { label: bi('Apri il collegamento', 'Open the link'), href: scenario.clues.link } }
      : {}),
    ...(scenario.clues?.attachment ? { attachment: { name: scenario.clues.attachment, size: '' } } : {})
  };
}

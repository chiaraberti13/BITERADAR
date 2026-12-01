import { bi, type Localized } from '../types';
export type GameAnswer = 'legitimate' | 'phishing' | 'verify-elsewhere';
export type Level = 1 | 2 | 3;
export interface Scenario {
  id: string;
  level: Level;
  title: Localized;
  observed: Localized;
  whyItMatters: Localized;
  whatYouCannotConclude: Localized;
  safeAction: Localized;
  answer: GameAnswer;
}
const rows: [string, string, string, string, GameAnswer, string, string][] = [
  [
    'Prestito rinnovato',
    'Renewed loan',
    'Ricevi la ricevuta del rinnovo di un libro in biblioteca. Accedendo per conto tuo all’area utente, trovi lo stesso prestito e la stessa scadenza indicati nell’email.',
    'You receive a receipt for a renewed library book. When you sign in to your account on your own, you find the same loan and due date shown in the email.',
    'legitimate',
    'Una conferma ottenuta fuori dall’email collega il messaggio a un’operazione reale.',
    'Confirmation obtained outside email links the message to a real transaction.'
  ],
  [
    'Reset password non richiesto',
    'Unrequested password reset',
    'Arriva un avviso di reimpostazione password che non hai chiesto. Il pulsante porta a un dominio simile a quello del tuo provider ma registrato di recente. L’help desk, contattato al recapito noto, conferma che nessun reset è stato avviato per il tuo account.',
    'A password-reset notice you never requested arrives. The button points to a domain that resembles your provider’s but was registered recently. The help desk, reached at its known number, confirms no reset was started for your account.',
    'phishing',
    'Un dominio quasi identico e la smentita indipendente indicano un furto di credenziali.',
    'A near-identical domain plus independent denial point to credential theft.'
  ],
  [
    'Cambio IBAN fornitore',
    'Supplier bank-detail change',
    'Un fornitore con cui lavori comunica un nuovo IBAN per le prossime fatture. Il messaggio è firmato e ben scritto, ma non hai ancora parlato con il referente in anagrafica.',
    'A supplier you work with sends new bank details for upcoming invoices. The message is signed and well written, but you have not yet spoken to the contact on file.',
    'verify-elsewhere',
    'Autenticazione e tono curato non dimostrano che chi scrive possa autorizzare il cambio.',
    'Authentication and a polished tone do not prove the sender is authorised to change the details.'
  ],
  [
    'Promemoria di scadenza',
    'Deadline reminder',
    'Un promemoria segnala una scadenza imminente. Coincide con un appuntamento che hai preso tu e che ritrovi nella tua agenda, aperta in autonomia.',
    'A reminder flags an imminent deadline. It matches an appointment you booked yourself and can see in your own calendar.',
    'legitimate',
    'La scadenza corrisponde a un impegno che puoi verificare per conto tuo.',
    'The deadline matches a commitment you can verify on your own.'
  ],
  [
    'Codice usa-e-getta richiesto',
    'One-time code requested',
    'Una persona che dice di essere l’assistenza IT ti chiede al telefono il codice monouso appena ricevuto via SMS. L’help desk verifica e conferma che non esiste alcun intervento aperto a tuo nome.',
    'Someone claiming to be IT support asks you over the phone for the one-time code you just got by SMS. The help desk checks and confirms there is no open case in your name.',
    'phishing',
    'Un codice di verifica è personale e nessun servizio legittimo lo chiede a voce.',
    'A verification code is personal and no legitimate service asks for it by voice.'
  ],
  [
    'Fattura inattesa',
    'Unexpected invoice',
    'Un fornitore abituale allega una fattura in PDF, ma il numero d’ordine non corrisponde a nessun acquisto che riconosci.',
    'A regular supplier attaches a PDF invoice, but the purchase-order number does not match any order you recognise.',
    'verify-elsewhere',
    'Un rapporto commerciale consolidato non convalida da solo questo specifico ordine.',
    'An established business relationship does not by itself validate this specific order.'
  ],
  [
    'Mittente della newsletter',
    'Newsletter sender',
    'Una newsletter a cui sei iscritto arriva da un dominio di rimbalzo diverso dal mittente. Lo stesso numero è pubblicato, identico, nell’archivio del sito ufficiale.',
    'A newsletter you subscribed to arrives with a bounce domain different from the sender. The same issue is published, identical, in the official site’s archive.',
    'legitimate',
    'Un dominio di rimbalzo separato è tipico di un servizio di invio esterno.',
    'A separate bounce domain is typical of an external mailing service.'
  ],
  [
    'Documento condiviso',
    'Shared document',
    'Una notifica di documento condiviso ti invita ad accedere su un dominio diverso da quello del servizio. La persona indicata come mittente conferma di non aver condiviso nulla.',
    'A shared-document notice invites you to sign in on a domain different from the service’s. The person named as sender confirms they shared nothing.',
    'phishing',
    'La destinazione anomala e la smentita diretta si rafforzano a vicenda.',
    'The anomalous destination and the direct denial reinforce each other.'
  ],
  [
    'Nuova responsabile',
    'New manager',
    'Qualcuno si presenta come nuova responsabile da una casella gratuita e chiede con urgenza l’elenco completo dei fornitori. Il ruolo non risulta ancora comunicato da canali interni.',
    'Someone introduces themselves as the new manager from a free mailbox and urgently asks for the full supplier list. The role has not yet been announced through internal channels.',
    'verify-elsewhere',
    'Il nome visualizzato non prova il ruolo, e l’urgenza serve a ridurre i controlli.',
    'A display name does not prove the role, and urgency is used to cut corners.'
  ],
  [
    'Bonifico del fornitore',
    'Supplier wire request',
    'Una richiesta di bonifico arriva dal dominio del fornitore con DMARC superato. Il reparto sicurezza del fornitore, contattato a parte, conferma che quella casella è stata compromessa.',
    'A wire request comes from the supplier’s domain with DMARC passing. The supplier’s security team, contacted separately, confirms that mailbox was compromised.',
    'phishing',
    'Un account compromesso invia posta correttamente autenticata: l’autenticazione non è una garanzia di legittimità.',
    'A compromised account sends properly authenticated mail: authentication is not a guarantee of legitimacy.'
  ],
  [
    'Risposta a un ticket',
    'Ticket reply',
    'Una risposta a un tuo ticket ha il Reply-To su un dominio esterno. Aprendo il portale di assistenza dai tuoi segnalibri, ritrovi lo stesso ticket, lo stesso testo e la stessa risposta.',
    'A reply to your ticket has its Reply-To on an external domain. Opening the support portal from your own bookmark, you find the same ticket, text and reply.',
    'legitimate',
    'Il portale già noto conferma in modo indipendente evento e contenuto.',
    'The already-known portal independently confirms the event and content.'
  ],
  [
    'Invito in calendario',
    'Calendar invite',
    'Ricevi un invito in calendario da un organizzatore che non conosci. Esiste davvero una riunione su quel tema, ma a un orario diverso da quello indicato.',
    'You receive a calendar invite from an organiser you do not know. A meeting on that topic really exists, but at a different time from the one shown.',
    'verify-elsewhere',
    'Il contesto è plausibile, ma un dettaglio che non torna richiede una conferma.',
    'The context is plausible, but a detail that does not add up calls for confirmation.'
  ],
  [
    'Avviso inoltrato in lista',
    'Forwarded list notice',
    'Un avviso inoltrato da una mailing list risulta con DKIM non più valido, perché la lista ha modificato il corpo. Nel registro ufficiale trovi lo stesso avviso firmato dal coordinatore.',
    'A notice forwarded by a mailing list shows DKIM no longer valid, because the list changed the body. In the official register you find the same notice signed by the coordinator.',
    'legitimate',
    'Gli inoltri di lista rompono spesso una firma valida senza che il contenuto sia falso.',
    'List forwarding often breaks a valid signature without the content being fake.'
  ],
  [
    'Richiesta di pagamento autenticata',
    'Authenticated payment request',
    'Una richiesta di pagamento supera SPF, DKIM e DMARC sul dominio atteso. La cifra e il destinatario, però, sono insoliti e la tua procedura prevede una seconda approvazione mai avvenuta.',
    'A payment request passes SPF, DKIM and DMARC on the expected domain. The amount and payee, though, are unusual, and your process requires a second approval that never happened.',
    'verify-elsewhere',
    'L’autenticazione conferma il dominio, non la correttezza o l’autorizzazione della richiesta.',
    'Authentication confirms the domain, not that the request is correct or authorised.'
  ],
  [
    'Allegato senza contesto',
    'Unexplained attachment',
    'Un collega ti invia un archivio compresso senza una riga di spiegazione. Il nome del file richiama un progetto reale, ma nessuno ti aveva annunciato quella consegna.',
    'A colleague sends you a compressed archive with no explanation. The filename references a real project, but nobody told you to expect that delivery.',
    'verify-elsewhere',
    'Un nome file è scelto liberamente e non prova l’origine dell’allegato.',
    'A filename is freely chosen and does not prove where the attachment came from.'
  ],
  [
    'Modulo con errori di lingua',
    'Form with language errors',
    'Una comunicazione di un ente contiene evidenti errori di traduzione. Chiamando l’ente al numero in rubrica, confermano di aver inviato proprio quel modulo.',
    'A message from an institution contains clear translation mistakes. Calling the institution at its saved number, they confirm they sent exactly that form.',
    'legitimate',
    'Errori di lingua da soli non bastano a giudicare un messaggio confermato per altra via.',
    'Language mistakes alone are not enough to judge a message confirmed through another channel.'
  ],
  [
    'Portale con dominio simile',
    'Lookalike portal',
    'Un link ti porta a un portale il cui dominio usa caratteri che somigliano a lettere latine. Il titolare del servizio e il SOC confermano che si tratta di una copia non autorizzata.',
    'A link takes you to a portal whose domain uses characters resembling Latin letters. The service owner and the SOC confirm it is an unauthorised copy.',
    'phishing',
    'La somiglianza visiva del dominio, confermata da chi gestisce il servizio, rivela l’inganno.',
    'The domain’s visual similarity, confirmed by the service operator, reveals the deception.'
  ],
  [
    'Messaggio di lista senza originale',
    'List message without original',
    'Un messaggio ricevuto tramite lista mostra DMARC fallito e header ARC. Non disponi del messaggio originale né di una conferma del moderatore.',
    'A message received via a list shows DMARC failing and ARC headers. You have neither the original message nor a confirmation from the moderator.',
    'verify-elsewhere',
    'La presenza di ARC è contesto sui passaggi intermedi, non una prova della catena.',
    'ARC headers are context about intermediate hops, not proof of the chain.'
  ],
  [
    'Ricevuta senza firma',
    'Unsigned receipt',
    'Una ricevuta d’acquisto non ha firma DKIM. Il tuo ordine però esiste e l’esercente, interpellato di persona, conferma di aver inviato proprio quella ricevuta.',
    'A purchase receipt has no DKIM signature. Your order, however, exists and the merchant, asked in person, confirms having sent that exact receipt.',
    'legitimate',
    'L’assenza di firma non annulla una verifica indipendente che collega messaggio e acquisto.',
    'A missing signature does not cancel an independent check linking the message to the purchase.'
  ],
  [
    'Link al portale paghe',
    'Payroll portal link',
    'Il testo di un link promette il portale delle buste paga. Il SOC ha analizzato la destinazione reale e l’ha identificata come una pagina che raccoglie password.',
    'A link’s label promises the payroll portal. The SOC analysed the real destination and identified it as a page that harvests passwords.',
    'phishing',
    'L’etichetta di un link può differire dalla destinazione, qui riconosciuta come fraudolenta.',
    'A link’s label can differ from its destination, here identified as fraudulent.'
  ],
  [
    'Archivio protetto da password',
    'Password-protected archive',
    'Attendi un archivio cifrato da un contatto. Il mittente però ti invia una password diversa da quella concordata in precedenza.',
    'You are expecting an encrypted archive from a contact. The sender, however, gives you a password different from the one agreed earlier.',
    'verify-elsewhere',
    'Uno scostamento dalla procedura concordata va chiarito prima di aprire il contenuto.',
    'A departure from the agreed procedure must be clarified before opening the content.'
  ],
  [
    'Link di tracciamento',
    'Tracking link',
    'Il link di una newsletter passa da un dominio di tracciamento diverso dall’editore. L’editore conferma la campagna e lo stesso articolo è raggiungibile dalla sua home page.',
    'A newsletter link routes through a tracking domain different from the publisher. The publisher confirms the campaign and the same article is reachable from its homepage.',
    'legitimate',
    'Un reindirizzamento di tracciamento è una pratica comune e qui è confermato dall’editore.',
    'A tracking redirect is common practice and is confirmed here by the publisher.'
  ],
  [
    'Sblocco di una consegna',
    'Delivery release',
    'Una richiesta di sblocco di un pacco chiede un piccolo pagamento e indica un codice spedizione. Il corriere, contattato a parte, conferma che quel codice appartiene a una campagna fraudolenta in corso.',
    'A parcel-release request asks for a small payment and quotes a shipment code. The courier, contacted separately, confirms that code belongs to an ongoing fraudulent campaign.',
    'phishing',
    'Il corriere ha verificato proprio quell’identificativo e lo ha ricondotto a una frode.',
    'The courier checked that exact identifier and traced it to a fraud.'
  ],
  [
    'Solo uno screenshot',
    'Only a screenshot',
    'Qualcuno ti gira soltanto una schermata che mostra «SPF pass» e ti chiede dei dati. Mancano il messaggio originale e il dominio effettivamente verificato.',
    'Someone forwards you only a screenshot showing “SPF pass” and asks you for data. The original message and the domain actually checked are missing.',
    'verify-elsewhere',
    'Una schermata non permette di stabilire quale ricevente abbia verificato cosa.',
    'A screenshot does not let you establish which receiver verified what.'
  ]
];
const limits = {
  legitimate: bi(
    'La conferma riguarda questa operazione. Non estenderla ai messaggi futuri.',
    'Confirmation covers this transaction. Do not extend it to future messages.'
  ),
  phishing: bi(
    'Gli stessi indizi isolati possono avere spiegazioni diverse in altri casi.',
    'The same isolated clues can have other explanations in other cases.'
  ),
  'verify-elsewhere': bi(
    'I dati disponibili non stabiliscono l’identità o l’intenzione del mittente.',
    'Available data do not establish the sender’s identity or intent.'
  )
};
const actions = {
  legitimate: bi(
    'Prosegui dal portale o dal canale già verificato.',
    'Continue through the verified portal or channel.'
  ),
  phishing: bi(
    'Interrompi la richiesta e segnala il messaggio tramite il canale aziendale.',
    'Stop the request and report the message through your organization’s channel.'
  ),
  'verify-elsewhere': bi(
    'Chiedi conferma usando un recapito già noto, prima di agire.',
    'Confirm through a known contact before acting.'
  )
};
export const SCENARIOS: Scenario[] = rows.map(([it, en, obsIt, obsEn, answer, whyIt, whyEn], i) => ({
  id: 'BR-' + String(i + 1).padStart(2, '0'),
  level: (1 + Math.floor(i / 8)) as Level,
  title: bi(it, en),
  observed: bi(obsIt, obsEn),
  whyItMatters: bi(whyIt, whyEn),
  answer,
  whatYouCannotConclude: limits[answer],
  safeAction: actions[answer]
}));
export function dailyScenario(date: Date, pool = SCENARIOS) {
  const day = Math.floor(date.getTime() / 86400000);
  return pool[((day % pool.length) + pool.length) % pool.length] ?? null;
}

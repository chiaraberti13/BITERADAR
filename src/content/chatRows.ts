import { bi } from '../types';
import type { Level, GameAnswer, Scenario } from './dailyChallenge';
import type { ChatChannel } from './chat';

type P = [string, string];
type Msg = ['them' | 'me', string, string, string, string?];

interface ChatCase {
  lvl: Level;
  ch: ChatChannel;
  title: P;
  obs: P;
  ans: GameAnswer;
  act?: Scenario['safeActionChoice'];
  why: P;
  limit: P;
  re: P;
  action: P;
  slug: string;
  sender: { n: P; num: string; saved: boolean; f: P[] };
  group?: { n: P; members: number };
  day?: P;
  m: Msg[];
  reply: P;
  ctx: P;
}

const L = (p: P) => bi(p[0], p[1]);

function row(c: ChatCase) {
  return {
    level: c.lvl,
    ...(c.act ? { safeActionChoice: c.act } : {}),
    title: L(c.title),
    observed: L(c.obs),
    answer: c.ans,
    why: L(c.why),
    limit: L(c.limit),
    reassess: L(c.re),
    action: L(c.action),
    guideSlug: c.slug,
    chat: {
      channel: c.ch,
      sender: { name: L(c.sender.n), number: c.sender.num, saved: c.sender.saved, facts: c.sender.f.map(L) },
      ...(c.group ? { group: { name: L(c.group.n), members: c.group.members } } : {}),
      day: L(c.day ?? ['Oggi', 'Today']),
      messages: c.m.map(([from, it, en, time, href]) => ({
        from,
        text: bi(it, en),
        time,
        ...(href ? { link: { href, short: href.includes('brevi') } } : {})
      })),
      replyNote: L(c.reply),
      context: L(c.ctx)
    }
  };
}

const D = 'delivery-bank-and-authority-messages';
const W = 'whatsapp-and-messaging-app-scams';
const S = 'sms-voice-and-messaging-scams';
const J = 'job-investment-and-romance-scams';
const M = 'social-media-and-marketplace-scams';
const F = 'protecting-family-and-colleagues';

const CASES: ChatCase[] = [
  {
    lvl: 1,
    ch: 'sms',
    ans: 'phishing',
    slug: D,
    title: ['SMS: la banca blocca la carta', 'SMS: the bank blocks your card'],
    obs: [
      'Un SMS da «BancaSicura» dice che la carta è stata bloccata per sicurezza e che devi sbloccarla entro un’ora da un link. Hai una carta di quella banca, ma non hai notato nulla di strano.',
      'An SMS from “BancaSicura” says your card was blocked for security and you must unblock it within an hour from a link. You do hold a card with that bank, but noticed nothing odd.'
    ],
    why: [
      'Urgenza di un’ora, minaccia di blocco e link accorciato in un SMS sono la combinazione tipica dello smishing: le banche non chiedono di sbloccare la carta da un link.',
      'A one-hour deadline, a blocking threat and a shortened link in an SMS are the typical smishing mix: banks do not ask you to unblock a card from a link.'
    ],
    limit: [
      'Il fatto che tu abbia davvero una carta lì non rende vero l’SMS: chi invia messaggi in massa indovina spesso la banca.',
      'Really holding a card there does not make the SMS true: mass senders often guess the bank right.'
    ],
    re: [
      'Se l’app della banca, aperta da sola, mostrasse un avviso di blocco, il blocco sarebbe reale ma il link resterebbe da ignorare.',
      'If the bank’s app, opened on its own, showed a block notice, the block would be real but the link would still be one to ignore.'
    ],
    action: [
      'Non toccare il link. Apri l’app della banca o chiama il numero stampato sulla carta e segnala l’SMS.',
      'Do not tap the link. Open the bank’s app or call the number printed on the card, and report the SMS.'
    ],
    sender: {
      n: ['BancaSicura', 'BancaSicura'],
      num: 'BancaSicura (nome scelto da chi invia)',
      saved: false,
      f: [['Mittente alfanumerico: il nome lo sceglie chi invia.', 'Alphanumeric sender: the sender chooses the name.']]
    },
    m: [
      [
        'them',
        'BancaSicura: la tua carta è stata BLOCCATA. Sblocca entro 1 ora per evitare la chiusura:',
        'BancaSicura: your card has been BLOCKED. Unblock within 1 hour to avoid closure:',
        '16:12',
        'https://brevi.example/s7Qa'
      ]
    ],
    reply: [
      'Rispondere non sblocca nulla e segnala che il numero è attivo.',
      'Replying unblocks nothing and shows the number is active.'
    ],
    ctx: ['Nessuna notifica nell’app della banca.', 'No notification in the bank’s app.']
  },
  {
    lvl: 1,
    ch: 'sms',
    ans: 'legitimate',
    slug: S,
    title: ['SMS: promemoria dal dentista', 'SMS: reminder from the dentist'],
    obs: [
      'Il numero salvato come «Studio Dr. Neri» ti scrive: «Promemoria: visita domani alle 15:30. Per spostarla rispondi a questo messaggio o chiama lo studio». Hai fissato tu la visita ieri al telefono.',
      'The number saved as “Studio Dr. Neri” texts you: “Reminder: appointment tomorrow at 3:30 pm. To move it reply here or call the clinic.” You booked it yourself yesterday by phone.'
    ],
    why: [
      'Arriva da un contatto già salvato, riguarda un fatto che conosci, non ha link né richieste di denaro o dati, e propone solo canali che già usi.',
      'It comes from an already saved contact, concerns a fact you know, has no link and no request for money or data, and only offers channels you already use.'
    ],
    limit: [
      'Un numero salvato può essere imitato in casi rari, ma qui non c’è nulla da cliccare né da pagare: il rischio concreto è quasi nullo.',
      'A saved number can be spoofed in rare cases, but there is nothing to click or pay here: the concrete risk is close to nil.'
    ],
    re: [
      'Se lo stesso testo arrivasse con un link «per confermare con carta», cambierebbe tutto: la richiesta nuova va verificata.',
      'If the same text arrived with a link “to confirm by card”, everything would change: the new request must be checked.'
    ],
    action: [
      'Segna l’orario e, se devi spostare la visita, chiama lo studio con il numero che hai in rubrica.',
      'Note the time and, if you need to move the visit, call the clinic on the number in your contacts.'
    ],
    sender: {
      n: ['Studio Dr. Neri', 'Dr. Neri’s clinic'],
      num: '+39 06 0000 0412',
      saved: true,
      f: [
        ['Contatto salvato in rubrica da te.', 'Contact you saved yourself.'],
        ['Thread con altri promemoria passati.', 'Thread holds earlier reminders.']
      ]
    },
    m: [
      [
        'them',
        'Promemoria: visita domani alle 15:30. Per spostarla rispondi a questo messaggio o chiama lo studio.',
        'Reminder: appointment tomorrow at 3:30 pm. To move it reply here or call the clinic.',
        '09:05'
      ]
    ],
    reply: ['Rispondere raggiunge lo studio che già conosci.', 'Replying reaches the clinic you already know.'],
    ctx: [
      'Hai fissato la visita ieri; nessun pagamento richiesto.',
      'You booked the visit yesterday; no payment asked.'
    ]
  },
  {
    lvl: 1,
    ch: 'sms',
    ans: 'phishing',
    slug: D,
    title: ['SMS: rimborso fiscale', 'SMS: tax refund'],
    obs: [
      'Un SMS da «Agenzia-Entrate» annuncia un rimborso di 312,40 € e chiede di inserire l’IBAN su un link entro oggi.',
      'An SMS from “Agenzia-Entrate” announces a €312.40 refund and asks you to enter your IBAN on a link today.'
    ],
    why: [
      'Un rimborso inatteso con scadenza odierna e la richiesta di IBAN su un link imita le comunicazioni fiscali: l’ente non chiede dati bancari via SMS.',
      'An unexpected refund with a same-day deadline and an IBAN request on a link imitates tax communications: the agency does not ask for bank details by SMS.'
    ],
    limit: [
      'Non sappiamo se ti spetti un rimborso: sappiamo solo che questo canale non è affidabile per scoprirlo.',
      'We do not know whether you are owed a refund: we know this channel is not reliable to find out.'
    ],
    re: [
      'Se nell’area riservata, raggiunta da sola, comparisse una comunicazione di rimborso, sarebbe quella la fonte da usare.',
      'If your own account area, reached by itself, showed a refund notice, that would be the source to use.'
    ],
    action: [
      'Ignora il link, controlla l’area riservata dal sito ufficiale digitato a mano e segnala l’SMS.',
      'Ignore the link, check your account area from the official site typed by hand, and report the SMS.'
    ],
    sender: {
      n: ['Agenzia-Entrate', 'Agenzia-Entrate'],
      num: 'Agenzia-Entrate (nome scelto da chi invia)',
      saved: false,
      f: [['Mittente alfanumerico non verificabile.', 'Unverifiable alphanumeric sender.']]
    },
    m: [
      [
        'them',
        'Agenzia-Entrate: rimborso di 312,40 € disponibile. Inserisci l’IBAN oggi:',
        'Agenzia-Entrate: refund of €312.40 available. Enter your IBAN today:',
        '11:20',
        'https://brevi.example/r3Tz'
      ]
    ],
    reply: ['Rispondere conferma che il numero è reale.', 'Replying confirms the number is real.'],
    ctx: ['Non stai aspettando alcun rimborso.', 'You are expecting no refund.']
  },
  {
    lvl: 2,
    ch: 'sms',
    ans: 'legitimate',
    slug: S,
    title: ['SMS: codice di accesso richiesto da te', 'SMS: sign-in code you asked for'],
    obs: [
      'Stai accedendo da PC al tuo account di posta e, mentre inserisci la password, ti arriva un SMS con un codice a sei cifre dal servizio. Non ti viene chiesto di comunicarlo a nessuno.',
      'You are signing in to your mail account on a PC and, as you type the password, an SMS with a six-digit code arrives from the service. You are not asked to tell it to anyone.'
    ],
    why: [
      'Il codice arriva mentre fai tu l’accesso e va solo digitato nella pagina che hai già aperto: è il normale secondo fattore.',
      'The code arrives while you are signing in and only needs typing into the page you already have open: it is the normal second factor.'
    ],
    limit: [
      'Il testo non prova che la pagina in cui lo digiti sia quella giusta: guarda l’indirizzo prima.',
      'The text does not prove the page where you type it is the right one: check the address first.'
    ],
    re: [
      'Se il codice arrivasse senza che tu stessi accedendo, qualcuno sta provando a entrare: cambia la password.',
      'If the code arrived while you were not signing in, someone is trying to get in: change your password.'
    ],
    action: [
      'Digita il codice solo nella pagina aperta da te. Non dirlo mai a nessuno, nemmeno a un «operatore».',
      'Type the code only in the page you opened. Never tell it to anyone, not even an “operator”.'
    ],
    sender: {
      n: ['Servizio posta', 'Mail service'],
      num: 'MailServizio',
      saved: false,
      f: [
        [
          'Mittente alfanumerico che compare nello stesso thread dei codici precedenti.',
          'Alphanumeric sender in the same thread as earlier codes.'
        ]
      ]
    },
    m: [
      [
        'them',
        'Il tuo codice di accesso è 482915. Non condividerlo con nessuno.',
        'Your sign-in code is 482915. Do not share it with anyone.',
        '08:41'
      ]
    ],
    reply: ['Non serve rispondere.', 'No reply is needed.'],
    ctx: ['Stavi accedendo proprio in quel momento.', 'You were signing in at that very moment.']
  },
  {
    lvl: 2,
    ch: 'sms',
    ans: 'verify-elsewhere',
    slug: D,
    title: ['SMS: pacco in attesa e ordine reale', 'SMS: parcel waiting and a real order'],
    obs: [
      'Hai ordinato una giacca tre giorni fa. Arriva un SMS «Corriere Veloce: consegna fallita, riprogramma qui», con un link. Il corriere è proprio quello indicato nell’ordine.',
      'You ordered a jacket three days ago. An SMS arrives “Corriere Veloce: delivery failed, reschedule here”, with a link. The courier is the one named in your order.'
    ],
    why: [
      'La coincidenza con un ordine reale rende il messaggio plausibile, ma anche i truffatori sfruttano ordini diffusi: il link da solo non è verificabile.',
      'The match with a real order makes the message plausible, but scammers also ride common orders: the link alone cannot be verified.'
    ],
    limit: [
      'Non possiamo dire che sia falso: possiamo solo dire che non puoi saperlo dal messaggio.',
      'We cannot say it is fake: we can only say you cannot know from the message.'
    ],
    re: [
      'Se il tracciamento sul sito del negozio indicasse «consegna fallita», il messaggio sarebbe coerente; il link continua a non servire.',
      'If tracking on the shop’s site said “delivery failed”, the message would be consistent; the link would still not be needed.'
    ],
    action: [
      'Apri il tracciamento dal sito del negozio, digitato a mano o dall’app, e riprogramma da lì.',
      'Open tracking from the shop’s site, typed by hand or from its app, and reschedule from there.'
    ],
    sender: {
      n: ['Corriere Veloce', 'Corriere Veloce'],
      num: '+39 351 0000 0877',
      saved: false,
      f: [['Numero mobile, non un mittente aziendale.', 'A mobile number, not a company sender.']]
    },
    m: [
      [
        'them',
        'Corriere Veloce: consegna fallita. Riprogramma qui entro 48h:',
        'Corriere Veloce: delivery failed. Reschedule here within 48h:',
        '14:03',
        'https://brevi.example/c8Lm'
      ]
    ],
    reply: ['Rispondere non riprogramma nulla.', 'Replying reschedules nothing.'],
    ctx: ['Ordine reale in corso con quel corriere.', 'A real order in progress with that courier.']
  },
  {
    lvl: 3,
    ch: 'sms',
    ans: 'phishing',
    slug: S,
    title: ['SMS nello stesso thread della banca', 'SMS in the bank’s own thread'],
    obs: [
      'Nel thread dove di solito ricevi i codici della banca compare un SMS che dice di «richiamare subito il numero antifrode» per un bonifico che non hai fatto. Il thread è identico agli altri.',
      'In the thread where you usually receive your bank’s codes an SMS appears telling you to “call the anti-fraud number now” about a transfer you did not make. The thread looks like all the others.'
    ],
    why: [
      'Il nome del mittente può essere imitato e inserito nel thread vero: il thread non prova l’origine. La richiesta di richiamare un numero indicato nel messaggio è la leva classica.',
      'The sender name can be spoofed into the real thread: the thread does not prove the origin. Asking you to call a number given in the message is the classic lever.'
    ],
    limit: [
      'Non sappiamo se ci sia un’anomalia reale sul conto: la verifica va fatta dai canali che già conosci.',
      'We do not know whether there is a real anomaly on the account: check through channels you already know.'
    ],
    re: [
      'Se l’app mostrasse davvero un bonifico sconosciuto, chiama il numero stampato sulla carta, non quello dell’SMS.',
      'If the app really showed an unknown transfer, call the number printed on the card, not the one in the SMS.'
    ],
    action: [
      'Non richiamare. Apri l’app della banca e usa il numero stampato sulla carta, poi segnala l’SMS.',
      'Do not call back. Open the bank’s app and use the number printed on the card, then report the SMS.'
    ],
    sender: {
      n: ['BancaSicura', 'BancaSicura'],
      num: 'BancaSicura',
      saved: false,
      f: [
        ['Compare accanto ai tuoi codici precedenti.', 'Appears next to your earlier codes.'],
        ['Il numero da richiamare è nel testo, non sulla carta.', 'The number to call is in the text, not on the card.']
      ]
    },
    m: [
      ['them', 'Il tuo codice è 118207. Non condividerlo.', 'Your code is 118207. Do not share it.', 'Ieri · 17:55'],
      [
        'them',
        'ALLERTA: bonifico di 1.490 € non autorizzato. Richiama subito l’antifrode al 02 0000 3391.',
        'ALERT: unauthorised transfer of €1,490. Call anti-fraud now on 02 0000 3391.',
        '10:09'
      ]
    ],
    reply: [
      'Richiamare ti metterebbe in contatto con chi ha scritto, non con la banca.',
      'Calling back would connect you with whoever wrote, not with the bank.'
    ],
    ctx: ['Nell’app non c’è alcun bonifico di quell’importo.', 'The app shows no transfer of that amount.']
  },
  {
    lvl: 3,
    ch: 'sms',
    ans: 'verify-elsewhere',
    slug: D,
    title: ['SMS dell’operatore: offerta in scadenza', 'SMS from the operator: offer ending'],
    obs: [
      'Il tuo operatore telefonico ti scrive di una «nuova tariffa a 5 € in meno» e ti dà un numero verde per aderire entro sera. Sei cliente di quell’operatore.',
      'Your phone operator texts about a “new plan €5 cheaper” and gives a toll-free number to join by tonight. You are a customer of that operator.'
    ],
    why: [
      'Le offerte commerciali via SMS sono comuni e non sono di per sé fraudolente, ma il numero indicato nel messaggio non è dimostrabile come ufficiale.',
      'Commercial offers by SMS are common and not fraudulent in themselves, but the number given in the message cannot be shown to be official.'
    ],
    limit: [
      'Non c’è un segnale decisivo né in un senso né nell’altro: il messaggio non ti permette di concludere.',
      'There is no decisive signal either way: the message does not let you conclude.'
    ],
    re: [
      'Se la stessa offerta comparisse nell’app dell’operatore, sarebbe reale e potresti aderire da lì.',
      'If the same offer appeared in the operator’s app, it would be real and you could join from there.'
    ],
    action: [
      'Cerca l’offerta nell’app o nel sito dell’operatore e aderisci solo da lì, non dal numero del messaggio.',
      'Look for the offer in the operator’s app or site and join only from there, not via the number in the message.'
    ],
    sender: {
      n: ['Operatore Mobile', 'Mobile Operator'],
      num: 'OperatoreMob',
      saved: false,
      f: [
        [
          'Mittente alfanumerico già visto in altri messaggi commerciali.',
          'Alphanumeric sender seen in other commercial messages.'
        ]
      ]
    },
    m: [
      [
        'them',
        'Passa alla nuova tariffa: -5 €/mese. Chiama il numero verde 800 000 214 entro stasera.',
        'Switch to the new plan: -€5/month. Call toll-free 800 000 214 by tonight.',
        '12:30'
      ]
    ],
    reply: ['Non serve rispondere.', 'No reply is needed.'],
    ctx: ['Non hai ricevuto altre comunicazioni sull’offerta.', 'You had no other communication about the offer.']
  },
  {
    lvl: 1,
    ch: 'whatsapp',
    ans: 'phishing',
    slug: W,
    title: ['WhatsApp: «mamma, ho cambiato numero»', 'WhatsApp: “mum, I changed number”'],
    obs: [
      'Un numero sconosciuto scrive: «Ciao mamma, ho perso il telefono, questo è il mio nuovo numero». Poco dopo chiede di pagare una fattura urgente e di non dirlo a papà.',
      'An unknown number writes: “Hi mum, I lost my phone, this is my new number.” Shortly after it asks you to pay an urgent invoice and not to tell dad.'
    ],
    why: [
      'Numero nuovo, urgenza, denaro e segretezza sono i quattro segnali della truffa del figlio finto.',
      'New number, urgency, money and secrecy are the four signals of the fake child scam.'
    ],
    limit: [
      'Non sappiamo se tuo figlio abbia davvero perso il telefono: sappiamo che questa chat non lo dimostra.',
      'We do not know whether your child lost their phone: we know this chat does not show it.'
    ],
    re: [
      'Se tuo figlio ti chiamasse dal vecchio numero o te lo confermasse a voce, la situazione cambierebbe.',
      'If your child called from the old number or confirmed it by voice, the situation would change.'
    ],
    action: [
      'Non pagare. Chiama tuo figlio sul vecchio numero o chiedi a un familiare, poi blocca e segnala il contatto.',
      'Do not pay. Call your child on the old number or ask a relative, then block and report the contact.'
    ],
    sender: {
      n: ['Numero sconosciuto', 'Unknown number'],
      num: '+39 349 0000 5521',
      saved: false,
      f: [
        ['Non è in rubrica.', 'Not in your contacts.'],
        ['Foto profilo di un volto che non riconosci.', 'Profile photo of a face you do not recognise.']
      ]
    },
    m: [
      [
        'them',
        'Ciao mamma, ho perso il telefono, questo è il mio nuovo numero.',
        'Hi mum, I lost my phone, this is my new number.',
        '18:02'
      ],
      [
        'them',
        'Puoi pagare una fattura urgente per me? Non dirlo a papà, ti spiego dopo.',
        'Can you pay an urgent invoice for me? Do not tell dad, I will explain later.',
        '18:09'
      ]
    ],
    reply: [
      'Rispondere ti espone a richieste sempre più insistenti.',
      'Replying exposes you to ever more insistent requests.'
    ],
    ctx: ['Tuo figlio ha ancora il suo numero salvato.', 'Your child’s number is still saved in your phone.']
  },
  {
    lvl: 1,
    ch: 'whatsapp',
    ans: 'legitimate',
    slug: F,
    title: ['WhatsApp: la nonna chiede una ricetta', 'WhatsApp: grandma asks for a recipe'],
    obs: [
      'Il contatto «Nonna Livia», che hai in rubrica da anni, ti scrive: «Mi mandi la ricetta della torta che hai fatto domenica?». Non chiede altro.',
      'The contact “Nonna Livia”, saved in your phone for years, writes: “Can you send me the recipe for the cake you made on Sunday?” Nothing else.'
    ],
    why: [
      'Contatto noto, richiesta coerente con un fatto reale e nessun link, denaro o urgenza.',
      'Known contact, a request consistent with a real event, and no link, money or urgency.'
    ],
    limit: [
      'Un account può essere preso, ma qui la richiesta è innocua: se cambiasse tono, andrebbe verificata.',
      'An account can be taken over, but here the request is harmless: if the tone changed it would need checking.'
    ],
    re: [
      'Se dopo la ricetta chiedesse un «favore» in denaro, chiamala prima di fare qualsiasi cosa.',
      'If after the recipe it asked for a money “favour”, call her before doing anything.'
    ],
    action: ['Rispondi pure con la ricetta.', 'Go ahead and reply with the recipe.'],
    sender: {
      n: ['Nonna Livia', 'Grandma Livia'],
      num: '+39 333 0000 1190',
      saved: true,
      f: [
        ['Contatto salvato da anni.', 'Contact saved for years.'],
        ['Cronologia con centinaia di messaggi.', 'Hundreds of past messages.']
      ]
    },
    m: [
      [
        'them',
        'Mi mandi la ricetta della torta che hai fatto domenica? Era buonissima.',
        'Can you send me the recipe for the cake you made on Sunday? It was lovely.',
        '10:44'
      ]
    ],
    reply: ['Rispondere è normale e innocuo.', 'Replying is normal and harmless.'],
    ctx: ['Domenica avete pranzato insieme.', 'You had lunch together on Sunday.']
  },
  {
    lvl: 2,
    ch: 'whatsapp',
    ans: 'phishing',
    slug: J,
    title: ['WhatsApp: lavoro da casa con like', 'WhatsApp: work from home liking videos'],
    obs: [
      'Una persona che non conosci scrive: «Cerchiamo collaboratori per mettere like a video, 120 € al giorno». Dopo il primo compito ti chiedono di «sbloccare» il pagamento con un piccolo deposito.',
      'A person you do not know writes: “We are hiring people to like videos, €120 a day.” After the first task they ask you to “unlock” payment with a small deposit.'
    ],
    why: [
      'Guadagni alti per compiti banali, contatto non richiesto e richiesta di versare denaro per ricevere denaro sono i segnali delle task scam.',
      'High earnings for trivial tasks, unsolicited contact and a request to pay money to receive money are the signals of task scams.'
    ],
    limit: [
      'Il primo piccolo pagamento che ricevi può essere vero: serve a farti fidare di più.',
      'A first small payout you receive may be real: it exists to make you trust more.'
    ],
    re: [
      'Un vero datore di lavoro non ti chiede mai di anticipare denaro per essere pagato.',
      'A real employer never asks you to advance money to be paid.'
    ],
    action: ['Non versare nulla, blocca e segnala il contatto.', 'Pay nothing, block and report the contact.'],
    sender: {
      n: ['Recruiter Anna', 'Recruiter Anna'],
      num: '+44 7700 000 318',
      saved: false,
      f: [
        ['Prefisso estero.', 'Foreign prefix.'],
        ['Nessun contatto in comune.', 'No contacts in common.']
      ]
    },
    m: [
      [
        'them',
        'Ciao! Cerchiamo collaboratori per mettere like ai video. 120 € al giorno, da casa.',
        'Hi! We are hiring people to like videos. €120 a day, from home.',
        '13:15'
      ],
      ['me', 'Come funziona?', 'How does it work?', '13:20'],
      [
        'them',
        'Facile. Per sbloccare il pagamento serve un deposito di 30 € rimborsabile.',
        'Easy. To unlock payment a refundable €30 deposit is needed.',
        '14:02'
      ]
    ],
    reply: [
      'Continuare la conversazione porta a richieste di deposito sempre più alte.',
      'Continuing leads to ever larger deposit requests.'
    ],
    ctx: ['Non hai mai inviato candidature.', 'You never sent any application.']
  },
  {
    lvl: 2,
    ch: 'whatsapp',
    ans: 'verify-elsewhere',
    slug: F,
    title: ['WhatsApp: collega con numero nuovo', 'WhatsApp: colleague on a new number'],
    obs: [
      'Un messaggio dal «Dott. Ferri» del tuo ufficio, da un numero che non hai, dice: «Sono in riunione, puoi comprare due buoni regalo per un cliente? Ti rimborso».',
      'A message from “Dr Ferri” of your office, from a number you do not have, says: “I am in a meeting, can you buy two gift cards for a client? I will reimburse you.”'
    ],
    why: [
      'Capo che chiede buoni regalo con urgenza è un copione noto, ma i colleghi cambiano davvero numero e l’ufficio ha clienti reali.',
      'A boss asking for gift cards urgently is a known script, but colleagues do change number and the office has real clients.'
    ],
    limit: [
      'Non puoi concludere che sia falso, né fidarti: serve una conferma da un canale che già usi.',
      'You cannot conclude it is fake nor trust it: you need confirmation from a channel you already use.'
    ],
    re: [
      'Se il Dott. Ferri confermasse a voce o per email aziendale, potresti procedere secondo le regole dell’ufficio.',
      'If Dr Ferri confirmed by voice or company email, you could proceed under office rules.'
    ],
    action: [
      'Chiama il Dott. Ferri al numero interno o chiedi in ufficio prima di comprare qualsiasi cosa.',
      'Call Dr Ferri on the internal number or ask the office before buying anything.'
    ],
    act: 'verify',
    sender: {
      n: ['Dott. Ferri', 'Dr Ferri'],
      num: '+39 347 0000 6120',
      saved: false,
      f: [
        ['Numero non in rubrica.', 'Number not in your contacts.'],
        ['Foto profilo con il logo dell’azienda.', 'Profile photo with the company logo.']
      ]
    },
    m: [
      [
        'them',
        'Sono in riunione, puoi comprare due buoni regalo da 100 € per un cliente? Ti rimborso oggi.',
        'I am in a meeting, can you buy two €100 gift cards for a client? I will reimburse you today.',
        '11:37'
      ]
    ],
    reply: ['Rispondere non conferma l’identità di chi scrive.', 'Replying does not confirm who is writing.'],
    ctx: [
      'Il Dott. Ferri è in ufficio oggi secondo il calendario condiviso.',
      'The shared calendar shows Dr Ferri is in the office today.'
    ]
  },
  {
    lvl: 2,
    ch: 'whatsapp',
    ans: 'legitimate',
    slug: M,
    title: ['WhatsApp: acquirente da annuncio', 'WhatsApp: buyer from your listing'],
    obs: [
      'Hai messo in vendita una bici su un sito di annunci. Un acquirente scrive su WhatsApp: «Posso passare sabato a vederla? Pago in contanti sul posto».',
      'You listed a bike on a classifieds site. A buyer writes on WhatsApp: “Can I come by on Saturday to see it? I will pay cash on the spot.”'
    ],
    why: [
      'La richiesta è coerente con l’annuncio, propone un incontro di persona e un pagamento in contanti, senza link né anticipi.',
      'The request fits the listing, proposes meeting in person and paying cash, with no link or advance.'
    ],
    limit: [
      'Anche gli incontri richiedono prudenza: scegli un luogo pubblico.',
      'Meetings also need care: pick a public place.'
    ],
    re: [
      'Se l’acquirente proponesse di pagare con un «link sicuro» o un assegno più alto, cambierebbe tutto.',
      'If the buyer proposed paying through a “secure link” or an overpaying cheque, everything would change.'
    ],
    action: [
      'Fissa un luogo pubblico e consegna solo contro contanti.',
      'Set a public place and hand over only against cash.'
    ],
    sender: {
      n: ['Marco (acquirente)', 'Marco (buyer)'],
      num: '+39 338 0000 7714',
      saved: false,
      f: [['Ha citato il codice dell’annuncio.', 'Quoted your listing code.']]
    },
    m: [
      [
        'them',
        'Ciao, vedo la bici (annuncio 4471). Posso passare sabato a vederla? Pago in contanti sul posto.',
        'Hi, I saw the bike (listing 4471). Can I come by on Saturday to see it? I will pay cash on the spot.',
        '19:22'
      ]
    ],
    reply: ['Rispondere per fissare un incontro è normale.', 'Replying to set a meeting is normal.'],
    ctx: ['Il codice 4471 è quello del tuo annuncio.', 'Code 4471 is your listing’s code.']
  },
  {
    lvl: 3,
    ch: 'whatsapp',
    ans: 'phishing',
    slug: W,
    title: ['WhatsApp: «mi è arrivato il tuo codice per sbaglio»', 'WhatsApp: “your code reached me by mistake”'],
    obs: [
      'Un contatto di un amico scrive: «Scusa, ti ho dato il mio numero per errore, mi è arrivato un codice a 6 cifre: me lo giri?». Un attimo prima ti era arrivato un SMS con un codice WhatsApp.',
      'A friend’s contact writes: “Sorry, I gave your number by mistake, a 6-digit code came to me: can you forward it?” A moment earlier you received an SMS with a WhatsApp code.'
    ],
    why: [
      'Il codice che hai ricevuto serve a registrare il tuo account su un altro telefono: girarlo significa consegnare l’account.',
      'The code you received registers your account on another phone: forwarding it hands the account over.'
    ],
    limit: [
      'L’amico potrebbe essere già vittima: il messaggio può arrivare da un account preso.',
      'The friend may already be a victim: the message can come from a taken-over account.'
    ],
    re: [
      'Se l’amico ti chiamasse e ti spiegasse a voce, non cambierebbe nulla: il codice non va mai girato.',
      'If the friend called and explained by voice, nothing would change: the code is never forwarded.'
    ],
    action: [
      'Non girare il codice, avvisa l’amico per telefono e attiva la verifica in due passaggi.',
      'Do not forward the code, tell your friend by phone and turn on two-step verification.'
    ],
    sender: {
      n: ['Giulia (amica)', 'Giulia (friend)'],
      num: '+39 366 0000 2288',
      saved: true,
      f: [
        ['Contatto salvato.', 'Saved contact.'],
        ['Il tono è diverso dal solito.', 'The tone differs from usual.']
      ]
    },
    m: [
      [
        'them',
        'Scusa, ti ho dato il mio numero per errore, mi è arrivato un codice a 6 cifre. Me lo giri?',
        'Sorry, I gave your number by mistake, a 6-digit code came to me. Can you forward it?',
        '20:11'
      ]
    ],
    reply: [
      'Inviare il codice dà accesso al tuo account a chi lo riceve.',
      'Sending the code gives access to your account to whoever gets it.'
    ],
    ctx: [
      'Hai appena ricevuto un SMS con un codice WhatsApp senza averlo chiesto.',
      'You just got an SMS with a WhatsApp code you did not ask for.'
    ]
  },
  {
    lvl: 3,
    ch: 'whatsapp',
    ans: 'verify-elsewhere',
    slug: W,
    title: ['WhatsApp: gruppo condominio, nuovo IBAN', 'WhatsApp: building group, new IBAN'],
    obs: [
      'Nel gruppo del condominio l’amministratore scrive: «Dal prossimo mese le quote vanno versate sul nuovo IBAN». Il messaggio arriva dal suo numero, che è in rubrica.',
      'In the building group the manager writes: “From next month, payments go to the new IBAN.” The message comes from their number, which is saved.'
    ],
    why: [
      'Il numero è noto e il cambio di IBAN può essere vero, ma è anche la richiesta tipica dopo il furto di un account.',
      'The number is known and an IBAN change can be real, but it is also the typical request after an account takeover.'
    ],
    limit: [
      'Non si può dire né che sia vero né che sia falso da questo messaggio.',
      'It cannot be said to be true or false from this message.'
    ],
    re: [
      'Se la comunicazione ufficiale arrivasse anche per lettera o email, avresti un secondo riscontro indipendente.',
      'If the official notice also arrived by letter or email, you would have an independent second confirmation.'
    ],
    action: [
      'Chiedi conferma all’amministratore con una telefonata o in assemblea prima di cambiare IBAN.',
      'Ask the manager by phone or at the meeting before changing the IBAN.'
    ],
    sender: {
      n: ['Amministratore Rossi', 'Manager Rossi'],
      num: '+39 329 0000 9031',
      saved: true,
      f: [
        ['Contatto in rubrica.', 'Saved contact.'],
        ['Gruppo di 38 membri.', 'Group of 38 members.']
      ]
    },
    group: { n: ['Condominio Via Verdi 12', 'Via Verdi 12 building'], members: 38 },
    m: [
      [
        'them',
        'Dal prossimo mese le quote vanno versate sul nuovo IBAN IT00 X000 0000 0000 0000 0000 000.',
        'From next month payments go to the new IBAN IT00 X000 0000 0000 0000 0000 000.',
        '09:12'
      ]
    ],
    reply: ['Rispondere nel gruppo non verifica nulla.', 'Replying in the group verifies nothing.'],
    ctx: ['Nessuna comunicazione di cambio IBAN per lettera.', 'No letter about an IBAN change.']
  },
  {
    lvl: 3,
    ch: 'whatsapp',
    ans: 'legitimate',
    slug: D,
    title: ['WhatsApp Business: ritiro ordine', 'WhatsApp Business: order pick-up'],
    obs: [
      'Hai ordinato dalla gastronomia del quartiere e hai scritto tu per primo al loro numero Business. Rispondono: «Il tuo ordine è pronto per il ritiro dalle 17». Nessun link.',
      'You ordered from the neighbourhood deli and wrote first to their Business number. They answer: “Your order is ready for pick-up from 5 pm.” No link.'
    ],
    why: [
      'Hai avviato tu la conversazione, la risposta è coerente e non ci sono link né richieste di dati.',
      'You started the conversation, the answer is consistent and there are no links or data requests.'
    ],
    limit: [
      'Un account Business mostra un’etichetta ma non garantisce da solo: qui conta che l’hai contattato tu.',
      'A Business account shows a label but does not guarantee on its own: what counts here is that you contacted them.'
    ],
    re: [
      'Se la stessa chat chiedesse di pagare con un link prima del ritiro, vale un controllo in negozio.',
      'If the same chat asked you to pay through a link before pick-up, check in the shop.'
    ],
    action: ['Ritira l’ordine e paga in negozio come d’abitudine.', 'Pick up the order and pay in the shop as usual.'],
    sender: {
      n: ['Gastronomia Bruni', 'Bruni Deli'],
      num: '+39 06 0000 8830',
      saved: true,
      f: [
        ['Numero che hai trovato tu sul loro negozio.', 'Number you found yourself at their shop.'],
        ['Account aziendale.', 'Business account.']
      ]
    },
    m: [
      [
        'me',
        'Buongiorno, posso ordinare due vaschette di lasagne per stasera?',
        'Hello, can I order two trays of lasagne for tonight?',
        '10:02'
      ],
      [
        'them',
        'Certo! Il tuo ordine è pronto per il ritiro dalle 17.',
        'Of course! Your order is ready for pick-up from 5 pm.',
        '10:15'
      ]
    ],
    reply: ['Rispondere per confermare è innocuo.', 'Replying to confirm is harmless.'],
    ctx: ['Sei tu ad aver scritto per primo.', 'You were the one who wrote first.']
  },
  {
    lvl: 1,
    ch: 'messenger',
    ans: 'phishing',
    slug: M,
    title: ['Messenger: «sei nel video?»', 'Messenger: “is this you in the video?”'],
    obs: [
      'Un amico ti scrive su Messenger: «Sei tu in questo video?? 😱» con un link. Non ti ha mai scritto così.',
      'A friend writes on Messenger: “Is this you in this video?? 😱” with a link. They have never written to you like this.'
    ],
    why: [
      'Un messaggio generico, emotivo e con un link da un amico è il segno tipico di un account preso e usato per diffondere il phishing.',
      'A generic, emotional message with a link from a friend is the typical sign of a hijacked account used to spread phishing.'
    ],
    limit: [
      'Non sappiamo se il tuo amico sia davvero compromesso: sappiamo che il messaggio è sospetto.',
      'We do not know whether your friend is really compromised: we know the message is suspect.'
    ],
    re: [
      'Se l’amico ti confermasse a voce di aver mandato il video, potresti valutare, ma non da quel link.',
      'If the friend confirmed by voice that they sent the video, you could reassess, but not from that link.'
    ],
    action: [
      'Non aprire il link; avvisa l’amico con un altro canale e segnala il messaggio.',
      'Do not open the link; warn your friend through another channel and report the message.'
    ],
    sender: {
      n: ['Luca R.', 'Luca R.'],
      num: 'Account Messenger di un amico',
      saved: true,
      f: [['Amicizia di lunga data.', 'Long-standing friendship.']]
    },
    m: [
      [
        'them',
        'Sei tu in questo video?? 😱',
        'Is this you in this video?? 😱',
        '21:03',
        'https://video-vista.example/watch?v=4h8'
      ]
    ],
    reply: [
      'Rispondere non aiuta e può invogliare altri tentativi.',
      'Replying does not help and may invite more attempts.'
    ],
    ctx: ['Luca non ti manda mai link senza un commento.', 'Luca never sends links without a comment.']
  },
  {
    lvl: 2,
    ch: 'messenger',
    ans: 'phishing',
    slug: M,
    title: ['Messenger: pagina «assistenza» ti scrive', 'Messenger: a “support” page writes to you'],
    obs: [
      'Dopo che hai commentato un reclamo sulla pagina di un negozio, una pagina «Assistenza Clienti Ufficiale» ti scrive su Messenger e chiede un «piccolo contributo» per sbloccare il rimborso.',
      'After you commented a complaint on a shop’s page, an “Official Customer Support” page writes to you on Messenger and asks for a “small fee” to unlock your refund.'
    ],
    why: [
      'Le pagine finte intercettano i reclami pubblici; nessun rimborso vero richiede di versare denaro prima.',
      'Fake pages intercept public complaints; no real refund requires paying money first.'
    ],
    limit: [
      'Il fatto che l’abbiano contattata dopo il commento non prova che sia il negozio.',
      'Being contacted after your comment does not prove it is the shop.'
    ],
    re: [
      'Se il negozio, dal suo sito ufficiale, ti indicasse la stessa procedura, sarebbe un’altra fonte da valutare.',
      'If the shop, from its official site, described the same procedure, that would be another source to weigh.'
    ],
    action: [
      'Non pagare; contatta il negozio dai riferimenti del suo sito ufficiale e segnala la pagina.',
      'Do not pay; contact the shop through its official site’s details and report the page.'
    ],
    sender: {
      n: ['Assistenza Clienti Ufficiale', 'Official Customer Support'],
      num: 'Pagina creata di recente',
      saved: false,
      f: [
        ['Pagina creata tre settimane fa.', 'Page created three weeks ago.'],
        ['Nessun segno di verifica.', 'No verification badge.']
      ]
    },
    m: [
      [
        'them',
        'Ciao! Abbiamo letto il tuo reclamo. Per sbloccare il rimborso serve un piccolo contributo di 15 €.',
        'Hi! We read your complaint. To unlock your refund a small €15 fee is needed.',
        '12:48'
      ]
    ],
    reply: ['Rispondere porta a richieste di dati di carta.', 'Replying leads to requests for card details.'],
    ctx: ['Sul sito del negozio il reclamo non è indicato.', 'The shop’s site does not mention the complaint.']
  },
  {
    lvl: 3,
    ch: 'messenger',
    ans: 'legitimate',
    slug: M,
    title: ['Messenger: venditore a cui hai scritto tu', 'Messenger: a seller you wrote to'],
    obs: [
      'Hai chiesto informazioni su un tavolo in un gruppo di vendita locale. Il venditore risponde su Messenger con le misure e propone di vederlo di persona.',
      'You asked about a table in a local selling group. The seller answers on Messenger with the dimensions and proposes seeing it in person.'
    ],
    why: [
      'Hai iniziato tu il contatto e la risposta è pertinente, senza link né anticipi.',
      'You started the contact and the answer is relevant, with no link or advance.'
    ],
    limit: [
      'Non prova l’onestà del venditore: tienilo valido finché non chiede anticipi.',
      'It does not prove the seller’s honesty: it holds as long as no advance is requested.'
    ],
    re: [
      'Se chiedesse un acconto per «tenere» il tavolo, il quadro cambierebbe.',
      'If they asked for a deposit to “hold” the table, the picture would change.'
    ],
    action: [
      'Concorda un incontro in un luogo pubblico e paga alla consegna.',
      'Agree a meeting in a public place and pay on delivery.'
    ],
    sender: {
      n: ['Sandra B.', 'Sandra B.'],
      num: 'Profilo con 4 anni di attività',
      saved: false,
      f: [['Membro del gruppo da anni.', 'Group member for years.']]
    },
    m: [
      [
        'me',
        'Ciao, il tavolo è ancora disponibile? Che misure ha?',
        'Hi, is the table still available? What are its dimensions?',
        '08:20'
      ],
      [
        'them',
        'Sì! 160×80 cm. Se vuoi puoi passare a vederlo giovedì.',
        'Yes! 160×80 cm. You can come and see it on Thursday if you like.',
        '08:41'
      ]
    ],
    reply: ['Rispondere per accordarti è normale.', 'Replying to arrange is normal.'],
    ctx: ['Hai scritto tu per primo in risposta all’annuncio.', 'You wrote first in reply to the listing.']
  },
  {
    lvl: 3,
    ch: 'messenger',
    ans: 'verify-elsewhere',
    slug: F,
    title: ['Messenger: vecchio compagno di scuola', 'Messenger: old schoolmate'],
    obs: [
      'Un vecchio compagno di classe, con cui non parli da anni, ti scrive: «Ciao! Sono in difficoltà con un pagamento, mi presti 200 € fino a lunedì?». L’account ha foto e amici in comune.',
      'An old classmate you have not spoken to in years writes: “Hi! I have a payment problem, can you lend me €200 until Monday?” The account has photos and mutual friends.'
    ],
    why: [
      'Un conoscente lontano che chiede denaro è un copione noto, ma persone reali attraversano difficoltà e ti contattano.',
      'A distant acquaintance asking for money is a known script, but real people do hit difficulties and contact you.'
    ],
    limit: [
      'Foto e amici in comune non provano l’identità: possono essere copiati.',
      'Photos and mutual friends do not prove identity: they can be copied.'
    ],
    re: [
      'Se un amico comune confermasse di averlo sentito, sarebbe un riscontro indipendente.',
      'If a mutual friend confirmed they had heard from him, that would be independent confirmation.'
    ],
    action: [
      'Prima di inviare denaro chiedi a un amico comune o proponi una telefonata.',
      'Before sending money, ask a mutual friend or propose a phone call.'
    ],
    act: 'verify',
    sender: {
      n: ['Davide M.', 'Davide M.'],
      num: 'Amicizia di 9 anni',
      saved: false,
      f: [
        ['12 amici in comune.', '12 mutual friends.'],
        ['Nessuna conversazione da anni.', 'No conversations in years.']
      ]
    },
    m: [
      [
        'them',
        'Ciao! Sono in difficoltà con un pagamento, mi presti 200 € fino a lunedì?',
        'Hi! I have a payment problem, can you lend me €200 until Monday?',
        '17:36'
      ]
    ],
    reply: ['Rispondere con un «sì» ti vincola.', 'Replying “yes” commits you.'],
    ctx: ['Non hai altri modi per sentirlo.', 'You have no other way to reach him.']
  },
  {
    lvl: 1,
    ch: 'telegram',
    ans: 'phishing',
    slug: J,
    title: ['Telegram: segnali di trading garantiti', 'Telegram: guaranteed trading signals'],
    obs: [
      'Un utente ti scrive su Telegram: «Entra nel mio gruppo, segnali di trading con +40% a settimana garantito. Posti limitati».',
      'A user writes on Telegram: “Join my group, trading signals with +40% a week guaranteed. Limited spots.”'
    ],
    why: [
      'Rendimenti garantiti molto alti, contatto non richiesto e scarsità di posti sono segnali tipici di truffa finanziaria.',
      'Very high guaranteed returns, unsolicited contact and scarcity are typical signals of a financial scam.'
    ],
    limit: [
      'Qualche profitto iniziale può essere mostrato per convincerti: non prova nulla.',
      'Some early profit may be shown to convince you: it proves nothing.'
    ],
    re: [
      'Nessun operatore regolamentato promette guadagni garantiti.',
      'No regulated operator promises guaranteed gains.'
    ],
    action: ['Non entrare nel gruppo, blocca e segnala l’utente.', 'Do not join the group, block and report the user.'],
    sender: {
      n: ['Trader Pro', 'Trader Pro'],
      num: '@trader_pro_signals',
      saved: false,
      f: [
        ['Account creato da poco.', 'Recently created account.'],
        ['Non hai interagito con lui.', 'You had no interaction with him.']
      ]
    },
    m: [
      [
        'them',
        'Entra nel mio gruppo: segnali di trading con +40% a settimana garantito. Posti limitati!',
        'Join my group: trading signals with +40% a week guaranteed. Limited spots!',
        '15:10'
      ]
    ],
    reply: [
      'Rispondere ti porta a un «consulente» che chiederà un deposito.',
      'Replying leads to an “advisor” who will ask for a deposit.'
    ],
    ctx: ['Non hai mai cercato consigli di investimento.', 'You never looked for investment advice.']
  },
  {
    lvl: 2,
    ch: 'telegram',
    ans: 'legitimate',
    slug: S,
    title: ['Telegram: canale del tuo corso universitario', 'Telegram: your university course channel'],
    obs: [
      'Il gruppo Telegram del corso, che hai trovato dal sito del dipartimento, annuncia lo spostamento della lezione di giovedì in aula B2. Nessun link.',
      'The course Telegram group, which you found from the department site, announces Thursday’s lecture moved to room B2. No link.'
    ],
    why: [
      'Il canale è stato raggiunto da una fonte ufficiale tua, l’annuncio è pratico e non chiede nulla.',
      'The channel was reached via an official source of your own, the notice is practical and asks nothing.'
    ],
    limit: [
      'Un annuncio in un gruppo non è comunicazione ufficiale: per una variazione importante, controlla il sito.',
      'A group announcement is not official communication: for an important change, check the site.'
    ],
    re: [
      'Se l’annuncio chiedesse di iscriverti a un altro canale tramite link, controlla prima sul sito.',
      'If the notice asked you to join another channel via a link, check the site first.'
    ],
    action: [
      'Annota l’aula e, per sicurezza, guarda l’orario sul sito del dipartimento.',
      'Note the room and, to be safe, check the timetable on the department site.'
    ],
    sender: {
      n: ['Amministratore corso', 'Course admin'],
      num: 'Gruppo del corso',
      saved: false,
      f: [['Il link al gruppo è nel sito del dipartimento.', 'The group link is on the department site.']]
    },
    group: { n: ['Corso Reti 2025', 'Networks 2025 course'], members: 142 },
    m: [
      [
        'them',
        'Giovedì la lezione si sposta in aula B2, stesso orario.',
        'On Thursday the lecture moves to room B2, same time.',
        '18:30'
      ]
    ],
    reply: ['Non serve rispondere.', 'No reply is needed.'],
    ctx: ['Il sito del dipartimento ti ha portato a questo gruppo.', 'The department site led you to this group.']
  },
  {
    lvl: 2,
    ch: 'telegram',
    ans: 'phishing',
    slug: W,
    title: ['Telegram: bot che «verifica il tuo account»', 'Telegram: a bot that “verifies your account”'],
    obs: [
      'Un bot con il nome del supporto Telegram ti scrive: «Il tuo account sarà eliminato. Verifica inviando il codice che ti arriverà».',
      'A bot named like Telegram support writes: “Your account will be deleted. Verify by sending the code you will receive.”'
    ],
    why: [
      'Telegram non chiede codici nelle chat: chi li chiede vuole accedere al tuo account.',
      'Telegram does not ask for codes in chats: whoever asks wants access to your account.'
    ],
    limit: [
      'Il nome «ufficiale» e il tono professionale non dimostrano l’origine.',
      'The “official” name and professional tone do not prove origin.'
    ],
    re: [
      'Se un avviso reale arrivasse dentro l’app, non chiederebbe mai di girare un codice.',
      'A real notice inside the app would never ask you to relay a code.'
    ],
    action: [
      'Non inviare codici, blocca il bot e attiva la verifica in due passaggi.',
      'Send no codes, block the bot and turn on two-step verification.'
    ],
    sender: {
      n: ['Telegram Supporto', 'Telegram Support'],
      num: '@tg_supporto_ufficiale_bot',
      saved: false,
      f: [['Nome simile al supporto, nome utente diverso.', 'Name similar to support, different username.']]
    },
    m: [
      [
        'them',
        'Il tuo account sarà eliminato entro 24 ore. Verifica inviando il codice che ti arriverà.',
        'Your account will be deleted within 24 hours. Verify by sending the code you will receive.',
        '22:05'
      ]
    ],
    reply: ['Inviare il codice darebbe accesso a chi scrive.', 'Sending the code would give access to the writer.'],
    ctx: ['L’app non mostra avvisi sul tuo account.', 'The app shows no notice about your account.']
  },
  {
    lvl: 3,
    ch: 'telegram',
    ans: 'verify-elsewhere',
    slug: J,
    title: ['Telegram: ricerca personale da un’agenzia', 'Telegram: recruiter from an agency'],
    obs: [
      'Una persona si presenta come recruiter di un’agenzia e ti propone un colloquio per un ruolo junior. Cita il tuo profilo professionale e fissa una chiamata. Non chiede denaro.',
      'A person introduces themselves as a recruiter at an agency and offers an interview for a junior role. They cite your professional profile and set a call. No money asked.'
    ],
    why: [
      'Il contatto è plausibile: i recruiter usano davvero i social, ma i truffatori imitano la stessa apertura prima di chiedere dati o soldi.',
      'The contact is plausible: recruiters do use social media, but scammers imitate the same opening before asking for data or money.'
    ],
    limit: [
      'Finora non c’è nulla di dannoso; non c’è nemmeno nulla che dimostri la loro identità.',
      'So far nothing is harmful; nothing proves their identity either.'
    ],
    re: [
      'Se l’agenzia confermasse il recruiter dal suo sito, saresti su un terreno più solido.',
      'If the agency confirmed the recruiter from its site, you would be on firmer ground.'
    ],
    action: [
      'Cerca l’agenzia e il recruiter sul sito ufficiale; non condividere documenti prima del colloquio.',
      'Look up the agency and recruiter on the official site; share no documents before the interview.'
    ],
    act: 'verify',
    sender: {
      n: ['Elena – Talent Agency', 'Elena – Talent Agency'],
      num: '@elena_talent',
      saved: false,
      f: [
        ['Account con foto professionale.', 'Account with a professional photo.'],
        ['Nessun contatto in comune.', 'No contacts in common.']
      ]
    },
    m: [
      [
        'them',
        'Buongiorno! Ho visto il tuo profilo: cerchiamo un profilo junior. Ti va una chiamata domani alle 11?',
        'Hello! I saw your profile: we are looking for a junior. Would a call tomorrow at 11 work?',
        '09:48'
      ]
    ],
    reply: [
      'Rispondere va bene, se non condividi dati sensibili.',
      'Replying is fine as long as you share no sensitive data.'
    ],
    ctx: ['Stai cercando lavoro e hai il profilo pubblico.', 'You are job hunting and your profile is public.']
  },
  {
    lvl: 3,
    ch: 'telegram',
    ans: 'phishing',
    slug: J,
    title: ['Telegram: guadagni dopo il primo prelievo', 'Telegram: gains after the first withdrawal'],
    obs: [
      'Un amico di una chat ti fa vedere un grafico: «Ho ricavato 800 € in tre giorni, ti aggiungo alla piattaforma». Dopo il primo piccolo prelievo ti chiedono 500 € di «tassa» per prelevare il resto.',
      'A chat friend shows a chart: “I made €800 in three days, I will add you to the platform.” After a first small withdrawal they ask for a €500 “tax” to withdraw the rest.'
    ],
    why: [
      'Il piccolo prelievo iniziale serve a farti fidare; la «tassa» da pagare per prelevare è il segnale decisivo.',
      'The small initial withdrawal builds trust; the “tax” to withdraw is the decisive signal.'
    ],
    limit: [
      'Il grafico e il saldo mostrati sono sulla loro piattaforma: non provano guadagni reali.',
      'The chart and balance shown are on their platform: they prove no real gains.'
    ],
    re: [
      'Nessuna piattaforma seria richiede di versare denaro per ritirare i tuoi fondi.',
      'No serious platform requires paying money to withdraw your funds.'
    ],
    action: [
      'Non versare altro, conserva le prove e segnala; non fidarti di «recuperi» offerti da terzi.',
      'Pay nothing more, keep the evidence and report; do not trust “recovery” offers from third parties.'
    ],
    sender: {
      n: ['Nico (chat investimenti)', 'Nico (investment chat)'],
      num: '@nico_invest',
      saved: false,
      f: [['Conosciuto in una chat un mese fa.', 'Met in a chat a month ago.']]
    },
    m: [
      [
        'them',
        'Ho ricavato 800 € in tre giorni. Ti aggiungo alla piattaforma?',
        'I made €800 in three days. Shall I add you to the platform?',
        '16:20'
      ],
      [
        'them',
        'Per prelevare il resto serve la tassa di 500 €, poi sblocchiamo tutto.',
        'To withdraw the rest the €500 tax is needed, then we unlock everything.',
        '16:58'
      ]
    ],
    reply: ['Pagare porta a nuove richieste di denaro.', 'Paying leads to further requests for money.'],
    ctx: ['Hai già versato 100 € all’inizio.', 'You already deposited €100 at the start.']
  },
  {
    lvl: 3,
    ch: 'sms',
    ans: 'verify-elsewhere',
    slug: D,
    title: ['SMS: avviso di autenticazione per il portale', 'SMS: sign-in notice for the portal'],
    obs: [
      'Ti arriva un SMS: «Hai effettuato un accesso da un nuovo dispositivo. Se non sei stato tu, apri il portale». Ricordi di aver cambiato telefono ieri.',
      'An SMS arrives: “You signed in from a new device. If it was not you, open the portal.” You remember changing phones yesterday.'
    ],
    why: [
      'Il cambio telefono rende l’avviso plausibile, ma gli avvisi di nuovo accesso sono anche un’esca classica.',
      'Changing phones makes the notice plausible, but new sign-in notices are also a classic lure.'
    ],
    limit: [
      'Non puoi stabilirlo dall’SMS: il testo è identico nei due casi.',
      'You cannot settle it from the SMS: the text is identical in both cases.'
    ],
    re: [
      'Se nell’app del portale, aperta da sola, vedessi un nuovo dispositivo, potresti riconoscerlo come tuo.',
      'If, in the portal’s app opened on its own, you saw a new device, you could recognise it as yours.'
    ],
    action: [
      'Non usare il link: apri l’app o il sito digitato a mano e controlla i dispositivi collegati.',
      'Do not use the link: open the app or the hand-typed site and check connected devices.'
    ],
    act: 'verify',
    sender: {
      n: ['Portale', 'Portal'],
      num: 'PortaleSicuro',
      saved: false,
      f: [['Mittente alfanumerico.', 'Alphanumeric sender.']]
    },
    m: [
      [
        'them',
        'Nuovo accesso da un dispositivo. Se non sei stato tu, apri il portale:',
        'New sign-in from a device. If it was not you, open the portal:',
        '07:55',
        'https://brevi.example/p2Xd'
      ]
    ],
    reply: ['Non serve rispondere.', 'No reply is needed.'],
    ctx: ['Hai cambiato telefono ieri.', 'You changed phones yesterday.']
  }
];

export const CHAT_ROWS = CASES.map(row);

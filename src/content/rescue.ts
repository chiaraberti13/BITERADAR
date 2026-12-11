import { bi, type Localized } from '../types';

/** "I already clicked": what the person did, mapped to ordered first steps. Generic guidance, never a verdict. */
export type RescueAction = 'opened' | 'password' | 'code' | 'card' | 'paid' | 'file' | 'remote';
export type RescueContext = 'private' | 'work';

export interface RescueAnswer {
  id: RescueAction;
  label: Localized;
  /** Lower first: what can still cause damage while the person reads comes before what is already done. */
  urgency: number;
  steps: Localized[];
}

export const RESCUE_ANSWERS: readonly RescueAnswer[] = [
  {
    id: 'remote',
    urgency: 1,
    label: bi(
      'Ho lasciato controllare il mio dispositivo da qualcuno a distanza',
      'I let someone control my device remotely'
    ),
    steps: [
      bi(
        'Interrompi subito la connessione: chiudi il programma di accesso remoto e spegni Wi‑Fi o stacca il cavo di rete.',
        'Cut the connection now: close the remote-access program and turn off Wi‑Fi or unplug the network cable.'
      ),
      bi(
        'Da un altro dispositivo non toccato cambia le password di posta, banca e dei servizi importanti.',
        'From a different, untouched device change the passwords of your email, bank and key services.'
      ),
      bi(
        'Se hai aperto l’home banking mentre l’altra persona vedeva lo schermo, chiama la banca al numero ufficiale e dillo.',
        'If you opened online banking while the other person could see your screen, call the bank on its official number and say so.'
      ),
      bi(
        'Il dispositivo va controllato o ripristinato prima di rifidarsi: chiedi aiuto a una persona esperta o all’assistenza ufficiale.',
        'The device needs checking or resetting before you trust it again: ask a knowledgeable person or the official support.'
      )
    ]
  },
  {
    id: 'file',
    urgency: 2,
    label: bi(
      'Ho aperto un file o installato un’app che mi è arrivata',
      'I opened a file or installed an app I was sent'
    ),
    steps: [
      bi(
        'Disconnetti il dispositivo dalla rete e non aprire altri file di quel messaggio.',
        'Disconnect the device from the network and do not open any other file from that message.'
      ),
      bi(
        'Se è un’app, disinstallala dalle impostazioni; se non la vedi o non si lascia rimuovere, considera il dispositivo da controllare.',
        'If it is an app, uninstall it from settings; if you cannot see it or cannot remove it, treat the device as needing a check.'
      ),
      bi(
        'Fai una scansione con la protezione del sistema e controlla gli accessi ai tuoi account da un altro dispositivo.',
        'Run a scan with the system’s protection and check your accounts’ sign-ins from another device.'
      )
    ]
  },
  {
    id: 'password',
    urgency: 3,
    label: bi(
      'Ho scritto la password (o il nome utente) in una pagina che poi sembrava falsa',
      'I typed my password (or username) into a page that now looks fake'
    ),
    steps: [
      bi(
        'Cambia subito la password dal sito o dall’app ufficiale, non dal link ricevuto. Meglio da un dispositivo di cui ti fidi.',
        'Change the password straight away from the official site or app, not from the link you received. Preferably from a device you trust.'
      ),
      bi(
        'Se usi la stessa password altrove, cambiala anche lì: chi l’ha ottenuta la proverà su altri servizi.',
        'If you use the same password elsewhere, change it there too: whoever got it will try it on other services.'
      ),
      bi(
        'Chiudi tutte le sessioni aperte (“esci da tutti i dispositivi”) e attiva la verifica in due passaggi.',
        'Sign out everywhere (“sign out of all devices”) and turn on two-step verification.'
      ),
      bi(
        'Nella posta controlla regole di inoltro o messaggi inviati che non riconosci.',
        'In your mailbox, look for forwarding rules or sent messages you do not recognise.'
      )
    ]
  },
  {
    id: 'code',
    urgency: 4,
    label: bi(
      'Ho dato a qualcuno un codice ricevuto per SMS, app o chiamata',
      'I gave someone a code I received by text, app or call'
    ),
    steps: [
      bi(
        'Un codice dato a chi lo chiede serve spesso ad accedere al tuo account o ad autorizzare un pagamento: trattalo come un accesso già concesso.',
        'A code handed to someone who asks for it is often used to get into your account or approve a payment: treat it as access already granted.'
      ),
      bi(
        'Cambia la password del servizio a cui il codice si riferiva e chiudi le sessioni aperte.',
        'Change the password of the service the code belonged to and close open sessions.'
      ),
      bi(
        'Se il codice riguardava la banca o una carta, chiama subito la banca al numero ufficiale.',
        'If the code concerned your bank or a card, call the bank straight away on its official number.'
      )
    ]
  },
  {
    id: 'card',
    urgency: 5,
    label: bi('Ho inserito i dati della carta o dell’home banking', 'I entered my card or online-banking details'),
    steps: [
      bi(
        'Chiama la banca o l’emittente dal numero sul retro della carta o dall’app ufficiale, non da quello nel messaggio, e fai bloccare la carta.',
        'Call your bank or issuer on the number on the back of the card or in the official app, not the one in the message, and have the card blocked.'
      ),
      bi(
        'Controlla i movimenti recenti e contesta quelli che non riconosci: più presto lo fai, più opzioni hai.',
        'Check recent transactions and dispute the ones you do not recognise: the sooner, the more options you have.'
      ),
      bi(
        'Diffida di chi ti richiama “per rimborsarti”: è un secondo tentativo molto comune.',
        'Be wary of anyone who calls “to refund you”: it is a very common second attempt.'
      )
    ]
  },
  {
    id: 'paid',
    urgency: 6,
    label: bi('Ho già fatto un pagamento o un bonifico', 'I already made a payment or transfer'),
    steps: [
      bi(
        'Contatta subito la banca e chiedi se il pagamento si può bloccare o richiamare: le prime ore contano molto.',
        'Contact your bank immediately and ask whether the payment can be stopped or recalled: the first hours matter a lot.'
      ),
      bi(
        'Conserva prove: messaggi, schermate, ricevute, numeri e IBAN. Non cancellare nulla.',
        'Keep evidence: messages, screenshots, receipts, numbers and IBANs. Delete nothing.'
      ),
      bi(
        'Valuta la denuncia alle autorità competenti (in Italia la Polizia Postale). Non pagare servizi che promettono di “recuperare i soldi”.',
        'Consider reporting to the competent authorities (in Italy the Polizia Postale). Do not pay services that promise to “recover the money”.'
      )
    ]
  },
  {
    id: 'opened',
    urgency: 7,
    label: bi(
      'Ho solo aperto il link o la pagina, senza inserire nulla',
      'I only opened the link or page, without entering anything'
    ),
    steps: [
      bi(
        'Chiudi la pagina e non reinserire nulla. Il rischio è più basso, ma non è zero.',
        'Close the page and do not enter anything. The risk is lower, but it is not zero.'
      ),
      bi(
        'Se è partito un download, non aprirlo: eliminalo. Tieni aggiornato il dispositivo.',
        'If a download started, do not open it: delete it. Keep the device up to date.'
      ),
      bi(
        'Nei giorni seguenti osserva comportamenti strani (accessi, notifiche, messaggi che non hai inviato).',
        'Over the following days watch for odd behaviour (sign-ins, notifications, messages you did not send).'
      )
    ]
  }
];

export const RESCUE_WORK: readonly Localized[] = [
  bi(
    'Avvisa subito l’IT o il responsabile sicurezza, prima di provare a sistemare da solo: segnalare in fretta è un comportamento corretto.',
    'Tell IT or the security lead straight away, before trying to fix it yourself: reporting quickly is the right behaviour.'
  ),
  bi(
    'Non spegnere né ripulire il dispositivo se non te lo chiedono: potrebbe servire a capire che cosa è successo.',
    'Do not switch off or wipe the device unless asked: it may be needed to work out what happened.'
  )
];

export const RESCUE_ALWAYS: readonly Localized[] = [
  bi(
    'Non rispondere ad altri messaggi di quella persona e non seguire altri link che ti manda.',
    'Do not reply to further messages from that person and do not follow any other link they send.'
  ),
  bi(
    'Se un tuo account è stato usato, avvisa i contatti: potrebbero ricevere messaggi a tuo nome.',
    'If an account of yours was used, warn your contacts: they may receive messages in your name.'
  )
];

export interface RescuePlan {
  order: RescueAction[];
  steps: Localized[];
  work: readonly Localized[];
  always: readonly Localized[];
}

/** Ordered plan for what the person says they did; the same step is never repeated. */
export function rescuePlan(picked: readonly RescueAction[], context: RescueContext): RescuePlan {
  const chosen = RESCUE_ANSWERS.filter((a) => picked.includes(a.id)).sort((a, b) => a.urgency - b.urgency);
  const seen = new Set<string>();
  const steps: Localized[] = [];
  for (const a of chosen)
    for (const s of a.steps)
      if (!seen.has(s.en)) {
        seen.add(s.en);
        steps.push(s);
      }
  return {
    order: chosen.map((a) => a.id),
    steps,
    work: context === 'work' ? RESCUE_WORK : [],
    always: chosen.length ? RESCUE_ALWAYS : []
  };
}

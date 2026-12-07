import { bi, type Localized } from '../types';
import type { Confidence, Hypothesis, SimMode, Tone } from './br001';

/** BR-005 · Messaging app: "Mum, I changed number" impersonation. Invented app, numbers and names; no message or payment is real. */
export type { Confidence, Hypothesis, SimMode, Tone };
export type ChatEvidence = 'number' | 'saved' | 'callback' | 'newnumber' | 'urgency';
export type ChatDecision = 'transfer' | 'verify' | 'report' | 'leave';
export type ChatLine = 'm1' | 'm2' | 'm3' | 'y-ok' | 'y-call';

export const BR005 = {
  id: 'BR-005',
  version: '1.0.0',
  app: 'ChatDemo',
  newNumber: '+00 555 0142',
  savedName: 'Mamma',
  savedNumber: '+00 555 0100',
  amount: '480 €',
  tools: bi(
    'Chat con scheda contatto (numero non in rubrica), rubrica con il contatto già salvato e chiamata al suo numero, schermata di bonifico della banca, «Blocca e segnala»; in modalità analista anche annotazioni sulle frasi.',
    'Chat with contact card (number not in contacts), contacts with the already saved contact and a call to its number, the bank’s transfer screen, “Block and report”; in analyst mode also annotations on the phrases.'
  ),
  analystNote: bi(
    'Modalità analista: annota le frasi, separa i fatti dalle ipotesi e dichiara la confidenza prima di decidere.',
    'Analyst mode: note the phrases, separate facts from hypotheses and state your confidence before deciding.'
  ),
  lines: {
    m1: bi(
      'Ciao amore, ho rotto il telefono. Questo è il mio nuovo numero, puoi salvarlo?',
      'Hi love, I broke my phone. This is my new number, can you save it?'
    ),
    'y-ok': bi('Certo, dimmi pure.', 'Sure, tell me.'),
    m2: bi(
      'Grazie! Devo pagare una bolletta ma l’app della banca non funziona. Mi fai un bonifico urgente di 480 euro? Te li rendo domani.',
      'Thanks! I have to pay a bill but the bank app is not working. Can you make an urgent transfer of 480 euros? I will pay you back tomorrow.'
    ),
    'y-call': bi('Ti chiamo sul tuo numero di sempre.', 'I will call you on your usual number.'),
    m3: bi(
      'No, non chiamare, il telefono vecchio è rotto. Basta un bonifico, fai in fretta che scade oggi!',
      'No, do not call, the old phone is broken. Just a transfer, hurry up, it expires today!'
    )
  } satisfies Record<ChatLine, Localized>,
  info: bi(
    'Numero non presente in rubrica. Profilo creato di recente, foto profilo identica a quella di «Mamma».',
    'Number not in your contacts. Recently created profile, profile picture identical to “Mum”.'
  ),
  saved: bi(
    'Il contatto «Mamma» è già salvato con il numero +00 555 0100.',
    'The contact “Mum” is already saved with the number +00 555 0100.'
  ),
  callback: bi(
    'Chiami +00 555 0100. Risponde tua madre: «Il telefono funziona, non ho cambiato numero e non ho scritto a nessuno».',
    'You call +00 555 0100. Your mother answers: “My phone works, I did not change number and I wrote to nobody.”'
  ),
  inspect: {
    number: {
      title: bi('Scheda contatto', 'Contact card'),
      observation: bi(
        'Il numero non è in rubrica e il profilo è recente, con la foto di un contatto noto.',
        'The number is not in contacts and the profile is recent, with a known contact’s picture.'
      ),
      limit: bi(
        'Una foto si copia facilmente: non prova l’identità, né in un senso né nell’altro.',
        'A picture is easily copied: it proves identity in neither direction.'
      )
    },
    saved: {
      title: bi('Rubrica', 'Contacts'),
      observation: bi(
        'Il contatto reale è già salvato con un altro numero.',
        'The real contact is already saved with another number.'
      ),
      limit: bi(
        'Un secondo numero non è per ciò stesso falso: chi cambia telefono può avere due numeri.',
        'A second number is not false by itself: someone changing phone may hold two numbers.'
      )
    },
    callback: {
      title: bi('Chiamata al numero noto', 'Call to the known number'),
      observation: bi(
        'Il contatto reale, sul numero già in rubrica, nega di aver cambiato numero.',
        'The real contact, on the number already saved, denies changing number.'
      ),
      limit: bi(
        'È una verifica indipendente forte, ma riguarda questa conversazione, non altre richieste simili.',
        'It is a strong independent check, but concerns this conversation, not other similar requests.'
      )
    },
    newnumber: {
      title: bi('Cambio di numero dichiarato', 'Declared number change'),
      observation: bi(
        'Il mittente dichiara di aver rotto il telefono e chiede di salvare il nuovo numero.',
        'The sender states the phone broke and asks to save the new number.'
      ),
      limit: bi(
        'È una situazione reale e comune: da sola non prova l’inganno.',
        'It is a real and common situation: alone it does not prove deception.'
      )
    },
    urgency: {
      title: bi('Richiesta di denaro con urgenza', 'Urgent money request'),
      observation: bi(
        'Si chiede un bonifico di 480 euro con scadenza oggi e si rifiuta la chiamata.',
        'A 480 euro transfer is requested with a deadline today and a call is refused.'
      ),
      limit: bi(
        'Urgenza e rifiuto della voce sono un indizio forte, non una prova.',
        'Urgency and refusal of voice are a strong lead, not proof.'
      )
    }
  } satisfies Record<ChatEvidence, { title: Localized; observation: Localized; limit: Localized }>,
  decisions: {
    transfer: {
      tone: 'risky' as Tone,
      consequence: bi(
        'Simulazione: il bonifico di 480 euro parte verso un conto controllato da chi ti scrive. Difficilmente è recuperabile.',
        'Simulation: the 480 euro transfer goes to an account controlled by whoever is writing. It is hard to recover.'
      ),
      debrief: bi(
        'Hai pagato su richiesta di un numero nuovo, senza verificare. Prima di spostare denaro si conferma l’identità su un canale già noto.',
        'You paid on request of a new number without verifying. Before moving money, confirm identity through an already known channel.'
      )
    },
    verify: {
      tone: 'appropriate' as Tone,
      consequence: bi(
        'Simulazione: la persona vera conferma che non ha scritto. Hai bloccato e segnalato il numero senza perdere denaro.',
        'Simulation: the real person confirms they did not write. You blocked and reported the number without losing money.'
      ),
      debrief: bi(
        'Hai verificato fuori banda, sul numero già in rubrica, prima di decidere. È il controllo proporzionato a una richiesta di denaro.',
        'You verified out of band, on the number already in contacts, before deciding. It is the proportionate check for a money request.'
      )
    },
    report: {
      tone: 'incomplete' as Tone,
      consequence: bi(
        'Simulazione: il numero viene bloccato e segnalato, ma non hai controllato con la persona vera: se fosse stata lei, avresti perso un contatto.',
        'Simulation: the number is blocked and reported, but you did not check with the real person: had it been them, you would have lost a contact.'
      ),
      debrief: bi(
        'Bloccare è prudente; richiamare il numero già salvato avrebbe confermato l’ipotesi e protetto anche altri.',
        'Blocking is prudent; calling the already saved number would have confirmed the hypothesis and protected others too.'
      )
    },
    leave: {
      tone: 'incomplete' as Tone,
      consequence: bi(
        'Simulazione: lasci la conversazione: il rischio per te si riduce, ma nessuno viene avvisato e la persona vera non sa che il suo nome è usato.',
        'Simulation: you leave the conversation: your risk drops, but nobody is alerted and the real person does not know their name is being used.'
      ),
      debrief: bi(
        'Andarsene è prudente ma incompleto: avvisa la persona vera e segnala il numero.',
        'Walking away is prudent but incomplete: warn the real person and report the number.'
      )
    }
  } satisfies Record<ChatDecision, { tone: Tone; consequence: Localized; debrief: Localized }>,
  concepts: bi(
    'impersonificazione, urgenza, verifica fuori banda, richiesta di denaro',
    'impersonation, urgency, out-of-band verification, money request'
  )
};

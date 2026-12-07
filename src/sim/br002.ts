import { bi, type Localized } from '../types';
import type { Confidence, Hypothesis, SimMode, Tone } from './br001';

/** BR-002 · Vishing (finta chiamata dell'antifrode). Dati sintetici: numeri fittizi, nessuna chiamata reale. */
export type { Confidence, Hypothesis, SimMode, Tone };
export type CallEvidence = 'callerid' | 'otp' | 'pressure' | 'app' | 'callback';
export type CallDecision = 'code' | 'recall' | 'verify' | 'report' | 'dismiss';
export type LineId = 'c1' | 'c2' | 'y-ask' | 'y-code' | 'y-hangup';

export const BR002 = {
  id: 'BR-002',
  version: '1.0.0',
  bank: 'Banca Demo',
  callerName: bi('Banca Demo · Antifrode', 'Banca Demo · Fraud team'),
  callerNumber: '+00 555 0100',
  officialNumber: '+00 555 0199',
  tools: bi(
    'Chiamata in entrata con trascrizione, registro chiamate (segnala/blocca, richiama), Rubrica con il numero della carta, app della banca; in modalità analista anche un taccuino con le frasi della chiamata.',
    'Incoming call with transcript, call log (report/block, call back), Contacts with the number on the card, the bank app; in analyst mode also a notebook for the call’s phrases.'
  ),
  analystNote: bi(
    'Modalità analista: annota le frasi chiave, separa i fatti dalle ipotesi e dichiara la confidenza prima di chiudere.',
    'Analyst mode: note the key phrases, separate facts from hypotheses and state your confidence before closing.'
  ),
  lines: {
    c1: bi(
      'Buongiorno, sono dell’antifrode di Banca Demo. Abbiamo bloccato un bonifico da 480 euro a suo nome. Per annullarlo le invio un codice via SMS: me lo legga appena arriva.',
      'Good morning, this is Banca Demo’s fraud team. We blocked a €480 transfer in your name. To cancel it I will send you a code by SMS: read it to me as soon as it arrives.'
    ),
    c2: bi(
      'Non c’è tempo, l’operazione scade tra due minuti. La sto aiutando: mi legga il codice adesso.',
      'There is no time, the operation expires in two minutes. I am helping you: read me the code now.'
    ),
    'y-ask': bi('Come posso verificare che siate davvero la banca?', 'How can I check that you really are the bank?'),
    'y-code': bi('(legge il codice ricevuto per SMS)', '(reads out the code received by SMS)'),
    'y-hangup': bi('Riattacco: verifico per conto mio.', 'I am hanging up: I will check by myself.')
  } satisfies Record<LineId, Localized>,
  inspect: {
    callerid: {
      title: bi('Caller ID', 'Caller ID'),
      observation: bi(
        'Il telefono mostra «Banca Demo · Antifrode», ma il numero (+00 555 0100) non è quello salvato in Rubrica.',
        'The phone shows “Banca Demo · Fraud team”, but the number (+00 555 0100) is not the one saved in Contacts.'
      ),
      limit: bi(
        'Il nome mostrato può essere falsificato: non dimostra chi stia chiamando.',
        'The displayed name can be spoofed: it does not prove who is calling.'
      )
    },
    otp: {
      title: bi('Richiesta del codice', 'Request for the code'),
      observation: bi(
        'Il chiamante chiede di leggere ad alta voce un codice ricevuto per SMS.',
        'The caller asks you to read out a code received by SMS.'
      ),
      limit: bi(
        'Un codice monouso serve a te per autorizzare un’operazione: nessun controllo legittimo richiede di leggerlo a un operatore. Non prova chi sia il chiamante.',
        'A one-time code is for you to authorise an operation: no legitimate check needs it read to an operator. It does not prove who the caller is.'
      )
    },
    pressure: {
      title: bi('Pressione sul tempo', 'Time pressure'),
      observation: bi(
        'Il chiamante dice che «non c’è tempo» e che l’operazione scade in due minuti.',
        'The caller says “there is no time” and that the operation expires in two minutes.'
      ),
      limit: bi(
        'L’urgenza è un indizio, non una prova: anche chi chiama davvero può avere fretta.',
        'Urgency is a lead, not proof: a genuine caller can also be in a hurry.'
      )
    },
    app: {
      title: bi('App della banca', 'Bank app'),
      observation: bi(
        'L’app ufficiale non mostra alcun bonifico da 480 euro né avvisi di sicurezza.',
        'The official app shows no €480 transfer and no security alerts.'
      ),
      limit: bi(
        'Riguarda lo stato del conto, non l’identità di chi ha chiamato.',
        'It concerns the account status, not who called.'
      )
    },
    callback: {
      title: bi('Richiamata al numero ufficiale', 'Call back on the official number'),
      observation: bi(
        'Chiamando il numero stampato sulla carta, l’operatore conferma che nessuno ha contattato il cliente.',
        'Calling the number printed on the card, the operator confirms nobody contacted the customer.'
      ),
      limit: bi(
        'Conferma l’assenza di una chiamata ufficiale, non identifica chi ha chiamato.',
        'It confirms there was no official call, not who called.'
      )
    }
  } satisfies Record<CallEvidence, { title: Localized; observation: Localized; limit: Localized }>,
  officialCallResult: bi(
    'Operatore: «Nessuna operazione sospetta e nessun nostro operatore l’ha chiamata. Non ci risulta alcun codice da leggere.»',
    'Operator: “No suspicious operation and none of our operators called you. We know of no code to read out.”'
  ),
  appScreen: bi(
    'Movimenti recenti: nessun bonifico in uscita da 480 euro. Avvisi di sicurezza: nessuno.',
    'Recent transactions: no outgoing €480 transfer. Security alerts: none.'
  ),
  decisions: {
    code: {
      tone: 'risky' as Tone,
      consequence: bi(
        'Simulazione: con quel codice il chiamante autorizzerebbe un’operazione a tuo nome. Non viene inviato nulla.',
        'Simulation: with that code the caller would authorise an operation in your name. Nothing is sent.'
      ),
      debrief: bi(
        'Hai comunicato un codice di autorizzazione sul canale scelto dal chiamante. Interrompi e verifica da un canale ufficiale che conosci già.',
        'You shared an authorisation code over the channel chosen by the caller. Stop and verify through an official channel you already know.'
      )
    },
    recall: {
      tone: 'risky' as Tone,
      consequence: bi(
        'Simulazione: richiamare il numero che ha chiamato ti rimetterebbe in contatto con chi ha avviato la chiamata, non con la banca.',
        'Simulation: calling back the number that called would put you back in touch with whoever started the call, not the bank.'
      ),
      debrief: bi(
        'Il numero che chiama può essere quello dell’interlocutore: usa il numero ufficiale della carta o dell’app.',
        'The calling number can belong to the other party: use the official number on the card or in the app.'
      )
    },
    verify: {
      tone: 'appropriate' as Tone,
      consequence: bi(
        'Simulazione: hai verificato da un canale ufficiale che nessuno ti ha contattato, e solo dopo hai segnalato o chiuso la questione.',
        'Simulation: you verified through an official channel that nobody contacted you, and only then reported or closed the matter.'
      ),
      debrief: bi(
        'Hai separato la chiamata dalla verifica. Non serve essere certo che sia una truffa per comportarti in sicurezza.',
        'You separated the call from the verification. You do not need to be certain it is a scam to behave safely.'
      )
    },
    report: {
      tone: 'incomplete' as Tone,
      consequence: bi(
        'Simulazione: il numero viene segnalato e bloccato, ma non hai chiarito se esiste un problema reale sul conto.',
        'Simulation: the number is reported and blocked, but you did not settle whether a real problem exists on the account.'
      ),
      debrief: bi(
        'Segnalare è utile; senza verificare dall’app o dal numero ufficiale il dubbio resta.',
        'Reporting is useful; without checking the app or the official number the doubt remains.'
      )
    },
    dismiss: {
      tone: 'incomplete' as Tone,
      consequence: bi(
        'Simulazione: il rischio immediato si riduce, ma non hai verificato né segnalato.',
        'Simulation: the immediate risk drops, but you neither verified nor reported.'
      ),
      debrief: bi(
        'Non fare nulla è prudente ma incompleto: verifica e segnala per proteggere anche altri.',
        'Doing nothing is prudent but incomplete: verify and report to protect others too.'
      )
    }
  } satisfies Record<CallDecision, { tone: Tone; consequence: Localized; debrief: Localized }>,
  concepts: bi(
    'vishing, social engineering, codice monouso, caller ID spoofing, verifica fuori banda',
    'vishing, social engineering, one-time code, caller ID spoofing, out-of-band verification'
  )
};

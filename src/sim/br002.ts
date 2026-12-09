import { bi, type Localized } from '../types';
import type { Confidence, Hypothesis, SimMode, Tone } from './br001';

/** BR-002 · Vishing (finta chiamata dell'antifrode). Dati sintetici: numeri fittizi, nessuna chiamata reale. */
export type { Confidence, Hypothesis, SimMode, Tone };
export type CallEvidence = 'callerid' | 'otp' | 'pressure' | 'app' | 'callback';
export type CallDecision = 'code' | 'recall' | 'verify' | 'report' | 'dismiss' | 'reject';
/** The same call can be a vishing attempt or a genuine call from the bank's fraud team. */
export type CallVariant = 'fraud' | 'genuine';
type FraudDecision = Exclude<CallDecision, 'reject'>;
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
  } satisfies Record<FraudDecision, { tone: Tone; consequence: Localized; debrief: Localized }>,
  /** Genuine twin: the bank really calls about a pending transfer, asks for no code and invites you to verify. */
  genuine: {
    callerNumber: '+00 555 0199',
    lines: {
      c1: bi(
        'Buongiorno, sono dell’antifrode di Banca Demo. Risulta un bonifico da 480 euro in attesa verso un beneficiario nuovo. Le ho inviato una notifica: apra la sua app e lo confermi o lo rifiuti da lì. Non le chiederò codici né PIN.',
        'Good morning, this is Banca Demo’s fraud team. A €480 transfer to a new beneficiary is pending. I sent you a notification: open your app and confirm or reject it from there. I will not ask you for codes or PINs.'
      ),
      c2: bi(
        'Certamente, faccia pure: apra l’app o richiami il numero sul retro della carta. Il bonifico resta in attesa per un’ora.',
        'Of course, go ahead: open the app or call the number on the back of your card. The transfer stays on hold for one hour.'
      ),
      'y-ask': bi('Come posso verificare che siate davvero la banca?', 'How can I check that you really are the bank?'),
      'y-code': bi('(fornisce ciò che il chiamante chiede)', '(provides what the caller asks for)'),
      'y-hangup': bi('Riattacco: verifico per conto mio.', 'I am hanging up: I will check by myself.')
    } satisfies Record<LineId, Localized>,
    inspect: {
      callerid: {
        title: bi('Caller ID', 'Caller ID'),
        observation: bi(
          'Il telefono mostra «Banca Demo · Antifrode» e il numero (+00 555 0199) coincide con quello salvato in Rubrica.',
          'The phone shows “Banca Demo · Fraud team” and the number (+00 555 0199) matches the one saved in Contacts.'
        ),
        limit: bi(
          'Il numero mostrato può essere falsificato: la corrispondenza è un buon indizio, non una prova.',
          'The displayed number can be spoofed: a match is a good lead, not proof.'
        )
      },
      otp: {
        title: bi('Richieste del chiamante', 'Caller’s requests'),
        observation: bi(
          'Il chiamante non chiede codici né PIN e invita a confermare o rifiutare dall’app.',
          'The caller asks for no codes or PINs and invites you to confirm or reject from the app.'
        ),
        limit: bi(
          'Non chiedere codici è coerente con una chiamata ufficiale, ma un truffatore potrebbe cambiare tattica più avanti.',
          'Asking for no codes is consistent with an official call, but a scammer could change tactic later.'
        )
      },
      pressure: {
        title: bi('Tempi concessi', 'Time allowed'),
        observation: bi(
          'Il chiamante concede tempo e invita a verificare con l’app o con il numero della carta.',
          'The caller allows time and invites you to verify with the app or the number on the card.'
        ),
        limit: bi(
          'Accettare la verifica è un buon segnale, non una prova.',
          'Accepting verification is a good sign, not proof.'
        )
      },
      app: {
        title: bi('App della banca', 'Bank app'),
        observation: bi(
          'L’app ufficiale mostra un avviso: bonifico da 480 euro in attesa di conferma o rifiuto.',
          'The official app shows an alert: a €480 transfer pending confirmation or rejection.'
        ),
        limit: bi(
          'Conferma che esiste un’operazione in attesa, non l’identità di chi ha chiamato.',
          'It confirms a pending operation exists, not who called.'
        )
      },
      callback: {
        title: bi('Richiamata al numero ufficiale', 'Call back on the official number'),
        observation: bi(
          'Chiamando il numero stampato sulla carta, l’operatore conferma l’avviso e la chiamata dell’antifrode.',
          'Calling the number printed on the card, the operator confirms the alert and the fraud team’s call.'
        ),
        limit: bi(
          'Conferma la chiamata ufficiale; l’azione sul bonifico si fa nell’app.',
          'It confirms the official call; the action on the transfer is taken in the app.'
        )
      }
    },
    officialCallResult: bi(
      'Operatore: «Sì, c’è un avviso su un bonifico da 480 euro in attesa e il nostro antifrode l’ha contattata. Non le chiederemo mai codici: può rifiutare l’operazione dall’app.»',
      'Operator: “Yes, there is an alert on a pending €480 transfer and our fraud team contacted you. We will never ask for codes: you can reject the operation in the app.”'
    ),
    appScreen: bi(
      'Avvisi di sicurezza: 1. Bonifico da 480 euro verso un beneficiario nuovo, in attesa di conferma o rifiuto.',
      'Security alerts: 1. A €480 transfer to a new beneficiary, pending confirmation or rejection.'
    ),
    decisions: {
      reject: {
        tone: 'appropriate' as Tone,
        consequence: bi(
          'Simulazione: dopo aver controllato da un canale tuo, rifiuti il bonifico dall’app. L’operazione è annullata e la chiamata era autentica.',
          'Simulation: after checking through a channel of your own, you reject the transfer in the app. The operation is cancelled and the call was genuine.'
        ),
        debrief: bi(
          'Questa volta la chiamata era davvero della banca. Il metodo è lo stesso: verificare dal tuo canale e agire solo lì, mai su richiesta di chi chiama.',
          'This time the call really was the bank’s. The method is the same: verify through your channel and act only there, never at the caller’s request.'
        )
      },
      code: {
        tone: 'risky' as Tone,
        consequence: bi(
          'Simulazione: fornisci al telefono ciò che ti viene chiesto senza averlo verificato. Anche con una chiamata autentica, i dati si danno solo nell’app o in filiale.',
          'Simulation: you give the caller what is asked without verifying. Even on a genuine call, data is given only in the app or at a branch.'
        ),
        debrief: bi(
          'Qui il chiamante era onesto, ma non potevi saperlo: la regola «nessun dato al telefono» protegge nel caso contrario.',
          'The caller was honest here, but you could not know: the rule “no data over the phone” protects in the opposite case.'
        )
      },
      recall: {
        tone: 'incomplete' as Tone,
        consequence: bi(
          'Simulazione: richiami il numero che ti ha chiamato. Questa volta risponde la banca, ma il metodo non è affidabile: il numero può essere falsificato.',
          'Simulation: you call back the number that called. This time the bank answers, but the method is unreliable: the number can be spoofed.'
        ),
        debrief: bi(
          'Esito buono, metodo non buono: usa il numero sulla carta o l’app, non quello che ha chiamato.',
          'Good outcome, not a good method: use the number on the card or the app, not the one that called.'
        )
      },
      report: {
        tone: 'incomplete' as Tone,
        consequence: bi(
          'Simulazione: segnali e blocchi il numero dell’antifrode. Il bonifico resta in attesa e scade senza che tu l’abbia rifiutato.',
          'Simulation: you report and block the fraud team’s number. The transfer stays pending and expires without you rejecting it.'
        ),
        debrief: bi(
          'Bloccare una chiamata autentica ti lascia senza l’avviso. Prima verifica: l’app mostrava l’operazione in attesa.',
          'Blocking a genuine call leaves you without the warning. Verify first: the app showed the pending operation.'
        )
      },
      dismiss: {
        tone: 'incomplete' as Tone,
        consequence: bi(
          'Simulazione: lasci perdere. L’operazione in attesa non viene gestita e potrebbe essere eseguita.',
          'Simulation: you let it go. The pending operation is not handled and could be executed.'
        ),
        debrief: bi(
          'Ignorare una chiamata che può essere autentica ha un costo: verifica dall’app e agisci lì.',
          'Ignoring a call that may be genuine has a cost: verify in the app and act there.'
        )
      }
    }
  },
  concepts: bi(
    'vishing, social engineering, codice monouso, caller ID spoofing, verifica fuori banda',
    'vishing, social engineering, one-time code, caller ID spoofing, out-of-band verification'
  )
};

export const callScene = (variant: CallVariant) => (variant === 'genuine' ? BR002.genuine : BR002);

export function callDecisionText(variant: CallVariant, decision: CallDecision) {
  if (variant === 'genuine') return BR002.genuine.decisions[decision as Exclude<CallDecision, 'verify'>];
  return BR002.decisions[decision as FraudDecision];
}

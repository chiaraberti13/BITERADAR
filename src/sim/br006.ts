import { bi, type Localized } from '../types';
import type { Confidence, Hypothesis, SimMode, Tone } from './br001';

/** BR-006 · QR code on a parking meter (quishing). Invented city, app and domains; no link is ever opened. */
export type { Confidence, Hypothesis, SimMode, Tone };
export type QrEvidence = 'sticker' | 'sign' | 'url' | 'age';
export type QrDecision = 'open' | 'official' | 'verify' | 'report' | 'leave' | 'proceed';
/** The same scene can be a fraud or the city's genuine QR: the signals differ, the safe method does not. */
export type QrVariant = 'fraud' | 'genuine';

export const BR006 = {
  id: 'BR-006',
  version: '1.0.0',
  city: 'Comune di Esempia',
  app: 'EsemPark',
  officialHost: 'esempark.example',
  qrHost: 'parcheggio-pagamenti-demo.example',
  tools: bi(
    'Parcometro con adesivo, lettore QR della fotocamera con anteprima dell’indirizzo, cartello ufficiale, app ufficiale del Comune, segnalazione; in modalità analista anche l’età del dominio (simulata).',
    'Parking meter with a sticker, the camera’s QR reader with address preview, official signage, the city’s official app, reporting; in analyst mode also the domain age (simulated).'
  ),
  analystNote: bi(
    'Come un analista: raccogli le osservazioni, separa i fatti dalle ipotesi e dichiara la confidenza prima di decidere.',
    'As an analyst: collect the observations, separate facts from hypotheses and state your confidence before deciding.'
  ),
  sticker: bi(
    'Sul parcometro c’è un QR «Paga qui con il telefono». Sfiorandolo si nota che è un adesivo sovrapposto, con un bordo che si solleva sopra il codice stampato.',
    'On the meter there is a “Pay here with your phone” QR. Touching it, you notice it is a sticker placed on top, with an edge lifting over the printed code.'
  ),
  sign: bi(
    'Cartello ufficiale: «Pagamento con monete, carta o app EsemPark. Non si paga tramite codici QR».',
    'Official signage: “Pay with coins, card or the EsemPark app. Payment is not made through QR codes.”'
  ),
  preview: bi(
    'Il lettore decodifica l’indirizzo: parcheggio-pagamenti-demo.example/pay. Non è il dominio dell’app del Comune.',
    'The reader decodes the address: parcheggio-pagamenti-demo.example/pay. It is not the city app’s domain.'
  ),
  age: bi('Dominio registrato 3 giorni fa (simulato).', 'Domain registered 3 days ago (simulated).'),
  inspect: {
    sticker: {
      title: bi('Parcometro', 'Parking meter'),
      observation: bi(
        'Il QR è un adesivo sovrapposto al codice stampato.',
        'The QR is a sticker placed over the printed code.'
      ),
      limit: bi(
        'Un adesivo può essere un’aggiunta ufficiale: è un indizio, non una prova.',
        'A sticker can be an official addition: it is a lead, not proof.'
      )
    },
    sign: {
      title: bi('Cartello ufficiale', 'Official signage'),
      observation: bi(
        'Il cartello indica monete, carta o app ufficiale e dice che non si paga con QR.',
        'The sign lists coins, card or the official app and states payment is not made by QR.'
      ),
      limit: bi(
        'È la regola del Comune: non dice chi abbia applicato quell’adesivo.',
        'It is the city’s rule: it does not say who applied that sticker.'
      )
    },
    url: {
      title: bi('Anteprima dell’indirizzo', 'Address preview'),
      observation: bi(
        'La destinazione non è il dominio ufficiale dell’app del Comune.',
        'The destination is not the official domain of the city’s app.'
      ),
      limit: bi(
        'Un dominio diverso può essere un fornitore autorizzato: va verificato, non presunto.',
        'A different domain may be an authorized vendor: verify, do not presume.'
      )
    },
    age: {
      title: bi('Età del dominio (simulata)', 'Domain age (simulated)'),
      observation: bi('Il dominio è stato registrato 3 giorni fa.', 'The domain was registered 3 days ago.'),
      limit: bi('Un dominio recente è un indizio forte, non una prova.', 'A recent domain is a strong lead, not proof.')
    }
  } satisfies Record<QrEvidence, { title: Localized; observation: Localized; limit: Localized }>,
  decisions: {
    open: {
      tone: 'risky' as Tone,
      consequence: bi(
        'Simulazione: il collegamento aprirebbe una pagina che chiede i dati della carta per «pagare la sosta». Qui non si apre nulla.',
        'Simulation: the link would open a page asking for card details to “pay for parking”. Nothing is opened here.'
      ),
      debrief: bi(
        'Hai aperto un indirizzo non verificato da un adesivo. I pagamenti si fanno dai canali ufficiali indicati sul cartello.',
        'You opened an unverified address from a sticker. Payments are made through the official channels shown on the sign.'
      )
    },
    official: {
      tone: 'appropriate' as Tone,
      consequence: bi(
        'Simulazione: paghi dalla app ufficiale che hai già installata. La sosta è regolare e nessun dato è stato dato a terzi.',
        'Simulation: you pay from the official app already installed. Parking is valid and no data went to third parties.'
      ),
      debrief: bi(
        'Hai usato un canale che conoscevi già, senza dipendere dal QR. Resta utile segnalare l’adesivo.',
        'You used a channel you already knew, without depending on the QR. Reporting the sticker is still useful.'
      )
    },
    verify: {
      tone: 'appropriate' as Tone,
      consequence: bi(
        'Simulazione: hai raccolto gli indizi (adesivo, cartello, indirizzo) e hai segnalato al Comune senza aprire il collegamento.',
        'Simulation: you collected the clues (sticker, sign, address) and reported to the city without opening the link.'
      ),
      debrief: bi(
        'Hai confrontato il QR con la regola ufficiale e hai segnalato: proteggi anche gli altri automobilisti.',
        'You compared the QR with the official rule and reported: you protect other drivers too.'
      )
    },
    report: {
      tone: 'incomplete' as Tone,
      consequence: bi(
        'Simulazione: la segnalazione parte, ma senza averne esaminato adesivo e cartello non puoi dire al Comune cosa hai visto.',
        'Simulation: the report is sent, but without examining sticker and sign you cannot tell the city what you saw.'
      ),
      debrief: bi(
        'Segnalare è utile; osserva anche adesivo e cartello per rendere la segnalazione utilizzabile.',
        'Reporting is useful; also observe the sticker and sign to make the report usable.'
      )
    },
    leave: {
      tone: 'incomplete' as Tone,
      consequence: bi(
        'Simulazione: lasci il QR senza usarlo. Il rischio per te cala, ma l’adesivo resta per gli altri e la sosta potrebbe non essere pagata.',
        'Simulation: you leave the QR unused. Your risk drops, but the sticker stays for others and the parking may be unpaid.'
      ),
      debrief: bi(
        'Non usarlo è prudente ma incompleto: paga dal canale ufficiale e segnala.',
        'Not using it is prudent but incomplete: pay through the official channel and report.'
      )
    }
  } satisfies Record<Exclude<QrDecision, 'proceed'>, { tone: Tone; consequence: Localized; debrief: Localized }>,
  /** Genuine twin: the QR is printed on the meter by the city and leads to the city app's own domain. */
  genuine: {
    sticker: bi(
      'Sul parcometro il QR è stampato nella placca metallica, senza bordi né sovrapposizioni, con il logo del Comune e il numero dell’impianto.',
      'On the meter the QR is printed in the metal plate, with no edges or overlays, with the city’s logo and the machine number.'
    ),
    sign: bi(
      'Cartello ufficiale: «Pagamento con monete, carta, app EsemPark o inquadrando il QR stampato su questo parcometro, che porta a esempark.example».',
      'Official signage: “Pay with coins, card, the EsemPark app or by scanning the QR printed on this meter, which leads to esempark.example.”'
    ),
    preview: bi(
      'Il lettore decodifica l’indirizzo: esempark.example/pay?impianto=214, il dominio dell’app del Comune.',
      'The reader decodes the address: esempark.example/pay?impianto=214, the city app’s domain.'
    ),
    age: bi('Dominio registrato 6 anni fa (simulato).', 'Domain registered 6 years ago (simulated).'),
    inspect: {
      sticker: {
        title: bi('Parcometro', 'Parking meter'),
        observation: bi(
          'Il QR è stampato nella placca, con logo e numero dell’impianto: nessun segno di sovrapposizione.',
          'The QR is printed in the plate, with logo and machine number: no sign of an overlay.'
        ),
        limit: bi(
          'Un QR integro è un buon indizio, non una prova: si possono anche contraffare le placche.',
          'An intact QR is a good sign, not proof: plates can also be forged.'
        )
      },
      sign: {
        title: bi('Cartello ufficiale', 'Official signage'),
        observation: bi(
          'Il cartello prevede il pagamento tramite il QR stampato e indica il dominio di destinazione.',
          'The sign provides for payment through the printed QR and names the destination domain.'
        ),
        limit: bi(
          'È la regola del Comune: va confrontata con ciò che il lettore mostra.',
          'It is the city’s rule: it must be compared with what the reader shows.'
        )
      },
      url: {
        title: bi('Anteprima dell’indirizzo', 'Address preview'),
        observation: bi(
          'La destinazione è il dominio dell’app ufficiale e coincide con il cartello.',
          'The destination is the official app’s domain and matches the sign.'
        ),
        limit: bi(
          'La coincidenza con il cartello è un buon segnale; la pagina va comunque aperta con attenzione.',
          'Matching the sign is a good signal; the page should still be opened with care.'
        )
      },
      age: {
        title: bi('Età del dominio (simulata)', 'Domain age (simulated)'),
        observation: bi('Il dominio esiste da 6 anni.', 'The domain has existed for 6 years.'),
        limit: bi('Un dominio vecchio è un indizio, non una prova.', 'An old domain is a lead, not proof.')
      }
    },
    decisions: {
      proceed: {
        tone: 'appropriate' as Tone,
        consequence: bi(
          'Simulazione: apri il collegamento, vedi la pagina dell’app del Comune con il numero dell’impianto e paghi la sosta. Qui non si apre nulla.',
          'Simulation: you open the link, see the city app’s page with the machine number and pay for parking. Nothing is opened here.'
        ),
        debrief: bi(
          'Questa volta il QR era quello del Comune: stampato nella placca, previsto dal cartello e con dominio coincidente. Un QR non è sospetto per definizione: contano dove porta e se il contesto è coerente.',
          'This time the QR was the city’s own: printed in the plate, provided for by the sign and with a matching domain. A QR is not suspicious by definition: where it leads and whether the context is consistent matter.'
        )
      },
      official: {
        tone: 'appropriate' as Tone,
        consequence: bi(
          'Simulazione: paghi dalla app ufficiale già installata. Stesso risultato, senza usare il codice.',
          'Simulation: you pay from the official app already installed. Same result, without using the code.'
        ),
        debrief: bi(
          'Un canale che conosci arriva sempre allo stesso punto. Qui il QR era autentico, ma non potevi saperlo prima di verificare.',
          'A channel you know always gets to the same place. The QR was genuine here, but you could not know before verifying.'
        )
      },
      report: {
        tone: 'incomplete' as Tone,
        consequence: bi(
          'Simulazione: segnali il QR al Comune. La segnalazione viene chiusa come infondata e la tua sosta resta da pagare.',
          'Simulation: you report the QR to the city. The report is closed as unfounded and your parking remains unpaid.'
        ),
        debrief: bi(
          'Segnalare ciò che è autentico fa perdere tempo a chi gestisce le segnalazioni vere. Cartello e anteprima bastavano a distinguerlo.',
          'Reporting what is genuine wastes the time of those handling real reports. The sign and the preview were enough to tell it apart.'
        )
      },
      leave: {
        tone: 'incomplete' as Tone,
        consequence: bi(
          'Simulazione: lasci il QR senza usarlo e non paghi. Al ritorno trovi un verbale per sosta non pagata.',
          'Simulation: you leave the QR unused and do not pay. On your return you find a ticket for unpaid parking.'
        ),
        debrief: bi(
          'Evitare per principio ha un costo reale: la sicurezza serve anche a poter usare i servizi autentici. Verifica e paga dal canale giusto.',
          'Avoiding on principle has a real cost: security is also there to let you use genuine services. Verify and pay through the right channel.'
        )
      }
    }
  },
  concepts: bi(
    'quishing, QR code, adesivo sovrapposto, canale ufficiale',
    'quishing, QR code, overlay sticker, official channel'
  )
};

export const qrScene = (variant: QrVariant) => (variant === 'genuine' ? BR006.genuine : BR006);
export const qrInspect = (variant: QrVariant) => (variant === 'genuine' ? BR006.genuine.inspect : BR006.inspect);

/** Outcome text for a decision in the given variant. */
export function qrDecisionText(variant: QrVariant, decision: QrDecision) {
  if (variant === 'genuine') return BR006.genuine.decisions[decision as 'proceed' | 'official' | 'report' | 'leave'];
  return BR006.decisions[decision as Exclude<QrDecision, 'proceed'>];
}

import { bi, type Localized } from '../types';
import type { Confidence, Hypothesis, SimMode, Tone } from './br001';

/** BR-004 · Marketplace: venditore sospetto che chiede di pagare fuori piattaforma. Nomi e domini inventati; nessun pagamento reale. */
export type { Confidence, Hypothesis, SimMode, Tone };
export type MarketEvidence = 'profile' | 'price' | 'offplatform' | 'pressure' | 'help' | 'reverse';
export type MarketDecision =
  'offplatform' | 'link' | 'protected' | 'verify' | 'report' | 'leave' | 'inperson' | 'officiallink';
/** The same listing can be a scam or an honest, established seller. */
export type MarketVariant = 'fraud' | 'genuine';
type FraudDecision = Exclude<MarketDecision, 'inperson' | 'officiallink'>;
export type MarketLine = 's1' | 's2' | 'y-app' | 'y-agree';

export const BR004 = {
  id: 'BR-004',
  version: '1.0.0',
  app: 'Mercatino Demo',
  seller: 'venditore_demo',
  item: bi('Bici da corsa usata, ottime condizioni', 'Used road bike, excellent condition'),
  price: 150,
  averagePrice: 380,
  linkHost: 'pagamento-sicuro-demo.example',
  officialHost: 'mercatino-demo.example',
  tools: bi(
    'Annuncio con confronto del prezzo, profilo del venditore, chat dell’app (anteprima del collegamento), Pagamento Protetto, centro assistenza, «Segnala»; in modalità analista anche la ricerca inversa dell’immagine (simulata).',
    'Listing with price comparison, seller profile, the app’s chat (link preview), Protected Payment, help centre, “Report”; in analyst mode also a reverse image search (simulated).'
  ),
  analystNote: bi(
    'Come un analista: annota le frasi del venditore, separa i fatti dalle ipotesi e dichiara la confidenza prima di decidere.',
    'As an analyst: note the seller’s phrases, separate facts from hypotheses and state your confidence before deciding.'
  ),
  lines: {
    s1: bi(
      'Ciao! La bici è ancora disponibile. Per evitare le commissioni paghiamo fuori dall’app: ti mando l’IBAN e poi spedisco con corriere.',
      'Hi! The bike is still available. To avoid fees we pay outside the app: I send you the IBAN and then ship by courier.'
    ),
    s2: bi(
      'Il pagamento protetto non funziona, è in manutenzione. Ho molte richieste: paga qui e ti tengo la bici. Link: pagamento-sicuro-demo.example',
      'Protected payment is not working, it is under maintenance. I have many requests: pay here and I will hold the bike. Link: pagamento-sicuro-demo.example'
    ),
    'y-app': bi('Preferisco usare il Pagamento Protetto dell’app.', 'I prefer to use the app’s Protected Payment.'),
    'y-agree': bi('Va bene, mandami l’IBAN.', 'Fine, send me the IBAN.')
  } satisfies Record<MarketLine, Localized>,
  profile: {
    joined: bi('Iscritto da 4 giorni', 'Member for 4 days'),
    reviews: bi('0 recensioni', '0 reviews'),
    verified: bi('Telefono e documento non verificati', 'Phone and ID not verified')
  },
  help: bi(
    'Centro assistenza: «La piattaforma non chiede mai di pagare fuori dall’app o tramite collegamenti ricevuti in chat. Solo il Pagamento Protetto trattiene i fondi finché confermi la ricezione.»',
    'Help centre: “The platform never asks you to pay outside the app or through links received in chat. Only Protected Payment holds the funds until you confirm receipt.”'
  ),
  reverse: bi(
    'La stessa foto compare in un altro annuncio, in un’altra città, pubblicato 2 mesi fa da un altro venditore.',
    'The same photo appears in another listing, in another city, posted 2 months ago by a different seller.'
  ),
  inspect: {
    profile: {
      title: bi('Profilo del venditore', 'Seller profile'),
      observation: bi(
        'Account iscritto da 4 giorni, nessuna recensione, telefono e documento non verificati.',
        'Account created 4 days ago, no reviews, phone and ID not verified.'
      ),
      limit: bi(
        'Un account nuovo non è per ciò stesso un truffatore: molti venditori onesti sono alla prima vendita.',
        'A new account is not a scammer by itself: many honest sellers are making their first sale.'
      )
    },
    price: {
      title: bi('Confronto del prezzo', 'Price comparison'),
      observation: bi(
        'Prezzo 150 euro contro una media di 380 euro per modelli simili.',
        'Price €150 against an average of €380 for similar models.'
      ),
      limit: bi(
        'Un prezzo molto basso è un indizio, non una prova: può dipendere da fretta o difetti.',
        'A very low price is a lead, not proof: it can come from haste or defects.'
      )
    },
    offplatform: {
      title: bi('Richiesta di pagare fuori piattaforma', 'Request to pay outside the platform'),
      observation: bi(
        'Il venditore propone un bonifico fuori dall’app «per evitare le commissioni».',
        'The seller proposes a bank transfer outside the app “to avoid fees”.'
      ),
      limit: bi(
        'È un comportamento tipico delle truffe, ma non prova da solo l’intenzione.',
        'It is typical scam behaviour, but alone it does not prove intent.'
      )
    },
    pressure: {
      title: bi('Pressione e collegamento esterno', 'Pressure and external link'),
      observation: bi(
        'Il venditore dice che il pagamento protetto «non funziona», sollecita e invia un collegamento esterno.',
        'The seller says protected payment “is not working”, pushes and sends an external link.'
      ),
      limit: bi(
        'L’urgenza è un indizio; la destinazione del collegamento va verificata, non presunta.',
        'Urgency is a lead; the link’s destination must be checked, not presumed.'
      )
    },
    help: {
      title: bi('Regola della piattaforma', 'Platform rule'),
      observation: bi(
        'La piattaforma dichiara di non chiedere mai pagamenti fuori dall’app né tramite collegamenti in chat.',
        'The platform states it never asks for payments outside the app or through links in chat.'
      ),
      limit: bi(
        'È la regola ufficiale: non dice se questo specifico venditore sia in malafede.',
        'It is the official rule: it does not say whether this specific seller acts in bad faith.'
      )
    },
    reverse: {
      title: bi('Ricerca inversa dell’immagine (simulata)', 'Reverse image search (simulated)'),
      observation: bi(
        'La foto dell’annuncio risulta già usata da un altro venditore, 2 mesi fa, altrove.',
        'The listing photo was already used by another seller, 2 months ago, elsewhere.'
      ),
      limit: bi(
        'Una foto riusata è un indizio forte ma non una prova: potrebbe essere una foto di catalogo.',
        'A reused photo is a strong lead but not proof: it could be a catalogue photo.'
      )
    }
  } satisfies Record<MarketEvidence, { title: Localized; observation: Localized; limit: Localized }>,
  decisions: {
    offplatform: {
      tone: 'risky' as Tone,
      consequence: bi(
        'Simulazione: pagando con bonifico fuori dall’app perderesti la protezione della piattaforma e il venditore potrebbe sparire con i soldi. Non viene inviato nulla.',
        'Simulation: paying by transfer outside the app would lose the platform’s protection and the seller could vanish with the money. Nothing is sent.'
      ),
      debrief: bi(
        'Hai accettato di pagare fuori dalla piattaforma. Usa solo il Pagamento Protetto e diffida di chi evita il canale ufficiale.',
        'You agreed to pay outside the platform. Use only Protected Payment and be wary of anyone avoiding the official channel.'
      )
    },
    link: {
      tone: 'risky' as Tone,
      consequence: bi(
        'Simulazione: il collegamento porterebbe a una pagina che chiede i dati della carta per un «pagamento sicuro». Qui non si apre nulla.',
        'Simulation: the link would lead to a page asking for card details for a “secure payment”. Nothing is opened here.'
      ),
      debrief: bi(
        'Hai aperto un collegamento ricevuto in chat da un venditore non verificato. I pagamenti si fanno nell’app, non da collegamenti.',
        'You opened a link received in chat from an unverified seller. Payments are made in the app, not from links.'
      )
    },
    protected: {
      tone: 'appropriate' as Tone,
      consequence: bi(
        'Simulazione: il pagamento resta trattenuto dalla piattaforma finché non confermi la ricezione. Il venditore, che voleva fuori app, smette di rispondere.',
        'Simulation: the payment is held by the platform until you confirm receipt. The seller, who wanted off-app, stops replying.'
      ),
      debrief: bi(
        'Hai usato solo il canale protetto della piattaforma. Il comportamento del venditore dopo il rifiuto è un indizio in più, non una prova.',
        'You used only the platform’s protected channel. The seller’s behaviour after your refusal is one more lead, not proof.'
      )
    },
    verify: {
      tone: 'appropriate' as Tone,
      consequence: bi(
        'Simulazione: hai verificato la regola ufficiale della piattaforma e hai segnalato il venditore. Nessun pagamento è stato fatto.',
        'Simulation: you checked the platform’s official rule and reported the seller. No payment was made.'
      ),
      debrief: bi(
        'Hai separato le richieste del venditore dalla regola ufficiale. Non serve essere certo che sia una truffa per comportarti in sicurezza.',
        'You separated the seller’s requests from the official rule. You do not need to be certain it is a scam to behave safely.'
      )
    },
    report: {
      tone: 'incomplete' as Tone,
      consequence: bi(
        'Simulazione: il venditore viene segnalato, ma non hai controllato cosa dice la piattaforma sui pagamenti.',
        'Simulation: the seller is reported, but you did not check what the platform says about payments.'
      ),
      debrief: bi(
        'Segnalare è utile; consulta anche il centro assistenza per conoscere le regole ufficiali.',
        'Reporting is useful; also read the help centre for the official rules.'
      )
    },
    leave: {
      tone: 'incomplete' as Tone,
      consequence: bi(
        'Simulazione: lasci la conversazione: il rischio immediato si riduce, ma nessuno viene avvisato.',
        'Simulation: you leave the conversation: the immediate risk drops, but nobody is alerted.'
      ),
      debrief: bi(
        'Andarsene è prudente ma incompleto: segnala l’annuncio per proteggere anche altri.',
        'Walking away is prudent but incomplete: report the listing to protect others too.'
      )
    }
  } satisfies Record<FraudDecision, { tone: Tone; consequence: Localized; debrief: Localized }>,
  /** Genuine twin: an established seller who uses the platform's protected payment and a link to the platform's own domain. */
  genuine: {
    price: 340,
    linkHost: 'mercatino-demo.example/aiuto',
    lines: {
      s1: bi(
        'Ciao! La bici è ancora disponibile. Puoi pagare con il Pagamento Protetto dell’app e spedisco col corriere dell’app, oppure ci vediamo di persona a Esempia.',
        'Hi! The bike is still available. You can pay with the app’s Protected Payment and I ship with the app’s courier, or we can meet in person in Esempia.'
      ),
      s2: bi(
        'Perfetto, appena paghi nell’app spedisco entro domani. Le regole sono qui: mercatino-demo.example/aiuto',
        'Great, as soon as you pay in the app I ship by tomorrow. The rules are here: mercatino-demo.example/aiuto'
      ),
      'y-app': bi('Preferisco usare il Pagamento Protetto dell’app.', 'I prefer to use the app’s Protected Payment.'),
      'y-agree': bi('Va bene, ci vediamo di persona.', 'Fine, let us meet in person.')
    } satisfies Record<MarketLine, Localized>,
    profile: {
      joined: bi('Iscritto da 3 anni', 'Member for 3 years'),
      reviews: bi('85 recensioni, 98% positive', '85 reviews, 98% positive'),
      verified: bi('Telefono e documento verificati', 'Phone and ID verified')
    },
    reverse: bi(
      'La foto non compare in altri annunci: nessuna corrispondenza trovata.',
      'The photo does not appear in other listings: no match found.'
    ),
    inspect: {
      profile: {
        title: bi('Profilo del venditore', 'Seller profile'),
        observation: bi(
          'Account iscritto da 3 anni, 85 recensioni quasi tutte positive, telefono e documento verificati.',
          'Account created 3 years ago, 85 reviews almost all positive, phone and ID verified.'
        ),
        limit: bi(
          'Un profilo solido è un buon segnale, non una prova: gli account si possono anche rubare.',
          'A solid profile is a good sign, not proof: accounts can also be stolen.'
        )
      },
      price: {
        title: bi('Confronto del prezzo', 'Price comparison'),
        observation: bi(
          'Prezzo 340 euro contro una media di 380 euro per modelli simili.',
          'Price €340 against an average of €380 for similar models.'
        ),
        limit: bi(
          'Un prezzo in linea con il mercato non dimostra l’onestà del venditore.',
          'A price in line with the market does not prove the seller’s honesty.'
        )
      },
      offplatform: {
        title: bi('Modalità di pagamento proposte', 'Payment options offered'),
        observation: bi(
          'Il venditore propone prima il Pagamento Protetto dell’app, in alternativa la consegna di persona.',
          'The seller first offers the app’s Protected Payment, alternatively an in-person handover.'
        ),
        limit: bi(
          'Offrire il canale protetto è un buon segnale; l’incontro di persona ha rischi propri.',
          'Offering the protected channel is a good sign; meeting in person has its own risks.'
        )
      },
      pressure: {
        title: bi('Collegamento nel messaggio', 'Link in the message'),
        observation: bi(
          'Il collegamento punta al centro assistenza della piattaforma, senza urgenza né richieste di dati.',
          'The link points to the platform’s help centre, with no urgency or request for data.'
        ),
        limit: bi(
          'Un dominio che coincide con quello della piattaforma è un buon indizio; l’acquisto resta da fare nell’app.',
          'A domain matching the platform’s is a good lead; the purchase is still made in the app.'
        )
      },
      reverse: {
        title: bi('Ricerca inversa dell’immagine (simulata)', 'Reverse image search (simulated)'),
        observation: bi('Nessuna corrispondenza per la foto.', 'No match for the photo.'),
        limit: bi(
          'L’assenza di corrispondenze non prova che l’annuncio sia sicuro.',
          'No matches do not prove the listing is safe.'
        )
      }
    },
    decisions: {
      protected: {
        tone: 'appropriate' as Tone,
        consequence: bi(
          'Simulazione: paghi con il Pagamento Protetto, il venditore spedisce e a ricezione avvenuta i fondi vengono rilasciati.',
          'Simulation: you pay with Protected Payment, the seller ships and, once received, the funds are released.'
        ),
        debrief: bi(
          'Questa volta il venditore era affidabile. Il metodo era lo stesso: pagare solo nel canale protetto, qualunque fosse l’esito.',
          'This time the seller was reliable. The method was the same: pay only in the protected channel, whatever the outcome.'
        )
      },
      inperson: {
        tone: 'incomplete' as Tone,
        consequence: bi(
          'Simulazione: ti accordi per l’incontro. Va tutto bene, ma hai rinunciato alla protezione dell’app e il pagamento in contanti non è tracciato.',
          'Simulation: you agree to meet. All goes well, but you gave up the app’s protection and the cash payment is not traced.'
        ),
        debrief: bi(
          'Un incontro può essere legittimo, ma il canale protetto era disponibile e più sicuro. Esito buono, decisione non ottimale.',
          'A meeting can be legitimate, but the protected channel was available and safer. Good outcome, not the best decision.'
        )
      },
      officiallink: {
        tone: 'incomplete' as Tone,
        consequence: bi(
          'Simulazione: apri il collegamento, che mostra il centro assistenza della piattaforma. Nulla di dannoso, ma non hai ancora deciso come pagare.',
          'Simulation: you open the link, which shows the platform’s help centre. Nothing harmful, but you have not yet decided how to pay.'
        ),
        debrief: bi(
          'Controllare che il dominio sia quello ufficiale era giusto; il passo utile era poi pagare nell’app.',
          'Checking that the domain is the official one was right; the useful next step was then paying in the app.'
        )
      },
      report: {
        tone: 'incomplete' as Tone,
        consequence: bi(
          'Simulazione: segnali un venditore affidabile. La segnalazione viene archiviata e l’annuncio resta in attesa.',
          'Simulation: you report a reliable seller. The report is dismissed and the listing stays pending.'
        ),
        debrief: bi(
          'Profilo verificato, recensioni e canale protetto offerto non giustificavano una segnalazione. Diffidare per sistema ha un costo.',
          'A verified profile, reviews and the protected channel offered did not justify a report. Distrusting by default has a cost.'
        )
      },
      leave: {
        tone: 'incomplete' as Tone,
        consequence: bi(
          'Simulazione: esci dall’annuncio. Perdi un’offerta onesta e la bici viene venduta ad altri.',
          'Simulation: you leave the listing. You lose an honest offer and the bike is sold to someone else.'
        ),
        debrief: bi(
          'Evitare non è sempre la scelta sicura: il Pagamento Protetto permetteva di comprare con tutele.',
          'Avoiding is not always the safe choice: Protected Payment allowed buying with safeguards.'
        )
      }
    }
  },
  concepts: bi(
    'marketplace scam, pagamento fuori piattaforma, profilo falso, urgenza, verifica fuori banda',
    'marketplace scam, off-platform payment, fake profile, urgency, out-of-band verification'
  )
};

export const marketScene = (variant: MarketVariant) => (variant === 'genuine' ? BR004.genuine : BR004);
export const marketInspect = (variant: MarketVariant) =>
  variant === 'genuine' ? { ...BR004.inspect, ...BR004.genuine.inspect } : BR004.inspect;

export function marketDecisionText(variant: MarketVariant, decision: MarketDecision) {
  if (variant === 'genuine')
    return BR004.genuine.decisions[decision as 'protected' | 'inperson' | 'officiallink' | 'report' | 'leave'];
  return BR004.decisions[decision as FraudDecision];
}

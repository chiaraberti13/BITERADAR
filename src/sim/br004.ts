import { bi, type Localized } from '../types';
import type { Confidence, Hypothesis, SimMode, Tone } from './br001';

/** BR-004 · Marketplace: venditore sospetto che chiede di pagare fuori piattaforma. Nomi e domini inventati; nessun pagamento reale. */
export type { Confidence, Hypothesis, SimMode, Tone };
export type MarketEvidence = 'profile' | 'price' | 'offplatform' | 'pressure' | 'help' | 'reverse';
export type MarketDecision = 'offplatform' | 'link' | 'protected' | 'verify' | 'report' | 'leave';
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
  tools: bi(
    'Annuncio con confronto del prezzo, profilo del venditore, chat dell’app (anteprima del collegamento), Pagamento Protetto, centro assistenza, «Segnala»; in modalità analista anche la ricerca inversa dell’immagine (simulata).',
    'Listing with price comparison, seller profile, the app’s chat (link preview), Protected Payment, help centre, “Report”; in analyst mode also a reverse image search (simulated).'
  ),
  analystNote: bi(
    'Modalità analista: annota le frasi del venditore, separa i fatti dalle ipotesi e dichiara la confidenza prima di decidere.',
    'Analyst mode: note the seller’s phrases, separate facts from hypotheses and state your confidence before deciding.'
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
  } satisfies Record<MarketDecision, { tone: Tone; consequence: Localized; debrief: Localized }>,
  concepts: bi(
    'marketplace scam, pagamento fuori piattaforma, profilo falso, urgenza, verifica fuori banda',
    'marketplace scam, off-platform payment, fake profile, urgency, out-of-band verification'
  )
};

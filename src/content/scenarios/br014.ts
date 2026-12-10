import { bi } from '../../types';
import type { ScenarioDef } from '../../sim/scenario';
import { fraudDecisions, genuineDecisions } from './common';

/** BR-014 · Messaging app: a group promising safe returns. Invented people, sites and an invented register. */
export const BR014: ScenarioDef = {
  id: 'br-014',
  code: 'BR-014',
  title: bi('Un gruppo che promette guadagni sicuri', 'A group promising safe returns'),
  tools: bi(
    'App di messaggistica con il gruppo e i messaggi privati, la pagina della piattaforma proposta, il registro pubblico degli operatori autorizzati (simulato) e un motore di ricerca per recensioni e segnalazioni. Nessun versamento è reale.',
    'Messaging app with the group and private messages, the proposed platform’s page, the public register of authorised operators (simulated) and a search engine for reviews and reports. No deposit is real.'
  ),
  intro: bi(
    'Hai qualche risparmio e ti piacerebbe farlo fruttare. Ricevi un messaggio sul telefono: guarda, controlla con gli strumenti e poi decidi.',
    'You have some savings and would like to make them grow. A message reaches your phone: look, check with the tools, then decide.'
  ),
  analystNote: bi(
    'Come un analista: raccogli le osservazioni, separa i fatti dalle ipotesi e dichiara la confidenza prima di decidere.',
    'As an analyst: collect the observations, separate facts from hypotheses and state your confidence before deciding.'
  ),
  concepts: bi(
    'truffa degli investimenti, rendimenti garantiti, prove sociali costruite, registro degli operatori autorizzati, verifica con una fonte tua',
    'investment fraud, guaranteed returns, staged social proof, register of authorised operators, verifying with a source of your own'
  ),
  frame: 'Chat',
  views: [
    { id: 'chat', label: bi('Messaggi', 'Messages'), heading: bi('La conversazione', 'The conversation') },
    { id: 'platform', label: bi('Piattaforma', 'Platform'), heading: bi('Il sito proposto', 'The proposed site') },
    {
      id: 'register',
      label: bi('Registro pubblico', 'Public register'),
      heading: bi('Registro degli operatori autorizzati', 'Register of authorised operators')
    },
    { id: 'search', label: bi('Ricerca', 'Search'), heading: bi('Recensioni e segnalazioni', 'Reviews and reports') }
  ],
  evidence: {
    promise: {
      view: 'chat',
      label: bi('Rileggi la proposta', 'Reread the proposal'),
      title: bi('La proposta', 'The proposal')
    },
    platform: {
      view: 'platform',
      label: bi('Esamina sito e dominio', 'Examine the site and domain'),
      title: bi('Sito e dominio', 'Site and domain')
    },
    register: {
      view: 'register',
      label: bi('Cerca l’operatore nel registro', 'Look the operator up in the register'),
      title: bi('Autorizzazione dell’operatore', 'Operator authorisation'),
      independent: true
    },
    lookup: {
      view: 'search',
      label: bi('Cerca recensioni e segnalazioni', 'Search reviews and reports'),
      title: bi('Recensioni e segnalazioni', 'Reviews and reports')
    }
  },
  endings: {
    comply: bi('Aderisci subito alla proposta', 'Take up the offer right away'),
    engage: bi('Scrivi in privato al consulente', 'Message the adviser privately'),
    hold: bi('Cerca il consulente per conto tuo', 'Look the adviser up yourself'),
    report: bi('Segnala il contatto alla piattaforma', 'Report the contact to the platform'),
    ignore: bi('Esci dalla conversazione', 'Leave the conversation')
  },
  terms: ['social-engineering', 'out-of-band', 'phishing'],
  helpTerms: ['social-engineering', 'out-of-band'],
  independentLabel: {
    yes: [
      'Hai controllato il registro pubblico, una fonte che chi ti scrive non controlla.',
      'You checked the public register, a source the writer does not control.'
    ],
    no: [
      'Manca il controllo del registro pubblico, una fonte che chi ti scrive non controlla.',
      'The check of the public register is missing, a source the writer does not control.'
    ]
  },
  scenes: {
    fraud: {
      views: {
        chat: [
          {
            from: bi('Marco Bianchi · consulente', 'Marco Bianchi · adviser'),
            text: bi(
              'Benvenuto nel gruppo «Segnali Premium»! Con 250 euro iniziali i nostri clienti ricavano in media il 3% al giorno, garantito dal nostro algoritmo. Oggi i posti liberi sono 3.',
              'Welcome to the “Premium Signals” group! With 250 euros to start our clients earn on average 3% a day, guaranteed by our algorithm. Only 3 places are left today.'
            )
          },
          {
            from: bi('Utente 1', 'User 1'),
            text: bi(
              'Ho ritirato 1.900 euro ieri, grazie Marco! (screenshot)',
              'I withdrew 1,900 euros yesterday, thanks Marco! (screenshot)'
            )
          },
          {
            from: bi('Utente 2', 'User 2'),
            text: bi(
              'Anch’io! Ho versato altri 1.000 per il livello Gold.',
              'Me too! I put in another 1,000 for the Gold level.'
            )
          },
          {
            from: bi('Marco, in privato', 'Marco, privately'),
            text: bi(
              'Registrati su trading-segnali.example e versa 250 euro: ti seguo io passo per passo.',
              'Sign up on trading-segnali.example and deposit 250 euros: I will guide you step by step.'
            )
          }
        ],
        platform: [
          {
            text: bi(
              'Il sito mostra un grafico dei guadagni, un pulsante «Versa» con carta o criptovalute e una chat con un operatore. Non indica quale società lo gestisce, dove abbia sede o se sia autorizzata.',
              'The site shows a profit chart, a “Deposit” button with card or crypto and a chat with an operator. It does not say which company runs it, where it is based or whether it is authorised.'
            )
          }
        ],
        register: [
          {
            text: bi(
              'Il registro pubblico dell’autorità di vigilanza (simulato) elenca gli operatori autorizzati: puoi cercare per nome della società o del sito.',
              'The supervisory authority’s public register (simulated) lists the authorised operators: you can search by company or site name.'
            )
          }
        ],
        search: [
          {
            text: bi(
              'Puoi cercare il nome del gruppo e del sito in un motore di ricerca, fuori dalla chat.',
              'You can search the group and site names in a search engine, outside the chat.'
            )
          }
        ]
      },
      evidence: {
        promise: {
          observation: bi(
            'Promette il 3% al giorno «garantito»: capitalizzato per un anno moltiplicherebbe il capitale per decine di migliaia di volte. Nessun investimento regolare garantisce rendimenti. I pochi posti e le testimonianze nel gruppo creano fretta e conferme.',
            'It promises 3% a day “guaranteed”: compounded for a year it would multiply the capital tens of thousands of times. No regulated investment guarantees returns. The few places and the testimonials in the group create rush and reassurance.'
          ),
          limit: bi(
            'Una promessa irrealistica è un indizio forte, ma non dice chi gestisce il sito né se esista un’autorizzazione.',
            'An unrealistic promise is a strong lead, but it does not say who runs the site or whether an authorisation exists.'
          )
        },
        platform: {
          observation: bi(
            'Dominio registrato 19 giorni fa; nessuna ragione sociale, sede o numero di autorizzazione. Si versa solo con carta o criptovalute verso conti intestati a terzi.',
            'Domain registered 19 days ago; no company name, address or authorisation number. You can only deposit by card or crypto to accounts held by third parties.'
          ),
          limit: bi(
            'Un sito nuovo non è per forza fraudolento; pesa l’assenza di dati verificabili dell’operatore.',
            'A new site is not necessarily fraudulent; what weighs is the lack of verifiable operator details.'
          )
        },
        register: {
          observation: bi(
            'Cerchi società e sito nel registro pubblico: nessun operatore autorizzato con questo nome. L’autorità pubblica un avviso su siti simili.',
            'You search the company and the site in the public register: no authorised operator with this name. The authority publishes a warning about similar sites.'
          ),
          limit: bi(
            'È una fonte pubblica e indipendente; «non autorizzato» non prova da solo l’uso fraudolento, ma offrire servizi senza autorizzazione è già un fatto grave.',
            'It is a public, independent source; “not authorised” does not prove fraud on its own, but offering services without authorisation is already serious.'
          )
        },
        lookup: {
          observation: bi(
            'Compaiono testimonianze entusiaste (tutte recenti, con foto simili) e segnalazioni di persone che non riescono a prelevare e a cui chiedono una «tassa di sblocco».',
            'Enthusiastic testimonials appear (all recent, with similar photos) along with reports from people who cannot withdraw and are asked for an “unlock fee”.'
          ),
          limit: bi(
            'Recensioni e segnalazioni possono essere false in entrambe le direzioni: sono un indizio, non una prova.',
            'Reviews and reports can be fake in both directions: they are a lead, not proof.'
          )
        }
      },
      decisions: fraudDecisions({
        comply: [
          'Simulazione: versi 250 euro. Il grafico mostra subito un guadagno; poi ti chiedono altri 1.000 euro per «sbloccare il livello» e, quando provi a prelevare, una «tassa». I soldi non tornano.',
          'Simulation: you deposit 250 euros. The chart shows a gain right away; then they ask for another 1,000 euros to “unlock the level” and, when you try to withdraw, a “fee”. The money does not come back.',
          'Era una truffa degli investimenti: i guadagni mostrati sono finti e servono a farti versare di più. Nessun rendimento è garantito e un operatore vero compare nel registro dell’autorità.',
          'It was an investment scam: the gains shown are fake and meant to make you pay in more. No return is guaranteed and a real operator appears in the authority’s register.'
        ],
        engage: [
          'Simulazione: scrivi in privato a Marco. Ti manda un video di «clienti soddisfatti», ti dà un numero personale e ti chiede di non parlarne con nessuno perché «gli altri non capiscono».',
          'Simulation: you message Marco privately. He sends a video of “happy clients”, gives you a personal number and asks you not to tell anyone because “others don’t understand”.',
          'Il passaggio in privato isola la vittima. Chi non ti lascia verificare e punta sulla fiducia personale sta lavorando per sé, non per il tuo interesse.',
          'Moving to private isolates the victim. Whoever does not let you verify and leans on personal trust is working for themselves, not for your interest.'
        ],
        ignore: [
          'Simulazione: esci dal gruppo e basta. Sei al sicuro per ora, ma il gruppo continua a reclutare e nessuno è stato avvisato.',
          'Simulation: you leave the group and that is it. You are safe for now, but the group keeps recruiting and nobody has been warned.',
          'Uscire protegge te; verificare e segnalare avrebbe dato certezza e protetto anche altri.',
          'Leaving protects you; verifying and reporting would have given certainty and protected others too.'
        ],
        verified: [
          'Simulazione: controlli il registro pubblico, trovi che l’operatore non è autorizzato, esci dal gruppo e segnali sito e gruppo alla piattaforma.',
          'Simulation: you check the public register, find that the operator is not authorised, leave the group and report the site and group to the platform.',
          'Hai usato una fonte che l’interessato non controlla: il registro dell’autorità. Hai deciso con fatti e hai protetto anche altri.',
          'You used a source the other party does not control: the authority’s register. You decided on facts and protected others too.'
        ],
        hold: [
          'Simulazione: non versi nulla ma resti nel gruppo a guardare i guadagni degli altri; la pressione e i messaggi privati continuano.',
          'Simulation: you deposit nothing but stay in the group watching other people’s gains; pressure and private messages continue.'
        ],
        report: [
          'Simulazione: segnali il gruppo alla piattaforma di messaggistica. La segnalazione viene presa in carico, ma non sai se la tua impressione fosse giusta.',
          'Simulation: you report the group to the messaging platform. The report is taken up, but you do not know whether your impression was right.'
        ]
      })
    },
    genuine: {
      views: {
        chat: [
          {
            from: bi(
              'Giulia Verdi · consulente (area clienti della tua banca)',
              'Giulia Verdi · adviser (your bank’s customer area)'
            ),
            text: bi(
              'Buongiorno, ci siamo conosciuti in filiale a marzo. Le scrivo dall’area clienti per proporle un appuntamento di mezz’ora sul suo piano di risparmio. Gli investimenti comportano rischi, compresa la perdita del capitale: nessun rendimento è garantito. Oggi non deve fare nulla.',
              'Good morning, we met at the branch in March. I am writing from the customer area to propose a half-hour appointment on your savings plan. Investments carry risks, including loss of capital: no return is guaranteed. You do not have to do anything today.'
            )
          }
        ],
        platform: [
          {
            text: bi(
              'L’area clienti della tua banca, raggiunta dal tuo segnalibro. Il messaggio compare tra le comunicazioni dell’app; in fondo alla pagina ci sono ragione sociale, sede e numero di iscrizione.',
              'Your bank’s customer area, reached from your bookmark. The message appears among the app’s communications; at the bottom of the page there are the company name, address and registration number.'
            )
          }
        ],
        register: [
          {
            text: bi(
              'Il registro pubblico dell’autorità di vigilanza (simulato) elenca gli operatori autorizzati: puoi cercare per nome della società o del sito.',
              'The supervisory authority’s public register (simulated) lists the authorised operators: you can search by company or site name.'
            )
          }
        ],
        search: [
          {
            text: bi(
              'Puoi cercare il nome della banca e del servizio in un motore di ricerca, fuori dall’app.',
              'You can search the bank and service names in a search engine, outside the app.'
            )
          }
        ]
      },
      evidence: {
        promise: {
          observation: bi(
            'Nessun rendimento promesso: il messaggio parla di rischi, compresa la perdita del capitale, e propone solo un appuntamento.',
            'No return promised: the message talks about risks, including loss of capital, and only proposes an appointment.'
          ),
          limit: bi(
            'Un tono prudente è coerente con un operatore regolare, ma si può imitare: conta il confronto con il registro.',
            'A cautious tone is consistent with a regulated operator, but it can be imitated: what counts is the comparison with the register.'
          )
        },
        platform: {
          observation: bi(
            'Dominio della banca che usi da anni (banca-demo.example); ragione sociale, sede e numero di iscrizione sono indicati in fondo alla pagina.',
            'Domain of the bank you have used for years (banca-demo.example); company name, address and registration number appear at the bottom of the page.'
          ),
          limit: bi(
            'Dati presenti non equivalgono a dati verificati: vanno confrontati con il registro.',
            'Details being present is not the same as them being verified: they must be compared with the register.'
          )
        },
        register: {
          observation: bi(
            'La banca e il numero di iscrizione risultano autorizzati nel registro pubblico, con lo stesso sito ufficiale.',
            'The bank and the registration number appear as authorised in the public register, with the same official site.'
          ),
          limit: bi(
            'Conferma il canale e la società; non dice che ogni proposta sia adatta a te.',
            'It confirms the channel and the company; it does not say every proposal suits you.'
          )
        },
        lookup: {
          observation: bi(
            'Nessuna segnalazione recente; il sito ufficiale della banca descrive la consulenza su appuntamento.',
            'No recent reports; the bank’s official site describes advice by appointment.'
          ),
          limit: bi(
            'L’assenza di segnalazioni da sola non prova nulla.',
            'The absence of reports alone proves nothing.'
          )
        }
      },
      decisions: genuineDecisions({
        comply: [
          'Simulazione: accetti subito l’appuntamento. Questa volta la consulente era davvero della tua banca e l’incontro è regolare.',
          'Simulation: you accept the appointment right away. This time the adviser really was from your bank and the meeting is regular.'
        ],
        engage: [
          'Simulazione: rispondi nel messaggio chiedendo i dettagli. È davvero la consulente e ti conferma l’appuntamento.',
          'Simulation: you reply in the message asking for details. It really is the adviser and she confirms the appointment.'
        ],
        hold: [
          'Simulazione: sospendi e non rispondi. L’appuntamento salta e la consulente ti richiama dopo qualche giorno.',
          'Simulation: you hold and do not reply. The appointment lapses and the adviser calls you back a few days later.'
        ],
        report: [
          'Simulazione: segnali il messaggio della tua banca come sospetto. La segnalazione viene chiusa come infondata e perdi l’occasione dell’incontro.',
          'Simulation: you report your bank’s message as suspicious. The report is closed as unfounded and you miss the chance of the meeting.'
        ],
        ignore: [
          'Simulazione: lasci perdere il messaggio. Nessun danno, ma perdi un appuntamento utile.',
          'Simulation: you drop the message. No harm, but you lose a useful appointment.'
        ],
        verified: [
          'Simulazione: dopo aver controllato area clienti e registro, procedi con prudenza: l’appuntamento è regolare e lo fissi dal canale ufficiale.',
          'Simulation: after checking the customer area and the register, you proceed carefully: the appointment is regular and you book it through the official channel.'
        ],
        complyChecked: [
          'Simulazione: controlli area clienti e registro e poi accetti l’appuntamento. Tutto regolare.',
          'Simulation: you check the customer area and the register and then accept the appointment. All in order.'
        ]
      })
    }
  }
};

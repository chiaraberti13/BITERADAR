import { bi } from '../../types';
import type { ScenarioDef } from '../../sim/scenario';
import { fraudDecisions, genuineDecisions } from './common';

/**
 * BR-018 · Official notice (PagoPA / PEC / digital identity). A message claims an official
 * payment is due and pushes you to a link that asks for SPID credentials or a card. The lesson:
 * a real notice is confirmed by opening the official app or portal you reach yourself (the IO
 * app, your region's portal, your SPID/PEC provider), never from the link in the message.
 * Everything is invented: reserved `.example` domains, a made-up notice code, no real payment.
 */
export const BR018: ScenarioDef = {
  id: 'br-018',
  code: 'BR-018',
  title: bi('Un «avviso di pagamento» ufficiale', 'An official “payment notice”'),
  tools: bi(
    'Client di posta con l’avviso e i dati del mittente, la pagina aperta dal link, e i canali ufficiali che raggiungi da solo (app IO, portale dell’ente, provider SPID/PEC). Nessun pagamento è reale e nessun dato viene inviato.',
    'Mail client with the notice and the sender details, the page the link opens, and the official channels you reach yourself (the IO app, the authority’s portal, your SPID/PEC provider). No payment is real and no data is sent.'
  ),
  intro: bi(
    'Ricevi un avviso che sembra di un ente pubblico: dice che un pagamento è scaduto e che devi regolarizzare subito. Guarda, controlla con gli strumenti e poi decidi come comportarti.',
    'You receive a notice that looks like it comes from a public body: it says a payment is overdue and that you must settle it at once. Look, check with the tools, then decide how to behave.'
  ),
  analystNote: bi(
    'Come un analista: raccogli le osservazioni, separa i fatti dalle ipotesi e dichiara la confidenza prima di decidere.',
    'As an analyst: collect the observations, separate facts from hypotheses and state your confidence before deciding.'
  ),
  concepts: bi(
    'avviso di pagamento falso (PagoPA/PEC), identità digitale (SPID), impersonificazione di un ente, dominio sosia, urgenza, verifica sul canale ufficiale raggiunto da sé',
    'fake payment notice (PagoPA/PEC), digital identity (SPID), impersonation of a public body, lookalike domain, urgency, verification on the official channel you reach yourself'
  ),
  frame: 'PagoPA / IO',
  views: [
    { id: 'message', label: bi('Avviso', 'Notice'), heading: bi('L’avviso ricevuto', 'The notice you received') },
    {
      id: 'sender',
      label: bi('Mittente', 'Sender'),
      heading: bi('Chi ha inviato l’avviso', 'Who sent the notice')
    },
    {
      id: 'link',
      label: bi('Pagina del link', 'The link’s page'),
      heading: bi('La pagina aperta dal link', 'The page the link opens')
    },
    {
      id: 'official',
      label: bi('Canali ufficiali', 'Official channels'),
      heading: bi('I canali ufficiali che raggiungi da solo', 'The official channels you reach yourself')
    }
  ],
  evidence: {
    address: {
      view: 'sender',
      label: bi('Guarda indirizzo e dominio', 'Look at the address and domain'),
      title: bi('Indirizzo e dominio del mittente', 'Sender address and domain')
    },
    page: {
      view: 'link',
      label: bi('Esamina la pagina del link', 'Inspect the link’s page'),
      title: bi('La pagina del pagamento', 'The payment page')
    },
    ioapp: {
      view: 'official',
      label: bi('Apri tu l’app IO / il portale dell’ente', 'Open the IO app / the authority’s portal yourself'),
      title: bi('App IO e portale dell’ente', 'IO app and authority portal'),
      independent: true
    },
    provider: {
      view: 'official',
      label: bi('Contatta il provider SPID/PEC dal sito noto', 'Contact the SPID/PEC provider from the known site'),
      title: bi('Provider SPID/PEC', 'SPID/PEC provider'),
      independent: true
    }
  },
  endings: {
    comply: bi('Apri il link e accedi con SPID per pagare', 'Open the link and sign in with SPID to pay'),
    engage: bi('Rispondi all’avviso e chiedi dettagli', 'Reply to the notice and ask for details'),
    hold: bi('Sospendi e verifica sul canale ufficiale', 'Hold and check on the official channel'),
    report: bi('Segnala l’avviso come possibile truffa', 'Report the notice as a suspected scam'),
    ignore: bi('Non fai nulla e passi oltre il messaggio', 'Do nothing and move on from it')
  },
  terms: ['phishing', 'impersonation', 'lookalike-domain', 'out-of-band', 'pec'],
  helpTerms: ['phishing', 'lookalike-domain', 'out-of-band'],
  independentLabel: {
    yes: [
      'Hai verificato su un canale ufficiale raggiunto da te: l’app IO, il portale dell’ente o il provider.',
      'You verified on an official channel you reached yourself: the IO app, the authority’s portal or the provider.'
    ],
    no: [
      'Manca una verifica su un canale ufficiale raggiunto da te: l’app IO, il portale dell’ente o il provider.',
      'An official-channel check reached by you is missing: the IO app, the authority’s portal or the provider.'
    ]
  },
  scenes: {
    fraud: {
      views: {
        message: [
          {
            from: bi(
              'PagoPA Avvisi <pagamenti@pagopa-avvisi.example>',
              'PagoPA Notices <pagamenti@pagopa-avvisi.example>'
            ),
            text: bi(
              'Gentile cittadino, risulta un pagamento NON saldato (avviso n. 301000123456789012, tassa automobilistica) di 112,40 €. Regolarizza entro 48 ore o l’importo raddoppia e scatta il recupero crediti. Accedi con SPID e paga qui: portale-pagopa.example/paga',
              'Dear citizen, an UNPAID payment is recorded (notice no. 301000123456789012, vehicle tax) of €112.40. Settle within 48 hours or the amount doubles and debt recovery begins. Sign in with SPID and pay here: portale-pagopa.example/pay'
            )
          }
        ],
        sender: [
          {
            text: bi(
              'Nome visualizzato «PagoPA Avvisi». Indirizzo reale: pagamenti@pagopa-avvisi.example. Il link punta a portale-pagopa.example.',
              'Display name “PagoPA Notices”. Real address: pagamenti@pagopa-avvisi.example. The link points to portale-pagopa.example.'
            )
          }
        ],
        link: [
          {
            text: bi(
              'La pagina imita i colori di un portale pubblico e chiede di «accedere con SPID» inserendo nome utente, password e codice, poi i dati della carta per pagare subito.',
              'The page mimics the colours of a public portal and asks you to “sign in with SPID” by entering username, password and code, then your card details to pay at once.'
            )
          }
        ],
        official: [
          {
            text: bi(
              'Puoi aprire da solo l’app IO o il portale della tua Regione digitando l’indirizzo noto, e contattare il tuo provider SPID/PEC dal suo sito ufficiale.',
              'You can open the IO app or your Region’s portal yourself by typing the known address, and contact your SPID/PEC provider from its official site.'
            )
          }
        ]
      },
      evidence: {
        address: {
          observation: bi(
            'Il dominio «pagopa-avvisi.example» non è il dominio ufficiale: è un sosia che contiene la parola «pagopa» per sembrare autentico. Anche il link porta a un dominio diverso dai canali ufficiali.',
            'The domain “pagopa-avvisi.example” is not the official one: it is a lookalike containing the word “pagopa” to look authentic. The link too goes to a domain different from the official channels.'
          ),
          limit: bi(
            'Un dominio può sembrare simile e restare falso; il nome visualizzato è scelto da chi invia. Un dominio sospetto basta a diffidare, ma la conferma si prende sul canale ufficiale.',
            'A domain can look similar and still be fake; the display name is chosen by the sender. A suspicious domain is enough to be wary, but confirmation is taken on the official channel.'
          )
        },
        page: {
          observation: bi(
            'La pagina chiede le credenziali SPID e i dati della carta dentro un link ricevuto via email: nessun servizio pubblico chiede di autenticarsi così, partendo da un link di un messaggio.',
            'The page asks for SPID credentials and card details inside a link received by email: no public service asks you to authenticate this way, starting from a link in a message.'
          ),
          limit: bi(
            'La grafica curata non prova nulla: si copia facilmente. Inserire le credenziali qui le consegna a chi ha creato la pagina.',
            'Polished graphics prove nothing: they are easily copied. Entering credentials here hands them to whoever built the page.'
          )
        },
        ioapp: {
          observation: bi(
            'Apri tu l’app IO e il portale della Regione: non risulta alcun avviso con quel numero, né una tassa scaduta a tuo carico.',
            'You open the IO app and the Region’s portal yourself: there is no notice with that number, nor an overdue tax in your name.'
          ),
          limit: bi(
            'È una verifica forte su un canale che il mittente non controlla; se un avviso esistesse davvero, comparirebbe qui.',
            'It is a strong check on a channel the sender does not control; if a notice really existed, it would appear here.'
          )
        },
        provider: {
          observation: bi(
            'Il provider SPID, contattato dal suo sito ufficiale, conferma che non invia mai richieste di accesso tramite link nelle email e che non ha inoltrato alcun avviso.',
            'The SPID provider, contacted from its official site, confirms it never sends sign-in requests via links in emails and has forwarded no notice.'
          ),
          limit: bi(
            'Conferma il metodo corretto (non si accede da un link ricevuto); è una fonte indipendente dal messaggio.',
            'It confirms the correct method (you do not sign in from a received link); it is a source independent of the message.'
          )
        }
      },
      decisions: fraudDecisions({
        comply: [
          'Simulazione: apri il link, inserisci le credenziali SPID e i dati della carta e «paghi» i 112,40 €. Hai consegnato l’accesso alla tua identità digitale e i dati della carta a sconosciuti; nessun debito reale è stato saldato.',
          'Simulation: you open the link, enter your SPID credentials and card details and “pay” the €112.40. You have handed your digital-identity login and card details to strangers; no real debt was settled.',
          'È un avviso falso che impersona un ente: urgenza, minaccia del raddoppio e un link che chiede SPID e carta. I canali ufficiali non chiedono di autenticarsi partendo da un link ricevuto.',
          'It is a fake notice impersonating a public body: urgency, the threat of doubling and a link asking for SPID and card. Official channels do not ask you to authenticate starting from a received link.'
        ],
        engage: [
          'Simulazione: rispondi all’email chiedendo chiarimenti. Ricevi una risposta che ribadisce la scadenza e ti sollecita ad accedere subito dal link.',
          'Simulation: you reply to the email asking for clarifications. You get an answer that repeats the deadline and urges you to sign in from the link at once.',
          'Rispondere sul canale del mittente non verifica nulla: chi ha scritto ha risposte pronte e aumenta la pressione. La conferma si prende su un canale ufficiale che scegli tu.',
          'Replying on the sender’s channel verifies nothing: whoever wrote has ready answers and raises the pressure. Confirmation is taken on an official channel you choose.'
        ],
        ignore: [
          'Simulazione: cestini l’avviso senza altro. Il tentativo può tornare con un altro pretesto o colpire qualcun altro, e se davvero avessi una pendenza non lo sapresti.',
          'Simulation: you bin the notice with nothing more. The attempt may return with another pretext or hit someone else, and if you really had a pending matter you would not know.',
          'Cestinare toglie il pericolo immediato ma non chiude il dubbio né protegge gli altri: meglio verificare sul canale ufficiale e segnalare.',
          'Binning it removes the immediate danger but neither settles the doubt nor protects others: better to check on the official channel and report.'
        ],
        verified: [
          'Simulazione: apri tu l’app IO e il portale della Regione, non trovi alcun avviso, non apri il link e segnali l’email: era un tentativo di frode.',
          'Simulation: you open the IO app and the Region’s portal yourself, find no notice, do not open the link and report the email: it was a fraud attempt.',
          'Hai usato un canale che il mittente non controlla: se un avviso fosse vero, sarebbe lì. L’urgenza e la richiesta di SPID da un link erano il segnale, non una ragione per affrettarsi.',
          'You used a channel the sender does not control: if a notice were real, it would be there. The urgency and the SPID request from a link were the signal, not a reason to hurry.'
        ],
        hold: [
          'Simulazione: non apri il link ma non controlli da nessuna parte. L’email resta lì con la sua scadenza e il dubbio «e se fosse vera?» ti pesa.',
          'Simulation: you do not open the link but check nowhere. The email stays there with its deadline and the doubt “what if it is real?” weighs on you.'
        ],
        report: [
          'Simulazione: segnali l’avviso come sospetto. È utile, ma non hai ancora verificato se a tuo carico esista davvero una pendenza.',
          'Simulation: you report the notice as suspicious. It is useful, but you have not yet checked whether a real pending matter exists in your name.'
        ]
      })
    },
    genuine: {
      views: {
        message: [
          {
            from: bi('App IO <no-reply@avvisi.io-notifiche.example>', 'IO app <no-reply@avvisi.io-notifiche.example>'),
            text: bi(
              'Hai una nuova notifica nell’app IO: è disponibile un avviso di pagamento del tuo Comune. Apri l’app IO per leggerlo e, se vuoi, pagarlo con PagoPA. Questa email non contiene link di pagamento e non ti chiede credenziali.',
              'You have a new notification in the IO app: a payment notice from your Municipality is available. Open the IO app to read it and, if you wish, pay it with PagoPA. This email contains no payment link and asks you for no credentials.'
            )
          }
        ],
        sender: [
          {
            text: bi(
              'Nome visualizzato «App IO». L’email invita ad aprire l’app che hai già installato; non contiene link di pagamento né moduli.',
              'Display name “IO app”. The email invites you to open the app you already have installed; it contains no payment link and no forms.'
            )
          }
        ],
        link: [
          {
            text: bi(
              'Non c’è un link di pagamento da aprire: l’email rimanda all’app IO che apri tu. In app l’avviso mostra importo e causale, e il pagamento avviene con PagoPA dentro l’app.',
              'There is no payment link to open: the email points you to the IO app you open yourself. In the app the notice shows the amount and reason, and payment happens with PagoPA inside the app.'
            )
          }
        ],
        official: [
          {
            text: bi(
              'Apri da solo l’app IO o il portale della tua Regione, e all’occorrenza contatta il provider SPID/PEC dal suo sito ufficiale.',
              'Open the IO app or your Region’s portal yourself, and if needed contact the SPID/PEC provider from its official site.'
            )
          }
        ]
      },
      evidence: {
        address: {
          observation: bi(
            'L’email invita solo ad aprire l’app IO e dichiara di non contenere link di pagamento né richieste di credenziali: nessun modulo da compilare.',
            'The email only invites you to open the IO app and states it contains no payment link and no credential request: no form to fill in.'
          ),
          limit: bi(
            'Un invito ad aprire l’app è coerente con il metodo corretto, ma la prova si prende aprendo tu l’app, non nell’email.',
            'An invitation to open the app is consistent with the correct method, but the proof is taken by opening the app yourself, not in the email.'
          )
        },
        page: {
          observation: bi(
            'Non ti viene chiesto di autenticarti da un link dell’email: l’avviso e il pagamento stanno dentro l’app IO che apri tu.',
            'You are not asked to authenticate from a link in the email: the notice and the payment are inside the IO app you open yourself.'
          ),
          limit: bi(
            'L’assenza di un modulo nel messaggio è un buon segno; la conferma resta l’app aperta da te.',
            'The absence of a form in the message is a good sign; confirmation is still the app opened by you.'
          )
        },
        ioapp: {
          observation: bi(
            'Apri tu l’app IO: l’avviso del Comune c’è davvero, con lo stesso importo e un codice che coincide. Puoi pagarlo lì con PagoPA, senza passare da nessun link.',
            'You open the IO app yourself: the Municipality’s notice is really there, with the same amount and a matching code. You can pay it there with PagoPA, without going through any link.'
          ),
          limit: bi(
            'È la verifica corretta su un canale che il mittente non controlla; conferma che l’avviso è reale.',
            'It is the correct check on a channel the sender does not control; it confirms the notice is real.'
          )
        },
        provider: {
          observation: bi(
            'Il provider SPID, dal suo sito ufficiale, conferma il metodo: si accede solo dall’app o dal portale ufficiale, mai da un link ricevuto.',
            'The SPID provider, from its official site, confirms the method: you sign in only from the app or the official portal, never from a received link.'
          ),
          limit: bi(
            'Conferma il metodo, non il singolo avviso; per quello vale l’app aperta da te.',
            'It confirms the method, not the specific notice; for that the app opened by you is what counts.'
          )
        }
      },
      decisions: genuineDecisions({
        comply: [
          'Simulazione: apri l’app IO che hai già installato, leggi l’avviso del Comune e lo paghi con PagoPA dentro l’app. Il pagamento è registrato correttamente.',
          'Simulation: you open the IO app you already have, read the Municipality’s notice and pay it with PagoPA inside the app. The payment is recorded correctly.'
        ],
        engage: [
          'Simulazione: rispondi all’email per chiedere conferma. Ricevi una risposta automatica che ripete di aprire l’app IO per i dettagli.',
          'Simulation: you reply to the email asking for confirmation. You get an automatic answer repeating that you should open the IO app for details.'
        ],
        hold: [
          'Simulazione: sospendi e non apri l’app. L’avviso reale resta da pagare e la scadenza si avvicina.',
          'Simulation: you hold and do not open the app. The real notice stays unpaid and the deadline approaches.'
        ],
        report: [
          'Simulazione: segnali l’email come sospetta. Viene archiviata come legittima e l’avviso reale resta comunque da gestire nell’app.',
          'Simulation: you report the email as suspicious. It is filed as legitimate and the real notice still has to be handled in the app.'
        ],
        ignore: [
          'Simulazione: non fai nulla. L’avviso vero resta nell’app IO in attesa, e la scadenza continua a correre.',
          'Simulation: you do nothing. The real notice stays waiting in the IO app, and the deadline keeps running.'
        ],
        verified: [
          'Simulazione: apri tu l’app IO, trovi l’avviso del Comune e confermi che è reale prima di decidere come pagarlo.',
          'Simulation: you open the IO app yourself, find the Municipality’s notice and confirm it is real before deciding how to pay it.'
        ],
        complyChecked: [
          'Simulazione: dopo aver aperto tu l’app IO e visto l’avviso reale, lo paghi con PagoPA dentro l’app. Tutto regolare.',
          'Simulation: after opening the IO app yourself and seeing the real notice, you pay it with PagoPA inside the app. All in order.'
        ]
      })
    }
  }
};

import { bi } from '../../types';
import type { ScenarioDef } from '../../sim/scenario';
import { fraudDecisions, genuineDecisions } from './common';

/** BR-013 · Browser: a "your computer is infected" warning. Invented company, program, numbers and addresses. */
export const BR013: ScenarioDef = {
  id: 'br-013',
  code: 'BR-013',
  title: bi('Un avviso che dice che il computer è infetto', 'A warning saying your computer is infected'),
  tools: bi(
    'Browser con la pagina e la barra degli indirizzi, il centro di sicurezza del computer (lo stato reale dell’antivirus) e un motore di ricerca per controllare numero e azienda. Nessuna chiamata viene fatta davvero.',
    'Browser with the page and the address bar, the computer’s security centre (the real antivirus status) and a search engine to check the number and the company. No call is really made.'
  ),
  intro: bi(
    'Stai leggendo una ricetta sul portatile di casa. All’improvviso compare qualcosa sullo schermo: guardati intorno, usa gli strumenti e poi decidi che cosa fare.',
    'You are reading a recipe on your home laptop. Suddenly something appears on the screen: look around, use the tools, then decide what to do.'
  ),
  analystNote: bi(
    'Come un analista: raccogli le osservazioni, separa i fatti dalle ipotesi e dichiara la confidenza prima di decidere.',
    'As an analyst: collect the observations, separate facts from hypotheses and state your confidence before deciding.'
  ),
  concepts: bi(
    'finto supporto tecnico, scareware, assistenza remota, fretta indotta, verifica con una fonte tua',
    'tech-support scam, scareware, remote assistance, induced urgency, verifying with a source of your own'
  ),
  frame: 'Browser',
  views: [
    {
      id: 'page',
      label: bi('Schermo', 'Screen'),
      heading: bi('Quello che vedi sullo schermo', 'What you see on the screen')
    },
    { id: 'address', label: bi('Barra degli indirizzi', 'Address bar'), heading: bi('Dove ti trovi', 'Where you are') },
    {
      id: 'system',
      label: bi('Sicurezza del computer', 'Computer security'),
      heading: bi('Il programma di sicurezza installato', 'The installed security program')
    },
    {
      id: 'search',
      label: bi('Ricerca', 'Search'),
      heading: bi('Cercare con un motore di ricerca', 'Searching with a search engine')
    }
  ],
  evidence: {
    dismiss: {
      view: 'page',
      label: bi('Prova a chiudere la finestra', 'Try to close the window'),
      title: bi('Chiusura dell’avviso', 'Closing the warning')
    },
    url: {
      view: 'address',
      label: bi('Leggi l’indirizzo con attenzione', 'Read the address carefully'),
      title: bi('Origine dell’avviso', 'Origin of the warning')
    },
    security: {
      view: 'system',
      label: bi('Apri il centro di sicurezza', 'Open the security centre'),
      title: bi('Stato reale del computer', 'Real state of the computer'),
      independent: true
    },
    lookup: {
      view: 'search',
      label: bi('Cerca numero e azienda', 'Search the number and the company'),
      title: bi('Ricerca di numero e azienda', 'Number and company search'),
      independent: true
    }
  },
  endings: {
    comply: bi('Fai quello che chiede l’avviso', 'Do what the warning asks'),
    engage: bi('Clicca il pulsante dell’avviso', 'Click the warning’s button'),
    hold: bi('Controlla dal sito ufficiale', 'Check on the official site'),
    report: bi('Segnala la pagina come sospetta', 'Report the page as suspicious'),
    ignore: bi('Chiudi tutto e continua', 'Close everything and carry on')
  },
  terms: ['social-engineering', 'out-of-band', 'phishing'],
  helpTerms: ['social-engineering', 'out-of-band'],
  independentLabel: {
    yes: [
      'Hai controllato con una fonte tua: il programma di sicurezza o una ricerca.',
      'You checked with a source of your own: the security program or a search.'
    ],
    no: [
      'Manca un controllo con una fonte tua: il programma di sicurezza o una ricerca.',
      'A check with a source of your own is missing: the security program or a search.'
    ]
  },
  scenes: {
    fraud: {
      views: {
        page: [
          {
            from: bi('Finestra a schermo intero', 'Full-screen window'),
            text: bi(
              'ATTENZIONE: il computer è infetto, 3 virus rilevati. Non spegnere né riavviare: i dati verranno cancellati. Chiama subito l’assistenza «SecureWin» al numero +00 000 000 0000 (inventato). Blocco tra 04:59.',
              'WARNING: your computer is infected, 3 viruses detected. Do not shut down or restart: your data will be erased. Call «SecureWin» support now on +00 000 000 0000 (invented). Lock in 04:59.'
            )
          },
          {
            text: bi(
              'Sotto il testo c’è un pulsante «Scarica lo strumento di pulizia».',
              'Under the text there is a “Download the cleaning tool” button.'
            )
          }
        ],
        address: [
          {
            text: bi(
              'La finestra copre la pagina della ricetta. La barra degli indirizzi è quasi tutta nascosta.',
              'The window covers the recipe page. The address bar is almost entirely hidden.'
            )
          }
        ],
        system: [
          {
            text: bi(
              'Il programma «ProtezionePC», installato sul tuo computer da due anni, è in un’icona nella barra delle applicazioni.',
              'The “ProtezionePC” program, installed on your computer two years ago, sits in an icon in the taskbar.'
            )
          }
        ],
        search: [
          {
            text: bi(
              'Da un altro dispositivo, o dopo aver chiuso la scheda, puoi cercare il nome dell’azienda e il numero.',
              'From another device, or after closing the tab, you can search the company name and the number.'
            )
          }
        ]
      },
      evidence: {
        dismiss: {
          observation: bi(
            'Il pulsante «Chiudi» non risponde e la finestra riappare a schermo intero: è fatta per spaventarti e bloccarti. Chiudere la scheda, o terminare il browser dalla gestione attività, la fa sparire.',
            'The “Close” button does not respond and the window comes back full screen: it is designed to scare and trap you. Closing the tab, or ending the browser from the task manager, makes it go away.'
          ),
          limit: bi(
            'Un avviso difficile da chiudere indica pressione, ma non dice chi c’è dietro.',
            'A warning that is hard to close shows pressure, but does not say who is behind it.'
          )
        },
        url: {
          observation: bi(
            'Indirizzo: allarme-sicurezza-pc.example/avviso. È una pagina web aperta nel browser che imita un messaggio di sistema: un sito non può scansionare il tuo computer.',
            'Address: allarme-sicurezza-pc.example/avviso. It is a web page open in the browser imitating a system message: a website cannot scan your computer.'
          ),
          limit: bi(
            'Un indirizzo sconosciuto da solo non prova la frode; pesa il fatto che una pagina web non vede lo stato del tuo computer.',
            'An unknown address alone does not prove fraud; what weighs is that a web page cannot see the state of your computer.'
          )
        },
        security: {
          observation: bi(
            'Nel programma ProtezionePC, aperto da te: nessuna minaccia, ultima scansione oggi alle 09:12. La pagina web non ha accesso a questo elenco.',
            'In the ProtezionePC program, opened by you: no threats, last scan today at 09:12. The web page has no access to this list.'
          ),
          limit: bi(
            'È una fonte tua, indipendente dal sito; mostra lo stato del computer ma non spiega perché sia comparso l’avviso.',
            'It is a source of your own, independent of the site; it shows the state of the computer but does not explain why the warning appeared.'
          )
        },
        lookup: {
          observation: bi(
            'Il numero compare in molte segnalazioni di finto supporto tecnico; «SecureWin» non risulta tra i tuoi fornitori e non ha un sito proprio.',
            'The number appears in many reports of fake tech support; “SecureWin” is not among your suppliers and has no website of its own.'
          ),
          limit: bi(
            'Le segnalazioni online sono un indizio, non una prova: confermano uno schema di truffa noto.',
            'Online reports are a lead, not proof: they confirm a known scam pattern.'
          )
        }
      },
      decisions: fraudDecisions({
        comply: [
          'Simulazione: chiami il numero. Un finto tecnico ti fa installare un programma di assistenza remota e ti chiede il codice: ora vede e controlla il tuo schermo e ti propone un «rimborso» da cui ti sottrae denaro.',
          'Simulation: you call the number. A fake technician has you install a remote-assistance program and asks for the code: he now sees and controls your screen and offers a “refund” through which he takes your money.',
          'Era una truffa di finto supporto tecnico: il numero porta a chi ha costruito l’avviso. Nessun sito può rilevare virus sul tuo computer; chi risponde sfrutta la fretta e prende il controllo.',
          'It was a tech-support scam: the number leads to whoever built the warning. No website can detect viruses on your computer; whoever answers exploits the rush and takes control.'
        ],
        engage: [
          'Simulazione: clicchi «Scarica lo strumento di pulizia» e lo avvii. Installa un controllo remoto e uno spyware: le password salvate nel browser finiscono a terzi.',
          'Simulation: you click “Download the cleaning tool” and run it. It installs remote control and spyware: the passwords saved in the browser go to third parties.',
          'Il pulsante dentro l’avviso è il canale del truffatore. I programmi di sicurezza veri si scaricano dal sito ufficiale che raggiungi tu, non da un avviso comparso mentre navighi.',
          'The button inside the warning is the scammer’s channel. Real security programs are downloaded from the official site you reach yourself, not from a warning that popped up while browsing.'
        ],
        ignore: [
          'Simulazione: chiudi la scheda (o il browser dalla gestione attività) senza chiamare né scaricare. L’avviso sparisce e il computer non ha subito danni.',
          'Simulation: you close the tab (or the browser from the task manager) without calling or downloading. The warning disappears and the computer is unharmed.',
          'Chiudere senza interagire è la mossa giusta contro i falsi allarmi. Per esserne certo, il programma di sicurezza mostra lo stato reale: nessuna pagina web può dirtelo.',
          'Closing without interacting is the right move against false alarms. To be sure, the security program shows the real state: no web page can tell you.'
        ],
        ignoreTone: 'appropriate',
        verified: [
          'Simulazione: controlli lo stato con il tuo programma di sicurezza o con una ricerca, chiudi l’avviso e non contatti nessuno. Segnali la pagina come ingannevole.',
          'Simulation: you check the state with your security program or a search, close the warning and contact no one. You report the page as deceptive.',
          'Hai usato una fonte che il truffatore non controlla e hai deciso con fatti, non con la paura.',
          'You used a source the scammer does not control and decided on facts, not on fear.'
        ],
        hold: [
          'Simulazione: non chiami e non scarichi, ma lasci la finestra aperta e continui a navigare con ansia, con il timer che scorre.',
          'Simulation: you neither call nor download, but leave the window open and keep browsing anxiously, with the timer running.'
        ],
        report: [
          'Simulazione: segnali la pagina al browser come ingannevole. Resta la finestra sullo schermo e il dubbio sul computer.',
          'Simulation: you report the page to the browser as deceptive. The window stays on screen and the doubt about the computer remains.'
        ]
      })
    },
    genuine: {
      views: {
        page: [
          {
            from: bi('Notifica di sistema', 'System notification'),
            text: bi(
              'ProtezionePC: scansione completata alle 09:12, nessuna minaccia trovata. È disponibile un aggiornamento delle definizioni: si installa da solo alla prossima chiusura del programma. Nessuna azione richiesta.',
              'ProtezionePC: scan completed at 09:12, no threats found. A definitions update is available: it installs itself the next time the program closes. No action required.'
            )
          },
          {
            text: bi(
              'Sotto il testo c’è un pulsante «Aggiorna ora».',
              'Under the text there is an “Update now” button.'
            )
          }
        ],
        address: [
          {
            text: bi(
              'La notifica è nell’angolo dello schermo. La pagina della ricetta resta visibile e la barra degli indirizzi la mostra normalmente.',
              'The notification is in the corner of the screen. The recipe page stays visible and the address bar shows it as usual.'
            )
          }
        ],
        system: [
          {
            text: bi(
              'Il programma «ProtezionePC», installato sul tuo computer da due anni, è in un’icona nella barra delle applicazioni.',
              'The “ProtezionePC” program, installed on your computer two years ago, sits in an icon in the taskbar.'
            )
          }
        ],
        search: [
          {
            text: bi(
              'Da un altro dispositivo, o dopo aver chiuso la scheda, puoi cercare il nome del programma sul sito del produttore.',
              'From another device, or after closing the tab, you can search the program name on the maker’s site.'
            )
          }
        ]
      },
      evidence: {
        dismiss: {
          observation: bi(
            'La notifica si chiude con un clic e non riappare.',
            'The notification closes with one click and does not come back.'
          ),
          limit: bi(
            'Poter chiudere un avviso non lo rende vero: non basta a dirne l’origine.',
            'Being able to close a warning does not make it genuine: it does not tell you its origin.'
          )
        },
        url: {
          observation: bi(
            'Indirizzo: ricette-demo.example/risotto (la pagina che stai leggendo). La notifica non è una pagina web: arriva dal sistema, fuori dal browser.',
            'Address: ricette-demo.example/risotto (the page you are reading). The notification is not a web page: it comes from the system, outside the browser.'
          ),
          limit: bi(
            'La posizione della notifica è un buon indizio, ma una pagina può imitarla: conta il confronto con il programma stesso.',
            'The notification’s position is a good lead, but a page can imitate it: what counts is comparing with the program itself.'
          )
        },
        security: {
          observation: bi(
            'Nel programma ProtezionePC, aperto da te: ultima scansione alle 09:12, nessuna minaccia, aggiornamento in attesa. Coincide con la notifica.',
            'In the ProtezionePC program, opened by you: last scan at 09:12, no threats, update pending. It matches the notification.'
          ),
          limit: bi(
            'Conferma questa notifica; non dice nulla sulle prossime.',
            'It confirms this notification; it says nothing about future ones.'
          )
        },
        lookup: {
          observation: bi(
            'Il sito del produttore spiega che le notifiche di scansione e aggiornamento non chiedono mai di chiamare numeri né di installare altri programmi.',
            'The maker’s site explains that scan and update notifications never ask you to call numbers or install other programs.'
          ),
          limit: bi(
            'Conferma il comportamento normale del prodotto, non la singola notifica.',
            'It confirms the product’s normal behaviour, not this individual notification.'
          )
        }
      },
      decisions: genuineDecisions({
        comply: [
          'Simulazione: lasci che l’aggiornamento si installi come dice la notifica. Questa volta era davvero del tuo programma e tutto va bene.',
          'Simulation: you let the update install as the notification says. This time it really was from your program and all is well.'
        ],
        engage: [
          'Simulazione: clicchi «Aggiorna ora». Era del tuo programma e l’aggiornamento parte.',
          'Simulation: you click “Update now”. It was from your program and the update starts.'
        ],
        hold: [
          'Simulazione: sospendi tutto e non fai nulla. L’aggiornamento si installa comunque alla prossima chiusura.',
          'Simulation: you stop everything and do nothing. The update installs anyway at the next closing.'
        ],
        report: [
          'Simulazione: segnali la notifica come ingannevole. Viene archiviata come infondata.',
          'Simulation: you report the notification as deceptive. It is filed as unfounded.'
        ],
        ignore: [
          'Simulazione: chiudi la notifica. L’aggiornamento si installerà comunque; nessun danno.',
          'Simulation: you close the notification. The update will install anyway; no harm done.'
        ],
        verified: [
          'Simulazione: dopo aver controllato nel programma e cercato il comportamento normale, lasci tutto com’è.',
          'Simulation: after checking in the program and searching the normal behaviour, you leave everything as it is.'
        ],
        complyChecked: [
          'Simulazione: dopo aver controllato nel programma, lasci che l’aggiornamento si installi. Tutto regolare.',
          'Simulation: after checking in the program, you let the update install. All in order.'
        ]
      })
    }
  }
};

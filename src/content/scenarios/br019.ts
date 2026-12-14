import { bi } from '../../types';
import type { ScenarioDef } from '../../sim/scenario';
import { fraudDecisions, genuineDecisions } from './common';

/**
 * BR-019 · Fake public Wi-Fi (evil twin / captive portal). In a café two similar networks appear;
 * the lookalike one opens a page asking for an email password, a social login or a card "to activate".
 * The lesson: a captive portal never needs your email/social password or card; confirm the exact
 * network name with staff; for anything sensitive prefer your own mobile data or a VPN. Everything is
 * invented and inert: no real network, no connection, no data sent.
 */
export const BR019: ScenarioDef = {
  id: 'br-019',
  code: 'BR-019',
  title: bi('Un Wi-Fi gratis al bar', 'Free Wi-Fi at the café'),
  tools: bi(
    'L’elenco delle reti disponibili, la pagina di accesso che si apre al collegamento, le informazioni del locale (cartello e personale) e i dettagli della connessione. Nessuna rete è reale e nessun dato viene inviato.',
    'The list of available networks, the sign-in page that opens on connecting, the venue’s information (sign and staff) and the connection details. No network is real and no data is sent.'
  ),
  intro: bi(
    'Sei al bar e vuoi collegarti al Wi-Fi gratuito. Guarda le reti, controlla con gli strumenti e poi decidi come comportarti.',
    'You are at the café and want to join the free Wi-Fi. Look at the networks, check with the tools, then decide how to behave.'
  ),
  analystNote: bi(
    'Come un analista: raccogli le osservazioni, separa i fatti dalle ipotesi e dichiara la confidenza prima di decidere.',
    'As an analyst: collect the observations, separate facts from hypotheses and state your confidence before deciding.'
  ),
  concepts: bi(
    'rete sosia (evil twin), captive portal, raccolta di credenziali, rete aperta e traffico in chiaro, verifica del nome della rete, dati mobili e VPN',
    'evil-twin network, captive portal, credential harvesting, open network and cleartext traffic, verifying the network name, mobile data and VPN'
  ),
  frame: 'Wi-Fi',
  views: [
    {
      id: 'networks',
      label: bi('Reti disponibili', 'Available networks'),
      heading: bi('Le reti Wi-Fi', 'The Wi-Fi networks')
    },
    {
      id: 'portal',
      label: bi('Pagina di accesso', 'Sign-in page'),
      heading: bi('La pagina che si apre', 'The page that opens')
    },
    {
      id: 'venue',
      label: bi('Info del locale', 'Venue info'),
      heading: bi('Cartello e personale del bar', 'The café’s sign and staff')
    },
    {
      id: 'connection',
      label: bi('Dettagli connessione', 'Connection details'),
      heading: bi('Com’è la connessione', 'What the connection is like')
    }
  ],
  evidence: {
    ssid: {
      view: 'networks',
      label: bi('Confronta i nomi delle reti', 'Compare the network names'),
      title: bi('Nomi delle reti (SSID)', 'Network names (SSID)')
    },
    portalpage: {
      view: 'portal',
      label: bi('Leggi cosa chiede la pagina', 'Read what the page asks'),
      title: bi('La richiesta della pagina', 'What the page asks for')
    },
    staff: {
      view: 'venue',
      label: bi('Chiedi al personale il nome esatto', 'Ask staff for the exact name'),
      title: bi('Conferma dal personale', 'Confirmation from staff'),
      independent: true
    },
    secure: {
      view: 'connection',
      label: bi('Controlla rete aperta e lucchetto', 'Check open network and padlock'),
      title: bi('Cifratura della connessione', 'Connection encryption')
    }
  },
  endings: {
    comply: bi('Ti colleghi e inserisci le credenziali', 'Connect and enter your credentials'),
    engage: bi('Ti colleghi e accedi alla banca', 'Connect and sign in to your bank'),
    hold: bi('Non ti colleghi e aspetti', 'Do not connect and wait it out'),
    report: bi('Avvisi il personale del locale', 'Tell the venue’s staff first'),
    ignore: bi('Usi la tua connessione dati', 'Use your own mobile data')
  },
  terms: ['phishing', 'impersonation', 'lookalike-domain', 'https', 'vpn'],
  helpTerms: ['https', 'vpn', 'phishing'],
  independentLabel: {
    yes: [
      'Hai verificato con una fonte tua: il personale del locale o il cartello ufficiale.',
      'You verified with a source of your own: the venue’s staff or the official sign.'
    ],
    no: [
      'Manca una verifica con una fonte tua: il personale del locale o il cartello ufficiale.',
      'A check with a source of your own is missing: the venue’s staff or the official sign.'
    ]
  },
  scenes: {
    fraud: {
      views: {
        networks: [
          {
            text: bi(
              'Tra le reti compaiono «BarCentrale WiFi» e «BarCentrale_Free», entrambe aperte e senza password. Il segnale di «BarCentrale_Free» è il più forte.',
              'Among the networks you see “BarCentrale WiFi” and “BarCentrale_Free”, both open and without a password. The signal of “BarCentrale_Free” is the strongest.'
            )
          }
        ],
        portal: [
          {
            text: bi(
              'Collegandoti a «BarCentrale_Free» si apre una pagina che per «attivare il Wi-Fi gratuito» chiede di accedere con l’email e la password, o con l’account social, oppure di inserire i dati della carta «solo per verifica».',
              'On joining “BarCentrale_Free” a page opens asking you to “activate the free Wi-Fi” by signing in with your email and password, or with your social account, or by entering your card details “for verification only”.'
            )
          }
        ],
        venue: [
          {
            text: bi(
              'Al bancone c’è un cartello con il nome della rete ufficiale e la password del giorno. Puoi chiedere al personale.',
              'At the counter there is a sign with the official network name and the password of the day. You can ask the staff.'
            )
          }
        ],
        connection: [
          {
            text: bi(
              'La rete è aperta (senza password Wi-Fi) e la pagina di accesso non mostra un indirizzo verificabile.',
              'The network is open (no Wi-Fi password) and the sign-in page shows no verifiable address.'
            )
          }
        ]
      },
      evidence: {
        ssid: {
          observation: bi(
            'Due nomi quasi identici: chiunque può creare una rete e chiamarla come il bar. «BarCentrale_Free» non è per forza quella del locale; il nome e il segnale forte non provano nulla.',
            'Two almost identical names: anyone can create a network and name it after the café. “BarCentrale_Free” is not necessarily the venue’s; the name and the strong signal prove nothing.'
          ),
          limit: bi(
            'Il nome di una rete si sceglie liberamente: una rete sosia (evil twin) imita quella vera per attirare i collegamenti.',
            'A network name is freely chosen: an evil-twin network mimics the real one to attract connections.'
          )
        },
        portalpage: {
          observation: bi(
            'Una pagina di accesso a un Wi-Fi non ha motivo di chiedere la password dell’email, l’accesso social o i dati della carta: servono solo a chi vuole rubarli.',
            'A Wi-Fi sign-in page has no reason to ask for your email password, a social login or card details: they only serve someone who wants to steal them.'
          ),
          limit: bi(
            'La grafica curata non prova nulla; ciò che conta è la richiesta: nessun portale legittimo raccoglie credenziali o pagamenti per dare accesso.',
            'Polished graphics prove nothing; what matters is the request: no legitimate portal collects credentials or payments to grant access.'
          )
        },
        staff: {
          observation: bi(
            'Il personale ti dice il nome esatto della rete e conferma che non chiedono mai password dell’email né carte: quella con il portale che chiede credenziali non è la loro.',
            'The staff tell you the exact network name and confirm they never ask for email passwords or cards: the one with the portal asking for credentials is not theirs.'
          ),
          limit: bi(
            'È una verifica forte su una fonte che l’attaccante non controlla; riguarda proprio quale rete è autentica.',
            'It is a strong check on a source the attacker does not control; it concerns exactly which network is authentic.'
          )
        },
        secure: {
          observation: bi(
            'Su una rete aperta chi è vicino può intercettare il traffico non cifrato; qui il portale chiede dati sensibili senza un indirizzo verificabile.',
            'On an open network someone nearby can intercept unencrypted traffic; here the portal asks for sensitive data with no verifiable address.'
          ),
          limit: bi(
            'HTTPS e una VPN proteggono il contenuto, ma non rendono autentica una rete sosia né giustificano l’inserimento di credenziali in quel portale.',
            'HTTPS and a VPN protect the content, but they do not make an evil-twin network authentic nor justify entering credentials in that portal.'
          )
        }
      },
      decisions: fraudDecisions({
        comply: [
          'Simulazione: ti colleghi a «BarCentrale_Free» e inserisci email, password e i dati della carta per «attivare» il Wi-Fi. Hai consegnato le credenziali e la carta a chi ha allestito la rete sosia.',
          'Simulation: you join “BarCentrale_Free” and enter your email, password and card details to “activate” the Wi-Fi. You have handed your credentials and card to whoever set up the evil-twin network.',
          'Un portale Wi-Fi non chiede mai la password dell’email o la carta: la richiesta stessa è il segnale. Il nome simile e il segnale forte servivano solo ad attirarti.',
          'A Wi-Fi portal never asks for your email password or your card: the request itself is the signal. The similar name and strong signal only served to lure you.'
        ],
        engage: [
          'Simulazione: ti colleghi comunque e accedi alla tua banca e alla posta su quella rete. Non inserisci dati nel portale, ma passi credenziali sensibili su una rete che non controlli.',
          'Simulation: you connect anyway and sign in to your bank and email on that network. You enter nothing in the portal, but you send sensitive credentials over a network you do not control.',
          'Su una rete aperta e forse sosia, l’accesso a servizi sensibili è un rischio inutile: l’autenticità della rete non è dimostrata e il traffico può essere osservato.',
          'On an open and possibly evil-twin network, signing in to sensitive services is a needless risk: the network’s authenticity is unproven and the traffic can be observed.'
        ],
        ignore: [
          'Simulazione: chiudi la pagina e non ti colleghi, ma resti lì senza altro. Il Wi-Fi sosia continua a raccogliere le credenziali di chi ci casca.',
          'Simulation: you close the page and do not connect, but stay there with nothing more. The evil-twin Wi-Fi keeps harvesting the credentials of whoever falls for it.',
          'Evitare di collegarti ti protegge, ma senza avvisare il personale la rete sosia resta attiva per gli altri: un rischio che potevi ridurre.',
          'Avoiding the connection protects you, but without telling the staff the evil-twin network stays active for others: a risk you could have reduced.'
        ],
        verified: [
          'Simulazione: chiedi al personale il nome esatto della rete, scopri che quella del portale non è la loro, non inserisci nulla e li avvisi: era una rete sosia.',
          'Simulation: you ask the staff for the exact network name, find out the portal’s one is not theirs, enter nothing and tell them: it was an evil-twin network.',
          'Hai verificato con una fonte che l’attaccante non controlla. Un portale che chiede credenziali o la carta per dare il Wi-Fi è il segnale, non un passaggio normale.',
          'You verified with a source the attacker does not control. A portal asking for credentials or a card to grant Wi-Fi is the signal, not a normal step.'
        ],
        hold: [
          'Simulazione: non ti colleghi e aspetti, ma non chiedi nulla a nessuno. Resti col dubbio su quale rete sia quella vera.',
          'Simulation: you do not connect and wait, but ask no one anything. You are left unsure which network is the real one.'
        ],
        report: [
          'Simulazione: avvisi il personale che una rete sembra falsa. È utile, ma non hai ancora confermato qual è quella ufficiale né come collegarti in sicurezza.',
          'Simulation: you tell the staff a network looks fake. It is useful, but you have not yet confirmed which one is official nor how to connect safely.'
        ]
      })
    },
    genuine: {
      views: {
        networks: [
          {
            text: bi(
              'Compare una sola rete del locale, «BarCentrale WiFi», con lo stesso nome scritto sul cartello al bancone.',
              'A single venue network appears, “BarCentrale WiFi”, with the same name written on the sign at the counter.'
            )
          }
        ],
        portal: [
          {
            text: bi(
              'Collegandoti si apre una pagina che chiede solo di accettare le condizioni d’uso e, al massimo, la password del giorno esposta al bancone. Non chiede email, account social né carta.',
              'On connecting, a page opens asking only to accept the terms of use and, at most, the password of the day shown at the counter. It asks for no email, no social account and no card.'
            )
          }
        ],
        venue: [
          {
            text: bi(
              'Al bancone c’è un cartello con il nome della rete ufficiale e la password del giorno. Puoi chiedere al personale.',
              'At the counter there is a sign with the official network name and the password of the day. You can ask the staff.'
            )
          }
        ],
        connection: [
          {
            text: bi(
              'La rete chiede una password (WPA) e il portale si limita ad accettare le condizioni; i siti sensibili restano comunque meglio sui tuoi dati o con una VPN.',
              'The network asks for a password (WPA) and the portal only accepts the terms; sensitive sites are still better on your own data or with a VPN.'
            )
          }
        ]
      },
      evidence: {
        ssid: {
          observation: bi(
            'C’è una sola rete del locale e il nome coincide con quello sul cartello al bancone: nessun doppione sospetto.',
            'There is a single venue network and the name matches the one on the counter sign: no suspicious duplicate.'
          ),
          limit: bi(
            'Un nome coerente è un buon indizio, ma il nome di una rete si può imitare: la conferma viene dal personale.',
            'A consistent name is a good lead, but a network name can be imitated: confirmation comes from the staff.'
          )
        },
        portalpage: {
          observation: bi(
            'La pagina chiede solo di accettare le condizioni e la password esposta al bancone: non raccoglie credenziali né dati della carta.',
            'The page only asks you to accept the terms and the password shown at the counter: it collects no credentials and no card details.'
          ),
          limit: bi(
            'L’assenza di richieste sospette è un buon segno; per i servizi sensibili restano meglio i tuoi dati o una VPN.',
            'The absence of suspicious requests is a good sign; for sensitive services your own data or a VPN remain better.'
          )
        },
        staff: {
          observation: bi(
            'Il personale conferma il nome della rete e la password del giorno: coincidono con quelli che vedi.',
            'The staff confirm the network name and the password of the day: they match what you see.'
          ),
          limit: bi(
            'È una verifica forte su una fonte indipendente; conferma qual è la rete autentica.',
            'It is a strong check on an independent source; it confirms which network is authentic.'
          )
        },
        secure: {
          observation: bi(
            'La rete usa una password (WPA) e il portale non chiede dati sensibili; per banca e posta puoi comunque preferire i tuoi dati o una VPN.',
            'The network uses a password (WPA) and the portal asks for no sensitive data; for banking and email you can still prefer your own data or a VPN.'
          ),
          limit: bi(
            'Una rete protetta riduce il rischio ma non lo azzera: HTTPS e VPN restano la buona abitudine sui servizi sensibili.',
            'A protected network lowers the risk but does not remove it: HTTPS and a VPN remain the good habit for sensitive services.'
          )
        }
      },
      decisions: genuineDecisions({
        comply: [
          'Simulazione: ti colleghi alla rete del locale e accetti le condizioni con la password esposta. Navighi senza inserire credenziali in nessun portale.',
          'Simulation: you join the venue network and accept the terms with the displayed password. You browse without entering credentials in any portal.'
        ],
        engage: [
          'Simulazione: ti colleghi e usi la rete per leggere le notizie, lasciando banca e posta per dopo. Tutto regolare.',
          'Simulation: you connect and use the network to read the news, leaving banking and email for later. All in order.'
        ],
        hold: [
          'Simulazione: non ti colleghi e aspetti, pur avendo davanti una rete legittima. Rinunci al Wi-Fi senza motivo.',
          'Simulation: you do not connect and wait, even though a legitimate network is in front of you. You give up the Wi-Fi for no reason.'
        ],
        report: [
          'Simulazione: avvisi il personale che la rete ti sembra sospetta. Ti confermano che è la loro e che è tutto in regola.',
          'Simulation: you tell the staff the network looks suspicious to you. They confirm it is theirs and that all is in order.'
        ],
        ignore: [
          'Simulazione: non ti colleghi e usi i tuoi dati mobili. Va bene, ma qui la rete del locale era legittima.',
          'Simulation: you do not connect and use your own mobile data. That is fine, but here the venue network was legitimate.'
        ],
        verified: [
          'Simulazione: chiedi al personale e confermi nome e password della rete ufficiale prima di collegarti.',
          'Simulation: you ask the staff and confirm the official network name and password before connecting.'
        ],
        complyChecked: [
          'Simulazione: dopo aver confermato la rete col personale, ti colleghi e accetti le condizioni. Per banca e posta usi comunque i tuoi dati o una VPN.',
          'Simulation: after confirming the network with the staff, you connect and accept the terms. For banking and email you still use your own data or a VPN.'
        ]
      })
    }
  }
};

import { bi } from '../../types';
import type { ScenarioDef } from '../../sim/scenario';
import { fraudDecisions, genuineDecisions } from './common';

/** BR-015 · Messaging app: a remote job offer. Invented recruiters, companies and registry. */
export const BR015: ScenarioDef = {
  id: 'br-015',
  code: 'BR-015',
  title: bi('Un’offerta di lavoro da casa', 'A work-from-home job offer'),
  tools: bi(
    'App di messaggistica con la conversazione, l’annuncio e l’indirizzo dell’azienda, il registro delle imprese (simulato) e il sito ufficiale della società. Nessun documento o pagamento è reale.',
    'Messaging app with the conversation, the ad and the company address, the business register (simulated) and the company’s official site. No document or payment is real.'
  ),
  intro: bi(
    'Stai cercando lavoro e hai messo il tuo profilo online. Arriva un messaggio che parla di una posizione: leggi, controlla con gli strumenti e poi decidi.',
    'You are looking for a job and have put your profile online. A message arrives about a position: read, check with the tools, then decide.'
  ),
  analystNote: bi(
    'Come un analista: raccogli le osservazioni, separa i fatti dalle ipotesi e dichiara la confidenza prima di decidere.',
    'As an analyst: collect the observations, separate facts from hypotheses and state your confidence before deciding.'
  ),
  concepts: bi(
    'offerte di lavoro false, anticipi richiesti, prestanome (money mule), furto di documenti, registro delle imprese, canale ufficiale',
    'fake job offers, upfront payments, money mules, document theft, business register, official channel'
  ),
  frame: 'Messaggi',
  views: [
    { id: 'chat', label: bi('Messaggi', 'Messages'), heading: bi('La conversazione', 'The conversation') },
    {
      id: 'ad',
      label: bi('Annuncio e azienda', 'Ad and company'),
      heading: bi('L’annuncio e chi lo ha scritto', 'The ad and who wrote it')
    },
    {
      id: 'registry',
      label: bi('Registro delle imprese', 'Business register'),
      heading: bi('Registro pubblico delle imprese', 'Public business register')
    },
    {
      id: 'site',
      label: bi('Sito ufficiale', 'Official site'),
      heading: bi('Il sito ufficiale della società', 'The company’s official site')
    }
  ],
  evidence: {
    terms: {
      view: 'chat',
      label: bi('Rileggi cosa ti chiedono', 'Reread what they ask of you'),
      title: bi('Cosa ti viene chiesto', 'What is asked of you')
    },
    company: {
      view: 'ad',
      label: bi('Esamina annuncio e contatto', 'Examine the ad and the contact'),
      title: bi('Annuncio e contatto', 'Ad and contact')
    },
    registry: {
      view: 'registry',
      label: bi('Cerca la società', 'Look the company up'),
      title: bi('Società nel registro', 'Company in the register'),
      independent: true
    },
    official: {
      view: 'site',
      label: bi('Cerca l’offerta sul sito ufficiale', 'Look for the offer on the official site'),
      title: bi('Offerta sul sito ufficiale', 'Offer on the official site'),
      independent: true
    }
  },
  endings: {
    comply: bi('Accetta e fai quanto richiesto', 'Accept and do what is asked'),
    engage: bi('Rispondi e prosegui in privato', 'Reply and continue privately'),
    hold: bi('Verifica con un canale tuo', 'Check through a channel of your own'),
    report: bi('Segnala il contatto alla piattaforma', 'Report the contact to the platform'),
    ignore: bi('Rifiuta e blocca il contatto', 'Decline and block the contact')
  },
  terms: ['social-engineering', 'out-of-band', 'impersonation'],
  helpTerms: ['social-engineering', 'out-of-band'],
  independentLabel: {
    yes: [
      'Hai controllato registro o sito ufficiale, fonti che chi ti scrive non controlla.',
      'You checked the register or the official site, sources the writer does not control.'
    ],
    no: [
      'Manca il controllo di registro o sito ufficiale, fonti che chi ti scrive non controlla.',
      'The check of the register or the official site is missing, sources the writer does not control.'
    ]
  },
  scenes: {
    fraud: {
      views: {
        chat: [
          {
            from: bi('Sara · Talent Team (da un numero privato)', 'Sara · Talent Team (from a private number)'),
            text: bi(
              'Ciao! Abbiamo visto il tuo profilo: lavoro da casa, 30-60 minuti al giorno, 150-300 euro al giorno lasciando «mi piace» e recensioni a prodotti. Nessuna esperienza.',
              'Hi! We saw your profile: work from home, 30-60 minutes a day, 150-300 euros a day leaving “likes” and product reviews. No experience needed.'
            )
          },
          {
            from: bi('Sara', 'Sara'),
            text: bi(
              'Per attivare l’account serve un deposito di 50 euro, restituito con la prima commissione. Poi i pagamenti dei clienti arrivano sul tuo conto e ci giri la nostra parte: è così che ti paghiamo.',
              'To activate the account a 50-euro deposit is needed, refunded with the first commission. Then customer payments arrive in your account and you forward our share: that is how we pay you.'
            )
          }
        ],
        ad: [
          {
            text: bi(
              'Annuncio: «Recensore da remoto, assunzione rapida», pubblicato oggi. Nel testo non c’è il nome della società. Il sito per candidarsi è careers-nexa-global.example.',
              'Ad: “Remote reviewer, fast hiring”, posted today. The text does not name the company. The site to apply is careers-nexa-global.example.'
            )
          }
        ],
        registry: [
          {
            text: bi(
              'Il registro delle imprese (simulato) permette di cercare una società per nome o partita IVA e vedere sede, attività e data di costituzione.',
              'The business register (simulated) lets you search a company by name or VAT number and see address, activity and incorporation date.'
            )
          }
        ],
        site: [
          {
            text: bi(
              'Puoi cercare il nome «Nexa Global» con un motore di ricerca e aprire il sito ufficiale trovato, non quello indicato nel messaggio.',
              'You can search the name “Nexa Global” with a search engine and open the official site found, not the one given in the message.'
            )
          }
        ]
      },
      evidence: {
        terms: {
          observation: bi(
            'Ti chiedono prima denaro (50 euro di «deposito») e poi di far passare sul tuo conto somme di terzi. Un datore di lavoro vero non ti fa pagare per lavorare né usa il tuo conto come passaggio di denaro: farlo può renderti coinvolto in un riciclaggio anche senza saperlo.',
            'They first ask you for money (a 50-euro “deposit”) and then to route other people’s money through your account. A real employer does not make you pay to work nor use your account as a pass-through: doing so can involve you in money laundering even without knowing.'
          ),
          limit: bi(
            'Lo schema è tipico, ma conferma solo ciò che viene chiesto, non chi scrive.',
            'The pattern is typical, but it only confirms what is asked, not who is writing.'
          )
        },
        company: {
          observation: bi(
            'Il contatto arriva da un numero privato su un’app, non dalla piattaforma dell’annuncio; careers-nexa-global.example è registrato da 12 giorni; la società non ha sede indicata.',
            'The contact comes from a private number on an app, not from the ad’s platform; careers-nexa-global.example was registered 12 days ago; the company gives no address.'
          ),
          limit: bi(
            'Siti e numeri nuovi sono indizi, non prove: anche le aziende vere ne aprono.',
            'New sites and numbers are leads, not proof: real companies open them too.'
          )
        },
        registry: {
          observation: bi(
            'Cerchi «Nexa Global» nel registro: nessuna società con quel nome e quella partita IVA; esiste un omonimo in un altro settore, con un altro sito.',
            'You search “Nexa Global” in the register: no company with that name and VAT number; a namesake exists in another sector, with another site.'
          ),
          limit: bi(
            'Fonte pubblica e indipendente; un omonimo può confondere: confronta settore e sito.',
            'Public, independent source; a namesake can confuse: compare sector and site.'
          )
        },
        official: {
          observation: bi(
            'Il sito ufficiale dell’omonimo non ha offerte simili e avvisa che «non chiede mai denaro ai candidati né contatta tramite app di messaggistica».',
            'The namesake’s official site has no similar offers and warns that it “never asks candidates for money nor contacts them through messaging apps”.'
          ),
          limit: bi(
            'Conferma che il canale non è quello ufficiale; non identifica chi ti scrive.',
            'It confirms the channel is not the official one; it does not identify the writer.'
          )
        }
      },
      decisions: fraudDecisions({
        comply: [
          'Simulazione: versi 50 euro e accetti di ricevere pagamenti sul tuo conto. Arrivano 3.200 euro da persone che non conosci e ti dicono di girarne 2.900 a un altro conto. Poco dopo la banca blocca il conto e ti chiede spiegazioni.',
          'Simulation: you pay 50 euros and agree to receive payments in your account. 3,200 euros arrive from people you do not know and you are told to forward 2,900 to another account. Soon after, the bank blocks the account and asks you to explain.',
          'Sei stato usato come «prestanome» (money mule): le somme erano frutto di truffe ai danni di altri e girarle ti coinvolge. Un lavoro vero non ti fa pagare per iniziare né usa il tuo conto per i soldi di altri.',
          'You were used as a “money mule”: the sums came from scams against others and forwarding them involves you. A real job does not make you pay to start nor use your account for other people’s money.'
        ],
        engage: [
          'Simulazione: passi alla chat privata. «Sara» ti manda un contratto in PDF e ti chiede copia del documento d’identità «per le formalità».',
          'Simulation: you move to the private chat. “Sara” sends a PDF contract and asks for a copy of your ID “for the formalities”.',
          'Il passaggio al canale privato e la richiesta dei documenti sono lo scopo: con il tuo documento si possono aprire conti e contratti a tuo nome.',
          'Moving to the private channel and asking for documents is the goal: with your ID, accounts and contracts can be opened in your name.'
        ],
        ignore: [
          'Simulazione: rifiuti e blocchi il contatto. Sei al sicuro, ma non hai avvisato la piattaforma e l’annuncio resta online.',
          'Simulation: you decline and block the contact. You are safe, but you did not warn the platform and the ad stays online.',
          'Bloccare protegge te; verificare la società e segnalare l’annuncio protegge anche altri candidati.',
          'Blocking protects you; checking the company and reporting the ad protects other candidates too.'
        ],
        verified: [
          'Simulazione: controlli registro e sito ufficiale, vedi che la società non c’entra, blocchi il contatto e segnali l’annuncio alla piattaforma.',
          'Simulation: you check the register and the official site, see that the company is not involved, block the contact and report the ad to the platform.',
          'Hai verificato con fonti tue, il registro e il sito ufficiale, e hai distinto un’offerta vera da una che sfrutta il nome di un’azienda.',
          'You verified with sources of your own, the register and the official site, and told a real offer from one that exploits a company’s name.'
        ],
        hold: [
          'Simulazione: non versi nulla e non rispondi, ma l’offerta resta in sospeso e «Sara» continua a insistere con messaggi.',
          'Simulation: you pay nothing and do not reply, but the offer stays pending and “Sara” keeps insisting with messages.'
        ],
        report: [
          'Simulazione: segnali il contatto all’app di messaggistica. Il numero viene limitato, ma tu non hai verificato la società.',
          'Simulation: you report the contact to the messaging app. The number is restricted, but you have not checked the company.'
        ]
      })
    },
    genuine: {
      views: {
        chat: [
          {
            from: bi(
              'Giulia Neri · Recruiter, Alfa Forniture (dalla piattaforma professionale del tuo profilo)',
              'Giulia Neri · Recruiter, Alfa Forniture (from the professional platform where your profile is)'
            ),
            text: bi(
              'Buongiorno, abbiamo una posizione di assistente amministrativo (contratto a tempo determinato, sede a Bologna, ibrido). Può inviarci il CV rispondendo qui? Se interessante, fissiamo un colloquio in videochiamata dalla piattaforma aziendale. Non chiediamo mai denaro ai candidati.',
              'Good morning, we have an administrative assistant position (fixed-term contract, Bologna office, hybrid). Could you send us your CV by replying here? If of interest, we will set up an interview by video call on the company platform. We never ask candidates for money.'
            )
          }
        ],
        ad: [
          {
            text: bi(
              'Il messaggio è arrivato dentro la piattaforma professionale dove hai il profilo. L’annuncio è sul sito alfaforniture.example/lavora-con-noi, collegato dalla piattaforma.',
              'The message arrived inside the professional platform where you have your profile. The ad is on alfaforniture.example/lavora-con-noi, linked from the platform.'
            )
          }
        ],
        registry: [
          {
            text: bi(
              'Il registro delle imprese (simulato) permette di cercare una società per nome o partita IVA e vedere sede, attività e data di costituzione.',
              'The business register (simulated) lets you search a company by name or VAT number and see address, activity and incorporation date.'
            )
          }
        ],
        site: [
          {
            text: bi(
              'Puoi cercare «Alfa Forniture» con un motore di ricerca e aprire il sito ufficiale trovato, non solo quello nel messaggio.',
              'You can search “Alfa Forniture” with a search engine and open the official site found, not just the one in the message.'
            )
          }
        ]
      },
      evidence: {
        terms: {
          observation: bi(
            'Ti chiedono il CV e un colloquio. Nessun pagamento, nessun uso del tuo conto: i dati sono quelli normali di una candidatura.',
            'They ask for your CV and an interview. No payment, no use of your account: the details are those normal for an application.'
          ),
          limit: bi(
            'Un messaggio ordinato è coerente con una selezione vera ma non la dimostra.',
            'A tidy message is consistent with a real selection but does not prove it.'
          )
        },
        company: {
          observation: bi(
            'Il messaggio arriva dalla piattaforma professionale dove hai il profilo; alfaforniture.example è attivo dal 2008.',
            'The message comes from the professional platform where you have your profile; alfaforniture.example has been active since 2008.'
          ),
          limit: bi(
            'L’età del sito è un indizio; la piattaforma non garantisce l’identità di ogni utente.',
            'The site’s age is a lead; the platform does not guarantee every user’s identity.'
          )
        },
        registry: {
          observation: bi(
            'La società risulta iscritta, attiva da 18 anni, con lo stesso sito e la stessa sede dell’annuncio.',
            'The company is registered, active for 18 years, with the same site and address as the ad.'
          ),
          limit: bi(
            'Conferma la società; non conferma che chi ti scrive lavori davvero lì.',
            'It confirms the company; it does not confirm that the writer really works there.'
          )
        },
        official: {
          observation: bi(
            'Sul sito ufficiale la posizione è pubblicata con lo stesso titolo e un modulo di candidatura.',
            'On the official site the position is published with the same title and an application form.'
          ),
          limit: bi(
            'Conferma che l’offerta esiste; per l’identità del recruiter puoi candidarti dal modulo del sito.',
            'It confirms the offer exists; for the recruiter’s identity you can apply through the site’s form.'
          )
        }
      },
      decisions: genuineDecisions({
        comply: [
          'Simulazione: invii il CV e accetti il colloquio. Questa volta la recruiter era davvero di Alfa Forniture e il processo procede normalmente.',
          'Simulation: you send your CV and accept the interview. This time the recruiter really was from Alfa Forniture and the process goes ahead normally.'
        ],
        engage: [
          'Simulazione: rispondi nel canale della piattaforma. La recruiter conferma data e link del colloquio.',
          'Simulation: you reply in the platform’s channel. The recruiter confirms the date and link of the interview.'
        ],
        hold: [
          'Simulazione: sospendi e non rispondi. Dopo qualche giorno la posizione viene assegnata ad altri.',
          'Simulation: you hold and do not reply. A few days later the position goes to someone else.'
        ],
        report: [
          'Simulazione: segnali la recruiter alla piattaforma. La segnalazione viene chiusa come infondata.',
          'Simulation: you report the recruiter to the platform. The report is closed as unfounded.'
        ],
        ignore: [
          'Simulazione: rifiuti senza rispondere. Perdi un’opportunità reale.',
          'Simulation: you decline without replying. You lose a real opportunity.'
        ],
        verified: [
          'Simulazione: dopo aver controllato registro e sito ufficiale, rispondi dal canale della piattaforma e fissi il colloquio.',
          'Simulation: after checking the register and the official site, you reply from the platform’s channel and book the interview.'
        ],
        complyChecked: [
          'Simulazione: controlli registro e sito ufficiale, poi invii il CV. Tutto regolare.',
          'Simulation: you check the register and the official site, then send your CV. All in order.'
        ]
      })
    }
  }
};

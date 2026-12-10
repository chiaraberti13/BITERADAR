import { pair, opt } from './helpers';
import type { Story } from '../../sim/story';

/** BR-017 · A campaign across channels: SMS, phone call and email reinforce each other. Invented everything. */
const labels = {
  open: ['Apro il collegamento', 'Open the link'] as [string, string],
  check: [
    'Controllo gli ordini nel mio account e ignoro l’SMS',
    'Check the orders in my account and ignore the text'
  ] as [string, string],
  drop: ['Ignoro e cancello', 'Ignore and delete'] as [string, string],
  doIt: ['Faccio quello che mi chiede', 'Do what they ask'] as [string, string],
  verifyCall: ['Riaggancio e controllo sull’app del corriere', 'Hang up and check the courier’s app'] as [
    string,
    string
  ],
  askMore: ['Chiedo i dettagli del pacco', 'Ask for the parcel details'] as [string, string],
  follow: ['Seguo le istruzioni dell’email', 'Follow the email’s instructions'] as [string, string],
  checkMail: ['Controllo nel mio account e poi decido', 'Check in my account and then decide'] as [string, string],
  report: ['Segnalo e cancello l’email', 'Report and delete the email'] as [string, string]
};

export const BR017_FRAUD: Story = {
  start: 'sms',
  nodes: {
    sms: {
      channel: pair(['SMS', 'Text message']),
      situation: pair([
        '«Corriere Demo: pacco in giacenza, confermi l’indirizzo entro oggi su corriere-demo-consegna.example/AB12».',
        '“Corriere Demo: parcel on hold, confirm your address today at corriere-demo-consegna.example/AB12”.'
      ]),
      checks: [
        {
          label: pair(['Guarda il mittente', 'Look at the sender']),
          result: pair([
            'Mittente: un numero mobile privato, non il nome registrato del corriere.',
            'Sender: a private mobile number, not the courier’s registered name.'
          ])
        },
        {
          label: pair(['Controlla i tuoi ordini', 'Check your orders']),
          result: pair([
            'Nel tuo account del negozio non risulta nessun ordine in consegna.',
            'In your shop account no order is in delivery.'
          ])
        }
      ],
      options: [
        opt(
          labels.open,
          'risky',
          [
            'Simulazione: la pagina chiede l’indirizzo e poi 1,49 euro di «spese» con la carta. Hai ceduto indirizzo e dati della carta.',
            'Simulation: the page asks for your address and then 1.49 euros of “fees” by card. You have given address and card details.'
          ],
          [
            'Il primo messaggio serve a raccogliere dati per i passaggi successivi.',
            'The first message collects details for the next steps.'
          ],
          'call'
        ),
        opt(
          labels.check,
          'appropriate',
          [
            'Simulazione: non risulta nessun ordine. Ignori l’SMS.',
            'Simulation: no order exists. You ignore the text.'
          ],
          [
            'Hai confrontato il messaggio con un fatto tuo: nessun ordine, nessun pacco.',
            'You compared the message with a fact of your own: no order, no parcel.'
          ],
          'call'
        ),
        opt(
          labels.drop,
          'incomplete',
          [
            'Simulazione: cancelli l’SMS senza verificare né segnalare.',
            'Simulation: you delete the text without checking or reporting.'
          ],
          [
            'Ignorare protegge te per ora; la campagna però continua su altri canali.',
            'Ignoring protects you for now; the campaign however goes on through other channels.'
          ],
          'call'
        )
      ]
    },
    call: {
      channel: pair(['Telefonata (il giorno dopo)', 'Phone call (the next day)']),
      situation: pair([
        'Un numero sconosciuto: «Servizio clienti del corriere, abbiamo un pacco bloccato a suo nome. Per sbloccarlo le arriverà un codice: me lo legge?»',
        'An unknown number: “Courier customer service, we have a parcel held in your name. To release it you will receive a code: can you read it to me?”'
      ]),
      checks: [
        {
          label: pair(['Guarda il numero', 'Look at the number']),
          result: pair([
            'Un numero mobile che non compare tra i recapiti ufficiali del corriere.',
            'A mobile number that is not among the courier’s official contacts.'
          ])
        }
      ],
      options: [
        opt(
          labels.doIt,
          'risky',
          [
            'Simulazione: leggi il codice. Era il codice per accedere al tuo account del negozio, che il truffatore ora controlla.',
            'Simulation: you read the code. It was the code to sign in to your shop account, which the scammer now controls.'
          ],
          [
            'Un codice monouso non serve mai a «sbloccare un pacco»: chi lo chiede sta entrando in un tuo account.',
            'A one-time code is never for “releasing a parcel”: whoever asks is entering one of your accounts.'
          ],
          'email'
        ),
        opt(
          labels.verifyCall,
          'appropriate',
          [
            'Simulazione: nell’app non c’è nessun pacco in giacenza a tuo nome.',
            'Simulation: in the app no parcel is held in your name.'
          ],
          [
            'Hai interrotto la conversazione e controllato da un canale tuo.',
            'You broke off the conversation and checked through a channel of your own.'
          ],
          'email'
        ),
        opt(
          labels.askMore,
          'incomplete',
          [
            'Simulazione: il chiamante dà dettagli inventati con sicurezza e ripete la richiesta del codice.',
            'Simulation: the caller gives invented details with confidence and repeats the code request.'
          ],
          [
            'Fare domande a chi chiama non è una verifica: chi mente ha risposte pronte.',
            'Asking questions of the caller is not a check: a liar has answers ready.'
          ],
          'email'
        )
      ]
    },
    email: {
      channel: pair(['Email', 'Email']),
      situation: pair([
        'Per «scusarsi» ricevi un’email: «Rimborso di 12 euro. Apri Rimborso_pacco.pdf.html e inserisci i dati della carta».',
        'To “apologise” you receive an email: “Refund of 12 euros. Open Rimborso_pacco.pdf.html and enter your card details”.'
      ]),
      checks: [
        {
          label: pair(['Esamina l’allegato', 'Examine the attachment']),
          result: pair([
            'Il tipo reale è una pagina HTML con uno script, non un PDF.',
            'The real type is an HTML page with a script, not a PDF.'
          ])
        }
      ],
      options: [
        opt(
          labels.follow,
          'risky',
          [
            'Simulazione: l’allegato apre una pagina che raccoglie i dati della carta e le credenziali.',
            'Simulation: the attachment opens a page that collects your card details and credentials.'
          ],
          [
            'Terzo canale, stesso scopo: i tre messaggi si rafforzavano a vicenda per farti sentire in una situazione reale.',
            'Third channel, same purpose: the three messages reinforced each other to make you feel it was real.'
          ]
        ),
        opt(
          labels.checkMail,
          'appropriate',
          [
            'Simulazione: nel tuo account non c’è nessun rimborso. Capisci che la campagna era una sola.',
            'Simulation: there is no refund in your account. You understand it was a single campaign.'
          ],
          [
            'Hai riconosciuto che SMS, telefonata ed email erano parti dello stesso inganno.',
            'You recognised that the text, call and email were parts of the same deception.'
          ]
        ),
        opt(
          labels.report,
          'incomplete',
          [
            'Simulazione: segnali e cancelli l’email, ma senza collegare i tre messaggi.',
            'Simulation: you report and delete the email, but without linking the three messages.'
          ],
          [
            'Segnalare è utile; collegare i messaggi aiuta anche chi analizza la campagna.',
            'Reporting is useful; linking the messages helps whoever analyses the campaign too.'
          ]
        )
      ]
    }
  }
};

export const BR017_GENUINE: Story = {
  start: 'sms',
  nodes: {
    sms: {
      channel: pair(['SMS', 'Text message']),
      situation: pair([
        '«Corriere Demo: il tuo pacco (ordine 8841) arriverà domani tra le 10 e le 13. Segui la consegna: corriere-demo.example/segui».',
        '“Corriere Demo: your parcel (order 8841) will arrive tomorrow between 10 and 1. Track it: corriere-demo.example/segui”.'
      ]),
      checks: [
        {
          label: pair(['Guarda il mittente', 'Look at the sender']),
          result: pair([
            'Mittente: il nome registrato del corriere, nella stessa conversazione dei suoi SMS precedenti.',
            'Sender: the courier’s registered name, in the same thread as its earlier texts.'
          ])
        },
        {
          label: pair(['Controlla i tuoi ordini', 'Check your orders']),
          result: pair([
            'Nel tuo account del negozio l’ordine 8841 è «in consegna» con quel corriere.',
            'In your shop account order 8841 is “out for delivery” with that courier.'
          ])
        }
      ],
      options: [
        opt(
          labels.open,
          'incomplete',
          [
            'Simulazione: la pagina mostra lo stato della consegna. Era davvero del corriere.',
            'Simulation: the page shows the delivery status. It really was from the courier.'
          ],
          [
            'Esito buono, decisione non verificata: lo stesso gesto su un SMS falso costa i dati della carta.',
            'Good outcome, unverified decision: the same move on a fake text costs your card details.'
          ],
          'call'
        ),
        opt(
          labels.check,
          'appropriate',
          [
            'Simulazione: l’ordine 8841 è in consegna: tutto coincide.',
            'Simulation: order 8841 is out for delivery: everything matches.'
          ],
          [
            'Hai confrontato il messaggio con un fatto tuo prima di agire: il metodo non dipende dall’esito.',
            'You compared the message with a fact of your own before acting: the method does not depend on the outcome.'
          ],
          'call'
        ),
        opt(
          labels.drop,
          'incomplete',
          [
            'Simulazione: cancelli l’SMS. Il pacco arriva comunque.',
            'Simulation: you delete the text. The parcel arrives anyway.'
          ],
          [
            'Nessun danno, ma non sapevi se fosse vero: un controllo ti avrebbe dato certezza.',
            'No harm, but you did not know whether it was genuine: a check would have given you certainty.'
          ],
          'call'
        )
      ]
    },
    call: {
      channel: pair(['Telefonata (il giorno dopo)', 'Phone call (the next day)']),
      situation: pair([
        'Un numero mobile: «Sono il corriere, sono davanti al portone ma non trovo il suo nome sul citofono: può scendere?». Non chiede codici né dati.',
        'A mobile number: “I am the courier, I am at your door but cannot find your name on the buzzer: can you come down?”. It asks for no codes or details.'
      ]),
      checks: [
        {
          label: pair(['Guarda il numero', 'Look at the number']),
          result: pair([
            'Il numero coincide con quello del fattorino mostrato nell’app del corriere, dove l’ordine è «in consegna».',
            'The number matches the courier’s driver shown in the courier’s app, where the order is “out for delivery”.'
          ])
        }
      ],
      options: [
        opt(
          labels.doIt,
          'incomplete',
          [
            'Simulazione: scendi e ritiri il pacco. Era il fattorino.',
            'Simulation: you go down and collect the parcel. It was the driver.'
          ],
          [
            'Qui non c’erano codici da cedere; il metodo resta: controllare nell’app prima di fidarti.',
            'There were no codes to give here; the method stays: check in the app before trusting.'
          ],
          'email'
        ),
        opt(
          labels.verifyCall,
          'appropriate',
          [
            'Simulazione: nell’app il pacco risulta «in consegna» e il numero coincide. Scendi tranquillo.',
            'Simulation: in the app the parcel is “out for delivery” and the number matches. You go down calmly.'
          ],
          ['Hai verificato con una fonte tua e poi agito.', 'You verified with a source of your own and then acted.'],
          'email'
        ),
        opt(
          labels.askMore,
          'incomplete',
          [
            'Simulazione: il fattorino conferma l’ordine e il quartiere. Scendi.',
            'Simulation: the driver confirms the order and the neighbourhood. You go down.'
          ],
          [
            'Le risposte erano giuste, ma sarebbero arrivate uguali da chi mente: serve un canale tuo.',
            'The answers were right, but would have come the same from someone lying: you need a channel of your own.'
          ],
          'email'
        )
      ]
    },
    email: {
      channel: pair(['Email', 'Email']),
      situation: pair([
        'Dal negozio: «Consegna completata, grazie! La ricevuta è nel tuo account». Nessun allegato e nessuna richiesta di dati.',
        'From the shop: “Delivered, thank you! Your receipt is in your account”. No attachment and no request for details.'
      ]),
      checks: [
        {
          label: pair(['Esamina l’allegato', 'Examine the attachment']),
          result: pair([
            'Non c’è nessun allegato: la ricevuta si trova nel tuo account, che apri dal tuo segnalibro.',
            'There is no attachment: the receipt is in your account, which you open from your bookmark.'
          ])
        }
      ],
      options: [
        opt(
          labels.follow,
          'incomplete',
          [
            'Simulazione: apri l’account dal collegamento dell’email e vedi la ricevuta. Era vera.',
            'Simulation: you open the account from the email’s link and see the receipt. It was genuine.'
          ],
          [
            'Hai agito sul canale proposto; qui andava bene, ma l’account si apre meglio dal tuo segnalibro.',
            'You acted on the channel offered; it was fine here, but the account is best opened from your bookmark.'
          ]
        ),
        opt(
          labels.checkMail,
          'appropriate',
          [
            'Simulazione: la ricevuta è nel tuo account, aperto dal tuo segnalibro: tutto coincide.',
            'Simulation: the receipt is in your account, opened from your bookmark: everything matches.'
          ],
          [
            'Hai controllato con una fonte tua: una campagna vera è coerente su tutti i canali.',
            'You checked with a source of your own: a genuine flow is consistent across every channel.'
          ]
        ),
        opt(
          labels.report,
          'incomplete',
          [
            'Simulazione: segnali un’email vera. La segnalazione viene chiusa come infondata.',
            'Simulation: you report a genuine email. The report is closed as unfounded.'
          ],
          [
            'Nessuna richiesta di dati né allegati: gli elementi non giustificavano la segnalazione.',
            'No request for details and no attachment: the elements did not justify the report.'
          ]
        )
      ]
    }
  }
};

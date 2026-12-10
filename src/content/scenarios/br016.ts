import { bi } from '../../types';
import type { ScenarioDef } from '../../sim/scenario';
import { fraudDecisions, genuineDecisions } from './common';

/** BR-016 · Messaging app at work: the "director" asks for an urgent transfer. Invented company and people. */
export const BR016: ScenarioDef = {
  id: 'br-016',
  code: 'BR-016',
  title: bi('Il direttore ti scrive in chat', 'The director writes to you in chat'),
  tools: bi(
    'App di messaggistica con la conversazione e i dati del contatto, la rubrica e l’agenda aziendali (con il numero salvato del direttore e dell’assistente), la procedura pagamenti dell’azienda. Nessun bonifico è reale.',
    'Messaging app with the conversation and contact details, the company address book and calendar (with the saved number of the director and the assistant), the company’s payment procedure. No transfer is real.'
  ),
  intro: bi(
    'Lavori nell’amministrazione di Northwind Demo e prepari i pagamenti. È pomeriggio e ti arriva un messaggio di chi ha più autorità di te: guarda, controlla con gli strumenti e poi decidi.',
    'You work in the finance office of Northwind Demo and prepare payments. It is afternoon and a message arrives from someone with more authority than you: look, check with the tools, then decide.'
  ),
  analystNote: bi(
    'Come un analista: raccogli le osservazioni, separa i fatti dalle ipotesi e dichiara la confidenza prima di decidere.',
    'As an analyst: collect the observations, separate facts from hypotheses and state your confidence before deciding.'
  ),
  concepts: bi(
    'truffa del falso direttore (CEO fraud), impersonificazione, urgenza e segretezza, procedura di pagamento, verifica fuori banda',
    'CEO fraud, impersonation, urgency and secrecy, payment procedure, out-of-band verification'
  ),
  frame: 'Northwind Demo',
  views: [
    { id: 'chat', label: bi('Messaggi', 'Messages'), heading: bi('La conversazione', 'The conversation') },
    {
      id: 'contact',
      label: bi('Contatto', 'Contact'),
      heading: bi('Chi risulta il mittente', 'Who the sender appears to be')
    },
    {
      id: 'directory',
      label: bi('Rubrica e agenda', 'Directory and calendar'),
      heading: bi('Rubrica e agenda aziendali', 'Company directory and calendar')
    },
    {
      id: 'procedure',
      label: bi('Procedura pagamenti', 'Payment procedure'),
      heading: bi('Procedura dei pagamenti', 'Payment procedure')
    }
  ],
  evidence: {
    number: {
      view: 'contact',
      label: bi('Guarda numero e foto profilo', 'Look at the number and profile photo'),
      title: bi('Numero e foto profilo', 'Number and profile photo')
    },
    agenda: {
      view: 'directory',
      label: bi('Controlla l’agenda condivisa', 'Check the shared calendar'),
      title: bi('Agenda condivisa', 'Shared calendar'),
      independent: true
    },
    call: {
      view: 'directory',
      label: bi('Chiama il numero salvato', 'Call the saved number'),
      title: bi('Chiamata al numero salvato', 'Call to the saved number'),
      independent: true
    },
    procedure: {
      view: 'procedure',
      label: bi('Leggi la procedura', 'Read the procedure'),
      title: bi('Procedura dei pagamenti', 'Payment procedure')
    }
  },
  endings: {
    comply: bi('Esegui il bonifico richiesto', 'Make the requested transfer'),
    engage: bi('Rispondi e chiedi dettagli', 'Reply and ask for details'),
    hold: bi('Sospendi e richiama il numero noto', 'Hold and call back a known number'),
    report: bi('Segnala il messaggio alla sicurezza', 'Report the message to security'),
    ignore: bi('Non rispondere e passa oltre', 'Do not reply and move on')
  },
  terms: ['bec', 'impersonation', 'out-of-band', 'social-engineering'],
  helpTerms: ['bec', 'impersonation', 'out-of-band'],
  independentLabel: {
    yes: [
      'Hai verificato con una fonte tua: agenda o numero già salvato.',
      'You verified with a source of your own: the calendar or the saved number.'
    ],
    no: [
      'Manca una verifica indipendente: agenda o numero già salvato.',
      'An independent check is missing: the calendar or the saved number.'
    ]
  },
  scenes: {
    fraud: {
      views: {
        chat: [
          {
            from: bi('Numero sconosciuto · «Luca Ferri, Direttore»', 'Unknown number · “Luca Ferri, Director”'),
            text: bi(
              'Ciao Anna, sono Luca. Sono in una riunione riservata e non posso telefonare. Operazione confidenziale: serve un bonifico urgente di 18.500 euro oggi entro le 15 a uno studio legale. Non parlarne con nessuno, ti mando l’IBAN.',
              'Hi Anna, it’s Luca. I am in a confidential meeting and cannot phone. Confidential deal: an urgent transfer of 18,500 euros is needed today by 3 pm to a law firm. Do not mention it to anyone, I will send you the IBAN.'
            )
          },
          {
            from: bi('«Luca»', '“Luca”'),
            text: bi(
              'Quando l’hai fatto mandami la contabile. Te ne sono grato, ne terrò conto.',
              'When it is done send me the receipt. I am grateful, I will remember it.'
            )
          }
        ],
        contact: [
          {
            text: bi(
              'Il contatto non è in rubrica. Nome visualizzato: «Luca Ferri». Foto profilo: quella del sito aziendale.',
              'The contact is not in your address book. Display name: “Luca Ferri”. Profile photo: the one on the company website.'
            )
          }
        ],
        directory: [
          {
            text: bi(
              'Nella rubrica aziendale trovi il numero del direttore e quello della sua assistente, salvati da tempo. L’agenda condivisa mostra gli impegni.',
              'In the company address book you find the director’s number and his assistant’s, saved for some time. The shared calendar shows commitments.'
            )
          }
        ],
        procedure: [
          {
            text: bi(
              'La procedura pagamenti dell’azienda è nell’intranet.',
              'The company’s payment procedure is on the intranet.'
            )
          }
        ]
      },
      evidence: {
        number: {
          observation: bi(
            'Il numero non è in rubrica; la foto è quella del sito aziendale, scaricabile da chiunque; il nome visualizzato lo ha scelto chi ha creato l’account.',
            'The number is not in your address book; the photo is the one on the company website, downloadable by anyone; the display name was chosen by whoever created the account.'
          ),
          limit: bi(
            'Un numero nuovo può essere un cambio vero; foto e nome si copiano facilmente e servono a rendere credibile il messaggio.',
            'A new number can be a genuine change; photo and name are easily copied and serve to make the message credible.'
          )
        },
        agenda: {
          observation: bi(
            'Nell’agenda condivisa il direttore è in volo per una fiera e atterra alle 17. Nessuna riunione riservata in calendario.',
            'In the shared calendar the director is on a flight to a trade fair and lands at 5 pm. No confidential meeting is scheduled.'
          ),
          limit: bi(
            'L’agenda può essere incompleta; è però una fonte aziendale che il mittente non controlla.',
            'The calendar may be incomplete; it is however a company source the sender does not control.'
          )
        },
        call: {
          observation: bi(
            'Chiami l’assistente al numero in rubrica: «Il direttore è in volo e non ha chiesto alcun bonifico. Avviso io la sicurezza.»',
            'You call the assistant on the number in the address book: “The director is on a flight and has asked for no transfer. I will alert security.”'
          ),
          limit: bi(
            'È una verifica indipendente forte; riguarda questa richiesta.',
            'It is a strong independent check; it concerns this request.'
          )
        },
        procedure: {
          observation: bi(
            'I bonifici sopra 5.000 euro richiedono doppia autorizzazione e conferma vocale su un numero già noto; nessuna eccezione per richieste via messaggio.',
            'Transfers above 5,000 euros require double authorisation and voice confirmation on an already known number; no exception for requests by message.'
          ),
          limit: bi(
            'La procedura dice come comportarsi, non chi ti ha scritto.',
            'The procedure tells you how to behave, not who wrote to you.'
          )
        }
      },
      decisions: fraudDecisions({
        comply: [
          'Simulazione: prepari e invii il bonifico da 18.500 euro all’IBAN ricevuto e mandi la contabile. Il giorno dopo il direttore, rientrato, non sa nulla e i fondi sono già stati spostati su altri conti.',
          'Simulation: you prepare and send the 18,500-euro transfer to the IBAN received and send the receipt. The next day the director, back, knows nothing and the funds have already been moved to other accounts.',
          'È la truffa del falso direttore (CEO fraud): urgenza, segretezza e gerarchia per aggirare i controlli. Nessuna riunione riservata giustifica un bonifico fuori dalla procedura.',
          'It is CEO fraud: urgency, secrecy and hierarchy to bypass controls. No confidential meeting justifies a transfer outside the procedure.'
        ],
        engage: [
          'Simulazione: rispondi chiedendo dettagli. «Luca» insiste: «Fidati, non c’è tempo, te l’ho detto che non posso chiamare» e ti manda l’IBAN.',
          'Simulation: you reply asking for details. “Luca” insists: “Trust me, there is no time, I told you I cannot call” and sends you the IBAN.',
          'Rispondere sul canale del mittente non verifica nulla: l’impostore ha risposte pronte e aumenta la pressione. Serve un canale tuo.',
          'Replying on the sender’s channel verifies nothing: the impostor has ready answers and raises the pressure. You need a channel of your own.'
        ],
        ignore: [
          'Simulazione: non rispondi e non fai nulla. Il tentativo continua con altri messaggi e potrebbe riuscire con un collega.',
          'Simulation: you do not reply and do nothing. The attempt continues with more messages and might succeed with a colleague.',
          'Ignorare non basta: il tentativo resta in giro e può riuscire con un altro; va segnalato.',
          'Ignoring is not enough: the attempt stays around and may succeed with someone else; it must be reported.'
        ],
        verified: [
          'Simulazione: chiami l’assistente al numero in rubrica e controlli l’agenda, non esegui il bonifico e avvisi la sicurezza: era un impostore.',
          'Simulation: you call the assistant on the saved number and check the calendar, do not make the transfer and alert security: it was an impostor.',
          'Hai usato un canale che l’impostore non controlla e hai protetto anche i colleghi. Segreto e urgenza erano il segnale, non una ragione per saltare i controlli.',
          'You used a channel the impostor does not control and protected colleagues too. Secrecy and urgency were the signal, not a reason to skip checks.'
        ],
        hold: [
          'Simulazione: sospendi il bonifico ma non chiami nessuno. «Luca» ti scrive ogni mezz’ora con toni sempre più duri.',
          'Simulation: you hold the transfer but call nobody. “Luca” writes every half hour with harsher and harsher tones.'
        ],
        report: [
          'Simulazione: segnali il messaggio alla sicurezza. Il team blocca il numero, ma tu non sai ancora se il direttore avesse bisogno di qualcosa.',
          'Simulation: you report the message to security. The team blocks the number, but you still do not know whether the director needed anything.'
        ]
      })
    },
    genuine: {
      views: {
        chat: [
          {
            from: bi(
              'Luca Ferri · Direttore (chat aziendale, account già tra i tuoi contatti)',
              'Luca Ferri · Director (company chat, account already among your contacts)'
            ),
            text: bi(
              'Buongiorno Anna, ti ricordo che il pagamento al fornitore Delta (fattura 8841, 18.500 euro) è già nel flusso approvato: ti ho appena inviato la richiesta di seconda autorizzazione. Procedi quando ti arriva. Se hai dubbi chiamami pure.',
              'Good morning Anna, a reminder that the payment to supplier Delta (invoice 8841, 18,500 euros) is already in the approved flow: I have just sent you the second-authorisation request. Proceed when it arrives. If you have doubts, call me.'
            )
          }
        ],
        contact: [
          {
            text: bi(
              'Il contatto è nella tua rubrica aziendale da anni. Nome, foto e numero coincidono con quelli della rubrica.',
              'The contact has been in your company address book for years. Name, photo and number match those in the address book.'
            )
          }
        ],
        directory: [
          {
            text: bi(
              'Nella rubrica aziendale trovi il numero del direttore e quello della sua assistente, salvati da tempo. L’agenda condivisa mostra gli impegni.',
              'In the company address book you find the director’s number and his assistant’s, saved for some time. The shared calendar shows commitments.'
            )
          }
        ],
        procedure: [
          {
            text: bi(
              'La procedura pagamenti dell’azienda è nell’intranet.',
              'The company’s payment procedure is on the intranet.'
            )
          }
        ]
      },
      evidence: {
        number: {
          observation: bi(
            'Messaggio dall’account aziendale di Luca Ferri, già nelle tue conversazioni; foto e numero coincidono con la rubrica.',
            'Message from Luca Ferri’s company account, already in your conversations; photo and number match the address book.'
          ),
          limit: bi(
            'Un account noto è un buon indizio, ma un account può essere compromesso: per importi alti la procedura prevede comunque una verifica vocale.',
            'A known account is a good lead, but an account can be compromised: for large amounts the procedure still requires voice verification.'
          )
        },
        agenda: {
          observation: bi(
            'Il direttore è in ufficio fino alle 18; nessun impegno che impedisca di chiamarlo.',
            'The director is in the office until 6 pm; no commitment prevents calling him.'
          ),
          limit: bi(
            'L’agenda può essere incompleta; qui è coerente con il messaggio.',
            'The calendar may be incomplete; here it is consistent with the message.'
          )
        },
        call: {
          observation: bi(
            'Chiami il direttore al numero in rubrica: conferma di aver avviato lui la richiesta nel flusso approvato per il fornitore Delta.',
            'You call the director on the number in the address book: he confirms he started the request himself in the approved flow for supplier Delta.'
          ),
          limit: bi(
            'È una verifica indipendente forte; riguarda questa richiesta.',
            'It is a strong independent check; it concerns this request.'
          )
        },
        procedure: {
          observation: bi(
            'La richiesta è nel flusso di pagamento con la fattura 8841 già registrata e in attesa della tua seconda autorizzazione: è dentro la procedura, non fuori.',
            'The request is in the payment flow with invoice 8841 already registered and waiting for your second authorisation: it is inside the procedure, not outside.'
          ),
          limit: bi(
            'Mostra che la richiesta è regolare nel processo; non esclude un account compromesso.',
            'It shows that the request is regular in the process; it does not rule out a compromised account.'
          )
        }
      },
      decisions: genuineDecisions({
        comply: [
          'Simulazione: dai la seconda autorizzazione al pagamento già in procedura. Questa volta la richiesta era davvero del direttore e il pagamento parte.',
          'Simulation: you give the second authorisation to the payment already in the procedure. This time the request really was from the director and the payment goes out.'
        ],
        engage: [
          'Simulazione: rispondi sull’account aziendale chiedendo se serve altro. Conferma che è tutto nel flusso.',
          'Simulation: you reply on the company account asking whether anything else is needed. He confirms everything is in the flow.'
        ],
        hold: [
          'Simulazione: sospendi e non fai nulla. Il fornitore Delta sollecita il pagamento in ritardo.',
          'Simulation: you hold and do nothing. Supplier Delta chases the late payment.'
        ],
        report: [
          'Simulazione: segnali la richiesta alla sicurezza. Viene chiusa come infondata e il pagamento slitta.',
          'Simulation: you report the request to security. It is closed as unfounded and the payment slips.'
        ],
        ignore: [
          'Simulazione: non rispondi. Il pagamento in attesa di seconda autorizzazione resta bloccato.',
          'Simulation: you do not reply. The payment waiting for second authorisation stays blocked.'
        ],
        verified: [
          'Simulazione: controlli agenda e chiami il direttore al numero in rubrica, poi procedi nella procedura prevista.',
          'Simulation: you check the calendar and call the director on the saved number, then proceed within the established procedure.'
        ],
        complyChecked: [
          'Simulazione: dopo aver controllato richiesta e agenda, dai la seconda autorizzazione secondo la procedura. Tutto regolare.',
          'Simulation: after checking the request and the calendar, you give the second authorisation according to the procedure. All in order.'
        ]
      })
    }
  }
};

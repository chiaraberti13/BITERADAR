import { pair, opt } from './helpers';
import type { Story } from '../../sim/story';
import type { PracticeId } from '../practice';

/**
 * Where a risky first decision leads: the scam goes on and you can still stop it. Keyed by simulation and by
 * the first decision. Only played in the scam scene, never in the genuine twin.
 */
export const CHAINS: Partial<Record<PracticeId, Record<string, Story>>> = {
  'br-001': {
    open: {
      start: 'page',
      nodes: {
        page: {
          channel: pair(['Browser', 'Browser']),
          situation: pair([
            'Il collegamento apre una pagina che imita il corriere: chiede 1,99 euro di «spese di riconsegna» con la carta.',
            'The link opens a page imitating the courier: it asks for 1.99 euros of “redelivery fee” by card.'
          ]),
          options: [
            opt(
              ['Inserisco i dati della carta', 'Enter my card details'],
              'risky',
              [
                'Simulazione: la pagina accetta i dati e dice «pagamento in verifica».',
                'Simulation: the page accepts the details and says “payment under review”.'
              ],
              [
                'Una cifra piccola serve a farti dare i dati della carta: il danno vero viene dopo.',
                'A small amount is there to get your card details: the real damage comes later.'
              ],
              'otp'
            ),
            opt(
              ['Chiudo la pagina senza inserire nulla', 'Close the page without entering anything'],
              'appropriate',
              [
                'Simulazione: chiudi la pagina. Nessun dato è stato ceduto.',
                'Simulation: you close the page. No details were given.'
              ],
              [
                'Fermarsi qui, prima di cedere dati, è la scelta che interrompe la truffa.',
                'Stopping here, before giving details, is the choice that breaks the scam.'
              ]
            ),
            opt(
              [
                'Cerco il pacco dal sito del corriere, digitando io l’indirizzo',
                'Look the parcel up on the courier’s site, typing the address myself'
              ],
              'appropriate',
              [
                'Simulazione: sul sito vero non risulta nessun pacco a tuo nome in giacenza.',
                'Simulation: on the real site no parcel in your name is waiting.'
              ],
              [
                'Hai usato un canale tuo e hai ottenuto un fatto: il messaggio non corrispondeva a nulla.',
                'You used a channel of your own and got a fact: the message matched nothing.'
              ]
            )
          ]
        },
        otp: {
          channel: pair(['SMS', 'SMS']),
          situation: pair([
            'Arriva un SMS che sembra della tua banca: «Codice 000000 (inventato) per autorizzare l’aggiunta di una nuova carta digitale su un altro dispositivo».',
            'An SMS arrives that looks like it is from your bank: “Code 000000 (invented) to authorise adding a new digital card on another device”.'
          ]),
          options: [
            opt(
              ['Inserisco il codice nella pagina del corriere', 'Enter the code on the courier’s page'],
              'risky',
              [
                'Simulazione: il codice autorizza la carta digitale sul telefono del truffatore, che inizia ad acquistare.',
                'Simulation: the code authorises the digital card on the scammer’s phone, who starts buying.'
              ],
              [
                'Quel codice non serviva a pagare 1,99 euro: serviva ad aggiungere la tua carta a un altro telefono. Un codice descrive sempre cosa autorizza.',
                'That code was not for paying 1.99 euros: it was to add your card to another phone. A code always says what it authorises.'
              ]
            ),
            opt(
              [
                'Non lo inserisco e chiamo la banca dal numero sulla carta',
                'Do not enter it and call the bank on the number on my card'
              ],
              'appropriate',
              [
                'Simulazione: la banca blocca la carta e annulla il tentativo.',
                'Simulation: the bank blocks the card and cancels the attempt.'
              ],
              [
                'Hai letto cosa autorizzava il codice e hai usato un canale ufficiale tuo: la perdita si ferma.',
                'You read what the code authorised and used an official channel of your own: the loss stops.'
              ]
            ),
            opt(
              ['Lo ignoro e basta', 'Just ignore it'],
              'incomplete',
              [
                'Simulazione: non inserisci il codice, ma la carta resta esposta perché i dati erano già stati ceduti.',
                'Simulation: you do not enter the code, but the card stays exposed because the details were already given.'
              ],
              [
                'Non cedere il codice è giusto; i dati della carta però erano già nelle mani del truffatore e andava avvisata la banca.',
                'Not giving the code is right; but the card details were already in the scammer’s hands and the bank should be told.'
              ]
            )
          ]
        }
      }
    },
    reply: {
      start: 'call',
      nodes: {
        call: {
          channel: pair(['Telefonata', 'Phone call']),
          situation: pair([
            'Dopo la tua risposta ti chiama un numero sconosciuto: «Sono del corriere, la consegna è bloccata: mi conferma indirizzo e data di nascita?»',
            'After your reply an unknown number calls: “I am from the courier, delivery is blocked: can you confirm your address and date of birth?”'
          ]),
          options: [
            opt(
              ['Confermo i dati', 'Confirm the details'],
              'risky',
              [
                'Simulazione: «Grazie, la ricontattiamo.» La chiamata si chiude.',
                'Simulation: “Thank you, we will call you back.” The call ends.'
              ],
              [
                'Chi ti chiama non ti ha dato nulla da verificare e ora ha i tuoi dati: servono per rendere credibili i messaggi successivi.',
                'The caller gave you nothing to verify and now has your details: they will make the next messages credible.'
              ],
              'followup'
            ),
            opt(
              [
                'Riaggancio e richiamo il corriere dal numero sul suo sito',
                'Hang up and call the courier on the number on its site'
              ],
              'appropriate',
              [
                'Simulazione: il servizio clienti vero non ha nessuna consegna bloccata a tuo nome.',
                'Simulation: the real customer service has no blocked delivery in your name.'
              ],
              [
                'Hai interrotto la conversazione e hai verificato da un canale tuo.',
                'You broke off the conversation and verified through a channel of your own.'
              ]
            ),
            opt(
              ['Dico che richiamo io e non do nessun dato', 'Say I will call back and give no details'],
              'incomplete',
              [
                'Simulazione: il chiamante insiste ancora un po’ e chiude. Non hai ceduto nulla, ma la verifica non è avvenuta.',
                'Simulation: the caller insists a little and hangs up. You gave nothing, but no check was made.'
              ],
              [
                'Non cedere dati è giusto; per chiudere il dubbio serve anche una verifica dal canale ufficiale.',
                'Not giving details is right; to settle the doubt you also need a check on the official channel.'
              ]
            )
          ]
        },
        followup: {
          channel: pair(['SMS', 'SMS']),
          situation: pair([
            'Poco dopo ricevi un SMS con il tuo nome e un nuovo collegamento per «pagare la riconsegna»: ora sembra molto più credibile.',
            'Shortly after you receive an SMS with your name and a new link to “pay the redelivery”: it now looks far more credible.'
          ]),
          options: [
            opt(
              ['Apro il collegamento', 'Open the link'],
              'risky',
              [
                'Simulazione: la pagina chiede i dati della carta e un codice di conferma.',
                'Simulation: the page asks for card details and a confirmation code.'
              ],
              [
                'Il nome nel messaggio viene dalla telefonata di prima: personalizzare non rende vero un messaggio.',
                'The name in the message comes from the earlier call: personalising does not make a message genuine.'
              ]
            ),
            opt(
              [
                'Blocco il numero, non apro nulla e segnalo il messaggio',
                'Block the number, open nothing and report the message'
              ],
              'appropriate',
              [
                'Simulazione: il messaggio viene segnalato e il numero bloccato.',
                'Simulation: the message is reported and the number blocked.'
              ],
              [
                'Hai capito che i dati personali erano stati raccolti nella telefonata e hai chiuso il canale.',
                'You understood the personal details were collected in the call and closed the channel.'
              ]
            )
          ]
        }
      }
    }
  },
  'br-003': {
    'fake-login': {
      start: 'alert',
      nodes: {
        alert: {
          channel: pair(['Email', 'Email']),
          situation: pair([
            'Dopo qualche minuto arriva un’email del servizio vero: «Nuovo accesso al tuo account da un dispositivo a Roma. Se non sei stato tu, premi qui».',
            'A few minutes later an email arrives from the real service: “New sign-in to your account from a device in Rome. If it was not you, press here”.'
          ]),
          options: [
            opt(
              ['Premo il collegamento dell’email', 'Press the email’s link'],
              'incomplete',
              [
                'Simulazione: questa volta l’email era vera, ma hai agito sul canale proposto dal messaggio.',
                'Simulation: this time the email was genuine, but you acted on the channel the message offered.'
              ],
              [
                'Un avviso vero esiste, ma un avviso falso uguale è facile da fare: apri il sito digitando tu l’indirizzo.',
                'A real alert exists, but a fake one just like it is easy to make: open the site by typing the address yourself.'
              ],
              'mfa'
            ),
            opt(
              [
                'Apro il sito digitando io l’indirizzo, cambio la password e chiudo le altre sessioni',
                'Open the site typing the address myself, change the password and end other sessions'
              ],
              'appropriate',
              [
                'Simulazione: l’accesso del truffatore viene chiuso e la password cambia.',
                'Simulation: the scammer’s session is closed and the password changes.'
              ],
              [
                'Hai usato un canale tuo e hai tolto l’accesso a chi lo aveva già.',
                'You used a channel of your own and removed access from whoever already had it.'
              ],
              'mfa'
            ),
            opt(
              ['Non faccio nulla: sarà un errore', 'Do nothing: it must be a mistake'],
              'risky',
              [
                'Simulazione: il truffatore cambia l’email di recupero e ti blocca fuori dall’account.',
                'Simulation: the scammer changes the recovery email and locks you out of the account.'
              ],
              [
                'Dopo aver inserito le credenziali su una pagina falsa, ogni minuto di attesa lascia l’accesso a chi lo ha.',
                'After entering credentials on a fake page, every minute of waiting leaves access with whoever has it.'
              ]
            )
          ]
        },
        mfa: {
          channel: pair(['Impostazioni dell’account', 'Account settings']),
          situation: pair([
            'Il servizio ti propone di attivare la verifica in due passaggi sull’app di autenticazione.',
            'The service offers to turn on two-step verification with an authenticator app.'
          ]),
          options: [
            opt(
              ['La attivo ora', 'Turn it on now'],
              'appropriate',
              [
                'Simulazione: da ora una password rubata non basta per entrare.',
                'Simulation: from now on a stolen password is not enough to get in.'
              ],
              [
                'La seconda verifica riduce il danno di una password ceduta in futuro.',
                'The second step reduces the damage of a password given away in future.'
              ]
            ),
            opt(
              ['La attivo un’altra volta', 'Turn it on another time'],
              'incomplete',
              [
                'Simulazione: l’account resta protetto solo dalla nuova password.',
                'Simulation: the account stays protected only by the new password.'
              ],
              [
                'Rimandare lascia aperta la stessa porta: è il momento giusto, subito dopo un incidente.',
                'Putting it off leaves the same door open: the right moment is right after an incident.'
              ]
            )
          ]
        }
      }
    }
  },
  'br-012': {
    open: {
      start: 'portal',
      nodes: {
        portal: {
          channel: pair(['Browser', 'Browser']),
          situation: pair([
            'L’allegato si apre in una pagina con il logo del fornitore: «Accedi con la tua email aziendale per vedere la fattura».',
            'The attachment opens a page with the supplier’s logo: “Sign in with your work email to view the invoice”.'
          ]),
          options: [
            opt(
              ['Inserisco email e password', 'Enter my email and password'],
              'risky',
              [
                'Simulazione: la pagina mostra un errore e chiede di riprovare.',
                'Simulation: the page shows an error and asks you to try again.'
              ],
              [
                'L’errore finto serve a non farti capire che le credenziali sono già state raccolte.',
                'The fake error is there so you do not realise the credentials have already been collected.'
              ],
              'it'
            ),
            opt(
              ['Chiudo la pagina e avviso la sicurezza', 'Close the page and tell security'],
              'appropriate',
              [
                'Simulazione: la sicurezza isola l’email e controlla chi altro l’ha ricevuta.',
                'Simulation: security isolates the email and checks who else received it.'
              ],
              [
                'Hai fermato il tentativo prima di cedere le credenziali e hai protetto i colleghi.',
                'You stopped the attempt before giving credentials and protected colleagues.'
              ]
            )
          ]
        },
        it: {
          channel: pair(['Telefonata', 'Phone call']),
          situation: pair([
            'Il collega dell’IT ti chiama: ha visto un accesso insolito alla tua casella e una regola di inoltro verso un indirizzo esterno.',
            'An IT colleague calls you: they saw an unusual sign-in to your mailbox and a forwarding rule to an outside address.'
          ]),
          options: [
            opt(
              [
                'Avviso subito, cambio la password da un dispositivo pulito e chiudo le sessioni',
                'Tell them at once, change the password from a clean device and end the sessions'
              ],
              'appropriate',
              [
                'Simulazione: l’IT toglie la regola di inoltro e blocca l’accesso esterno.',
                'Simulation: IT removes the forwarding rule and blocks the outside access.'
              ],
              [
                'Dire subito che hai inserito le credenziali è il comportamento che limita il danno.',
                'Saying at once that you entered the credentials is the behaviour that limits the damage.'
              ]
            ),
            opt(
              ['Dico che non è successo niente', 'Say nothing happened'],
              'risky',
              [
                'Simulazione: l’accesso resta aperto e partono email a nome tuo verso i clienti.',
                'Simulation: the access stays open and emails go out in your name to customers.'
              ],
              [
                'Nascondere l’errore per imbarazzo fa perdere il tempo che serve a chi deve intervenire.',
                'Hiding the mistake out of embarrassment wastes the time those who must act need.'
              ]
            )
          ]
        }
      }
    },
    pay: {
      start: 'reminder',
      nodes: {
        reminder: {
          channel: pair(['Email', 'Email']),
          situation: pair([
            'Due giorni dopo il fornitore vero scrive: «La fattura 2231 risulta ancora non pagata, vi preghiamo di saldare».',
            'Two days later the real supplier writes: “Invoice 2231 still appears unpaid, please settle”.'
          ]),
          options: [
            opt(
              [
                'Chiamo subito la banca per il richiamo e avviso il fornitore e la sicurezza',
                'Call the bank right away for a recall and tell the supplier and security'
              ],
              'appropriate',
              [
                'Simulazione: la banca avvia la richiesta di richiamo e il fornitore conferma che l’IBAN non è il suo.',
                'Simulation: the bank starts the recall request and the supplier confirms the IBAN is not theirs.'
              ],
              [
                'Ogni ora conta: il richiamo ha più possibilità se parte subito.',
                'Every hour counts: a recall has a better chance if it starts at once.'
              ],
              'bank'
            ),
            opt(
              [
                'Rispondo all’email di prima chiedendo conferma del pagamento',
                'Reply to the earlier email asking to confirm the payment'
              ],
              'risky',
              [
                'Simulazione: «Pagamento ricevuto, grazie.» Intanto i fondi vengono spostati altrove.',
                'Simulation: “Payment received, thank you.” Meanwhile the funds are moved elsewhere.'
              ],
              [
                'Rispondere a chi ti ha ingannato non è una verifica e fa perdere ore preziose.',
                'Replying to the one who deceived you is not a check and wastes precious hours.'
              ]
            ),
            opt(
              ['Aspetto qualche giorno', 'Wait a few days'],
              'risky',
              [
                'Simulazione: dopo tre giorni la banca dice che i fondi sono già stati ritirati.',
                'Simulation: after three days the bank says the funds have already been withdrawn.'
              ],
              [
                'Aspettare è l’unica mossa che aiuta davvero i truffatori.',
                'Waiting is the only move that really helps the scammers.'
              ]
            )
          ]
        },
        bank: {
          channel: pair(['Telefonata alla banca', 'Call to the bank']),
          situation: pair([
            'La banca dice che il richiamo è possibile ma serve una segnalazione formale con le prove: email, intestazioni, ricevuta di pagamento.',
            'The bank says a recall is possible but needs a formal report with evidence: email, headers, payment receipt.'
          ]),
          options: [
            opt(
              [
                'Raccolgo le prove e presento subito la segnalazione',
                'Gather the evidence and file the report right away'
              ],
              'appropriate',
              [
                'Simulazione: la segnalazione è completa e viene presa in carico.',
                'Simulation: the report is complete and taken up.'
              ],
              [
                'Conservare le prove senza altre risposte è ciò che permette di agire.',
                'Keeping the evidence with no further replies is what makes action possible.'
              ]
            ),
            opt(
              ['Lascio perdere: ormai è fatta', 'Let it go: it is done now'],
              'incomplete',
              [
                'Simulazione: senza segnalazione la richiesta decade e nessuno ne sa nulla.',
                'Simulation: without a report the request lapses and nobody knows about it.'
              ],
              [
                'Anche quando il recupero è incerto, segnalare protegge altri e lascia traccia.',
                'Even when recovery is uncertain, reporting protects others and leaves a trace.'
              ]
            )
          ]
        }
      }
    }
  }
};

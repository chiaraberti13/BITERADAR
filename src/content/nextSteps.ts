import { bi, type Localized } from '../types';
import type { PracticeId } from './practice';

/**
 * "What to do now" after a risky outcome in a fraud scene, specific to the channel.
 * Deliberately generic: no phone numbers, links or names of real services — only the kind of official channel to use.
 */
export interface NextSteps {
  /** What the person may have done in this scene, so the steps are not read as blame. */
  situation: Localized;
  steps: Localized[];
}

const CARD = bi(
  'Chiama la banca dal numero stampato sulla carta o dall’app ufficiale (mai da un numero ricevuto nel messaggio) e blocca la carta.',
  'Call your bank on the number printed on the card or in the official app (never a number from the message) and block the card.'
);
const PASSWORD = bi(
  'Cambia la password dell’account coinvolto da un dispositivo pulito e cambiala anche ovunque l’avevi riusata; attiva la verifica in due passaggi.',
  'Change the password of the account involved from a clean device, and anywhere you reused it; turn on two-step verification.'
);
const EVIDENCE = bi(
  'Conserva le prove senza risponderne ancora: schermate, numeri, indirizzi e ricevute di pagamento. Serviranno alla segnalazione.',
  'Keep the evidence without engaging further: screenshots, numbers, addresses and payment receipts. You will need them to report.'
);
const REPORT = bi(
  'Segnala alle autorità competenti del tuo Paese (in Italia la Polizia Postale) e alla piattaforma o all’operatore dove è avvenuto.',
  'Report to the competent authorities in your country and to the platform or operator where it happened.'
);
const TRANSFER = bi(
  'Se hai già fatto un bonifico, contatta subito la banca e chiedi il richiamo: le prime ore sono quelle che contano.',
  'If you already made a bank transfer, contact the bank right away and ask for a recall: the first hours are what count.'
);

export const NEXT_STEPS: Record<PracticeId, NextSteps> = {
  'br-001': {
    situation: bi(
      'Hai aperto il link di un SMS e potresti aver inserito dati.',
      'You opened the link in a text message and may have typed in details.'
    ),
    steps: [
      bi(
        'Chiudi la pagina e non inserire altro: nemmeno per «annullare» la richiesta.',
        'Close the page and enter nothing more, not even to “cancel” the request.'
      ),
      bi(
        'Se hai scritto i dati della carta o un codice ricevuto per SMS, chiama la banca dal numero ufficiale e blocca la carta.',
        'If you typed your card details or a code sent by text, call the bank on its official number and block the card.'
      ),
      PASSWORD,
      EVIDENCE,
      bi(
        'Inoltra il messaggio al servizio di segnalazione del tuo operatore telefonico, poi cancellalo.',
        'Forward the message to your mobile operator’s reporting service, then delete it.'
      )
    ]
  },
  'br-002': {
    situation: bi(
      'Hai seguito le istruzioni di una finta telefonata della banca.',
      'You followed the instructions of a fake bank call.'
    ),
    steps: [
      bi(
        'Interrompi la chiamata. Nessuna banca chiede di «spostare i soldi su un conto sicuro».',
        'Hang up. No bank asks you to “move your money to a safe account”.'
      ),
      CARD,
      bi(
        'Se hai detto o inserito codici o PIN, chiedi alla banca di bloccare l’accesso e di annullare i pagamenti ancora in corso.',
        'If you gave or entered codes or a PIN, ask the bank to lock access and cancel any payments still pending.'
      ),
      TRANSFER,
      REPORT
    ]
  },
  'br-003': {
    situation: bi(
      'Hai inserito dati in un portale raggiunto da un annuncio.',
      'You entered details on a portal reached through an ad.'
    ),
    steps: [
      bi('Esci dal sito e non completare altri passaggi.', 'Leave the site and complete no further steps.'),
      CARD,
      PASSWORD,
      bi(
        'Controlla nei prossimi giorni l’estratto conto e gli avvisi della banca: i movimenti anomali possono comparire in ritardo.',
        'Check your statement and bank alerts over the next days: unusual transactions can appear late.'
      ),
      REPORT
    ]
  },
  'br-004': {
    situation: bi(
      'Hai pagato o accettato condizioni fuori dalle tutele della piattaforma.',
      'You paid or accepted terms outside the platform’s protections.'
    ),
    steps: [
      bi(
        'Non inviare altro denaro, nemmeno per «sbloccare» o «assicurare» l’ordine.',
        'Send no more money, not even to “unlock” or “insure” the order.'
      ),
      bi(
        'Contatta il fornitore del pagamento (banca, carta o servizio di pagamento) e chiedi se il pagamento può essere contestato.',
        'Contact your payment provider (bank, card or payment service) and ask whether the payment can be disputed.'
      ),
      EVIDENCE,
      bi(
        'Segnala l’annuncio e il venditore dai canali della piattaforma.',
        'Report the listing and the seller through the platform’s own channels.'
      ),
      REPORT
    ]
  },
  'br-005': {
    situation: bi(
      'Hai assecondato un messaggio da un «nuovo numero» di un familiare.',
      'You went along with a message from a relative’s “new number”.'
    ),
    steps: [
      bi(
        'Non inviare altro. Chiama la persona sul numero che avevi già in rubrica e controlla che sia davvero lei.',
        'Send nothing more. Call the person on the number you already had saved and check it is really them.'
      ),
      TRANSFER,
      bi(
        'Se hai comunicato un codice di verifica, recupera subito l’accesso al tuo account dalle impostazioni ufficiali dell’app.',
        'If you shared a verification code, recover access to your account right away from the app’s official settings.'
      ),
      bi('Blocca e segnala il numero all’interno dell’app.', 'Block the number and report it from within the app.'),
      EVIDENCE
    ]
  },
  'br-006': {
    situation: bi(
      'Hai scansionato un QR e potresti aver pagato su una pagina falsa.',
      'You scanned a QR code and may have paid on a fake page.'
    ),
    steps: [
      bi(
        'Chiudi la pagina. Se hai inserito i dati della carta, non ripetere il pagamento.',
        'Close the page. If you typed your card details, do not pay again.'
      ),
      CARD,
      bi(
        'Verifica il pagamento reale con l’app ufficiale del servizio di sosta o con il gestore, aperti da te e non tramite il QR.',
        'Check the real payment with the parking service’s official app or with the operator, opened by you and not via the QR code.'
      ),
      bi(
        'Segnala l’adesivo all’ente che gestisce il parcheggio: potrebbero essercene altri.',
        'Report the sticker to the body that manages the parking: there may be others.'
      ),
      EVIDENCE
    ]
  },
  'br-007': {
    situation: bi(
      'Hai seguito il QR di un’email e potresti aver inserito le credenziali.',
      'You followed an email’s QR code and may have entered your credentials.'
    ),
    steps: [
      PASSWORD,
      bi(
        'Controlla nell’account regole di inoltro, dispositivi collegati e accessi recenti che non riconosci, e termina le sessioni aperte.',
        'Check the account for forwarding rules, linked devices and recent sign-ins you do not recognise, and end open sessions.'
      ),
      bi(
        'Se è un account di lavoro, avvisa subito l’IT o il responsabile della sicurezza: segnalare in fretta è un comportamento corretto.',
        'If it is a work account, tell IT or the security lead immediately: reporting quickly is the right behaviour.'
      ),
      EVIDENCE
    ]
  },
  'br-008': {
    situation: bi(
      'Hai dato fiducia o denaro a una persona conosciuta solo online.',
      'You gave trust or money to someone you only know online.'
    ),
    steps: [
      bi(
        'Interrompi i pagamenti e non inviare altro, qualunque sia l’emergenza raccontata. Se ti minacciano o ti ricattano, non pagare.',
        'Stop payments and send nothing more, whatever the emergency described. If you are threatened or blackmailed, do not pay.'
      ),
      EVIDENCE,
      TRANSFER,
      bi(
        'Parlane con una persona di cui ti fidi: chi è truffato così spesso prova vergogna, ed è proprio ciò su cui contano.',
        'Talk to someone you trust: people scammed this way often feel shame, which is exactly what the scammer counts on.'
      ),
      REPORT
    ]
  },
  'br-009': {
    situation: bi(
      'Hai seguito un finto «supporto» incontrato sui social.',
      'You followed a fake “support” account met on social media.'
    ),
    steps: [
      bi(
        'Smetti di rispondere e non installare né aprire nulla che ti abbia inviato.',
        'Stop replying and do not install or open anything it sent you.'
      ),
      PASSWORD,
      bi(
        'Se hai comunicato dati o codici bancari, contatta la banca dal canale ufficiale e chiedi di proteggere conto e carte.',
        'If you shared banking details or codes, contact the bank through its official channel and ask it to protect your account and cards.'
      ),
      bi(
        'Segnala il profilo finto dalla piattaforma e cerca il supporto vero partendo dal sito ufficiale.',
        'Report the fake profile on the platform and find real support starting from the official website.'
      ),
      EVIDENCE
    ]
  },
  'br-010': {
    situation: bi(
      'Hai creduto a una nota vocale che imitava un familiare.',
      'You believed a voice note imitating a relative.'
    ),
    steps: [
      bi(
        'Chiama il familiare sul numero che conosci e verifica: una voce può essere clonata, una chiamata al numero vero no.',
        'Call your relative on the number you know and check: a voice can be cloned, a call to the real number cannot.'
      ),
      TRANSFER,
      bi(
        'Non inviare altro denaro, anche se il messaggio insiste sull’urgenza.',
        'Send no more money, even if the message insists on urgency.'
      ),
      bi(
        'Concordate in famiglia una parola d’ordine da usare nelle richieste urgenti di denaro.',
        'Agree a family code word to use for urgent requests for money.'
      ),
      REPORT
    ]
  },
  'br-011': {
    situation: bi(
      'Hai agito su una richiesta arrivata in una chat di gruppo.',
      'You acted on a request that arrived in a group chat.'
    ),
    steps: [
      bi(
        'Non inoltrare né condividere altro: link, codici e dati personali restano fuori dal gruppo.',
        'Do not forward or share anything else: links, codes and personal data stay out of the group.'
      ),
      bi(
        'Se hai comunicato un codice di verifica, recupera l’accesso al tuo account dalle impostazioni ufficiali dell’app e termina le sessioni attive.',
        'If you shared a verification code, recover access to your account from the app’s official settings and end active sessions.'
      ),
      bi(
        'Avvisa il gruppo e chi lo amministra che la richiesta era sospetta, senza rispondere al mittente.',
        'Warn the group and its admins that the request was suspicious, without replying to the sender.'
      ),
      TRANSFER,
      bi('Segnala il messaggio nell’app.', 'Report the message in the app.')
    ]
  },
  'br-012': {
    situation: bi(
      'Hai pagato (o preparato il pagamento) su un IBAN modificato senza verificarlo.',
      'You paid (or prepared to pay) a changed IBAN without verifying it.'
    ),
    steps: [
      bi(
        'Se il bonifico è partito, chiama subito la banca per il richiamo: ogni ora riduce le possibilità di recuperare i fondi.',
        'If the transfer has gone out, call the bank right away to recall it: every hour lowers the chance of recovering the funds.'
      ),
      bi(
        'Avvisa il fornitore vero usando un contatto che avevi già, non quello nell’email, e informa chi gestisce i pagamenti in azienda.',
        'Tell the real supplier using a contact you already had, not the one in the email, and inform whoever handles payments at your company.'
      ),
      bi(
        'Non rispondere al mittente e non modificare altre anagrafiche fornitori fino a verifica.',
        'Do not reply to the sender and change no other supplier records until verified.'
      ),
      EVIDENCE,
      REPORT
    ]
  },
  'br-013': {
    situation: bi(
      'Hai chiamato il numero dell’avviso o scaricato ciò che proponeva.',
      'You called the number in the warning or downloaded what it offered.'
    ),
    steps: [
      bi(
        'Se hai installato un programma o dato un codice di assistenza remota, scollega subito il computer da internet e spegni la connessione Wi-Fi.',
        'If you installed a program or gave a remote-assistance code, disconnect the computer from the internet and turn off Wi-Fi right away.'
      ),
      bi(
        'Disinstalla il programma installato e fai una scansione completa con il tuo antivirus; se hai dubbi, fai controllare il computer da una persona di fiducia.',
        'Uninstall the program you installed and run a full scan with your own antivirus; if in doubt, have the computer checked by someone you trust.'
      ),
      PASSWORD,
      bi(
        'Se hai mostrato l’home banking o comunicato dati di pagamento mentre qualcuno vedeva lo schermo, chiama la banca dal numero ufficiale e proteggi conto e carte.',
        'If you showed your online banking or gave payment details while someone could see the screen, call the bank on its official number and protect your account and cards.'
      ),
      REPORT
    ]
  },
  'br-014': {
    situation: bi(
      'Hai versato denaro o dati a una piattaforma di investimento non verificata.',
      'You sent money or details to an unverified investment platform.'
    ),
    steps: [
      bi(
        'Non versare altro, nemmeno per «sbloccare» i guadagni o pagare una «tassa»: è il passo successivo della truffa.',
        'Pay in nothing more, not even to “unlock” gains or pay a “fee”: it is the next step of the scam.'
      ),
      bi(
        'Contatta subito la banca o il fornitore del pagamento per chiedere il blocco o la contestazione; se hai usato criptovalute conserva gli estremi dell’operazione.',
        'Contact your bank or payment provider right away to ask for a block or dispute; if you used crypto keep the transaction details.'
      ),
      EVIDENCE,
      bi(
        'Diffida di chi ti contatta offrendo di «recuperare i soldi» dietro compenso: è una seconda truffa sulle vittime della prima.',
        'Beware of anyone who contacts you offering to “recover your money” for a fee: it is a second scam aimed at victims of the first.'
      ),
      REPORT
    ]
  },
  'br-015': {
    situation: bi(
      'Hai pagato un «deposito», fatto passare denaro sul tuo conto o inviato i tuoi documenti.',
      'You paid a “deposit”, routed money through your account or sent your documents.'
    ),
    steps: [
      bi(
        'Interrompi subito ogni inoltro di denaro e avvisa la banca: girare somme di terzi può renderti coinvolto senza che tu lo sappia.',
        'Stop forwarding any money at once and tell your bank: passing on other people’s funds can involve you without your knowing.'
      ),
      bi(
        'Se hai inviato un documento d’identità, segnalalo alle autorità e valuta le tutele contro l’uso fraudolento dei tuoi dati; controlla di non risultare titolare di conti o contratti che non conosci.',
        'If you sent an ID document, report it to the authorities and consider protections against fraudulent use of your data; check you are not the holder of accounts or contracts you do not know.'
      ),
      PASSWORD,
      EVIDENCE,
      REPORT
    ]
  },
  'br-016': {
    situation: bi(
      'Hai eseguito, o hai preparato, un pagamento chiesto dal falso direttore.',
      'You made, or prepared, a payment asked for by the fake director.'
    ),
    steps: [
      bi(
        'Avvisa subito la sicurezza e il responsabile dei pagamenti: ogni minuto conta per bloccare i fondi.',
        'Alert security and the head of payments straight away: every minute counts to block the funds.'
      ),
      TRANSFER,
      bi(
        'Non cancellare la conversazione: serve alle indagini. Non rispondere più all’account.',
        'Do not delete the conversation: it is needed for the investigation. Do not reply to the account again.'
      ),
      bi(
        'Controlla se lo stesso account ha scritto ad altri colleghi e avvisali di verificare ogni richiesta di pagamento con un canale già noto.',
        'Check whether the same account wrote to other colleagues and tell them to verify any payment request through an already known channel.'
      ),
      REPORT
    ]
  },
  'br-017': {
    situation: bi(
      'Hai aperto il collegamento, ceduto un codice o aperto l’allegato di una campagna su più canali.',
      'You opened the link, gave a code or opened the attachment of a campaign across several channels.'
    ),
    steps: [
      bi(
        'Se hai letto un codice a chi chiamava, recupera subito l’accesso all’account coinvolto dal sito ufficiale e cambia la password.',
        'If you read a code to the caller, recover access to the account involved from the official site right away and change the password.'
      ),
      CARD,
      PASSWORD,
      bi(
        'Collega i messaggi: conserva SMS, numero chiamante ed email insieme, perché mostrano che era un’unica campagna.',
        'Link the messages: keep the text, caller number and email together, because they show it was a single campaign.'
      ),
      REPORT
    ]
  },
  'br-018': {
    situation: bi(
      'Hai aperto il link di un finto avviso e potresti aver inserito le credenziali SPID o i dati della carta.',
      'You opened the link of a fake notice and may have entered your SPID credentials or card details.'
    ),
    steps: [
      bi(
        'Se hai inserito le credenziali SPID, cambia subito la password dal sito ufficiale del tuo provider e controlla la verifica in due passaggi: quell’accesso vale come la tua identità.',
        'If you entered your SPID credentials, change the password right away from your provider’s official site and check two-step verification: that login is as good as your identity.'
      ),
      CARD,
      PASSWORD,
      bi(
        'Controlla se l’avviso esiste davvero aprendo tu l’app o il portale ufficiale dell’ente: eventuali pagamenti reali si fanno solo da lì.',
        'Check whether the notice really exists by opening the authority’s official app or portal yourself: any real payment is made only from there.'
      ),
      REPORT
    ]
  },
  'br-019': {
    situation: bi(
      'Ti sei collegato a un Wi-Fi pubblico e potresti aver inserito credenziali o i dati della carta in una pagina di accesso.',
      'You joined a public Wi-Fi and may have entered credentials or card details in a sign-in page.'
    ),
    steps: [
      bi(
        'Dimentica quella rete dal dispositivo e, per ciò che ti serve, passa ai tuoi dati mobili o a una VPN; evita servizi sensibili su reti aperte.',
        'Make the device forget that network and, for what you need, switch to your own mobile data or a VPN; avoid sensitive services on open networks.'
      ),
      PASSWORD,
      CARD,
      bi(
        'Avvisa il personale del locale che gira una rete sosia con il loro nome, così possono avvertire gli altri clienti.',
        'Tell the venue’s staff that an evil-twin network is using their name, so they can warn other customers.'
      ),
      REPORT
    ]
  }
};

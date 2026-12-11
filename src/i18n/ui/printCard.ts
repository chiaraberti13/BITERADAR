import { bi } from '../../types';

export const PRINT_CARD_TEXT = {
  title: bi('Cinque domande prima di cliccare', 'Five questions before you click'),
  lead: bi(
    'Una scheda da tenere accanto al computer o da appendere in ufficio. Vale per email, SMS, chat, telefonate e codici QR.',
    'A sheet to keep next to the computer or pin up at the office. It works for email, text messages, chats, phone calls and QR codes.'
  ),
  'q1-title': bi('Me l’aspettavo?', 'Was I expecting it?'),
  'q1-body': bi(
    'Un pacco, un pagamento, una richiesta di quella persona proprio ora. Se arriva a sorpresa, fermati: non c’è fretta vera.',
    'A parcel, a payment, a request from that person right now. If it comes out of the blue, stop: there is no real hurry.'
  ),
  'q2-title': bi('Chi mi scrive davvero?', 'Who is really writing to me?'),
  'q2-body': bi(
    'Il nome mostrato lo sceglie chi scrive. Controlla l’indirizzo o il numero e, se conta, chiedi conferma con un canale tuo: il numero salvato, l’app o il sito che conosci.',
    'The displayed name is chosen by whoever writes. Check the address or number and, if it matters, ask for confirmation through a channel of your own: the saved number, the app or the site you know.'
  ),
  'q3-title': bi('Che cosa vuole che faccia?', 'What does it want me to do?'),
  'q3-body': bi(
    'Cliccare, pagare, dare un codice, installare, tenere il segreto. Fretta, paura e premi sono i modi per farti saltare i controlli.',
    'Click, pay, give a code, install, keep it secret. Hurry, fear and prizes are ways to make you skip the checks.'
  ),
  'q4-title': bi('Dove porta davvero?', 'Where does it really lead?'),
  'q4-body': bi(
    'Guarda la destinazione senza aprire: tieni premuto il link o passa il cursore sopra; per un codice QR leggi l’indirizzo prima di aprirlo. Un nome simile non è lo stesso nome.',
    'Look at the destination without opening it: press and hold the link or hover over it; for a QR code read the address before opening it. A similar name is not the same name.'
  ),
  'q5-title': bi('Posso farlo da solo, per un’altra strada?', 'Can I do it myself, another way?'),
  'q5-body': bi(
    'Apri tu l’app o il sito, componi tu il numero. Se la cosa è vera, la ritrovi lì; se non c’è, avevi appena evitato un problema.',
    'Open the app or site yourself, dial the number yourself. If it is real, you will find it there; if it is not, you just avoided a problem.'
  ),
  caution: bi(
    'Nessun segnale strano non dimostra che un messaggio sia sicuro: nel dubbio, verifica fuori dal messaggio.',
    'No odd sign does not prove a message is safe: when in doubt, verify outside the message.'
  ),
  'already-clicked': bi('Hai già cliccato, risposto o pagato?', 'Already clicked, replied or paid?'),
  'already-clicked-body': bi(
    'Non vergognarti e non aspettare: cambia la password dal sito vero, attiva la verifica in due passaggi, avvisa la banca o chi serve. Guida passo per passo nel sito: Guida › Ho cliccato, e adesso?',
    'Do not feel ashamed and do not wait: change the password on the real site, turn on two-step verification, tell the bank or whoever needs to know. Step-by-step guide on the site: Guide › I clicked, and now?'
  ),
  print: bi('Stampa o salva come PDF', 'Print or save as PDF'),
  'print-hint': bi(
    'Si apre la finestra di stampa del browser: scegli «Salva come PDF» se non hai una stampante.',
    'The browser print window opens: choose “Save as PDF” if you have no printer.'
  ),
  'include-summary': bi('Aggiungi alla stampa il mio riepilogo', 'Add my summary to the printout'),
  'summary-title': bi('Il mio allenamento', 'My practice'),
  'summary-note': bi(
    'Solo conteggi, calcolati su questo dispositivo: nessun nome, nessun contenuto, nessuna data. Non è una certificazione.',
    'Counts only, worked out on this device: no names, no content, no dates. It is not a certification.'
  ),
  'summary-scenes': bi('Simulazioni provate', 'Simulations tried'),
  'summary-alone': bi(
    'Rischio riconosciuto da solo al primo tentativo',
    'Risk recognised on your own at the first attempt'
  ),
  'summary-answers': bi('Domande della Verifica svolte', 'Assessment questions answered'),
  'summary-empty': bi(
    'Non hai ancora provato nessuna simulazione su questo dispositivo.',
    'You have not tried any simulation on this device yet.'
  ),
  site: bi(
    'BiteRadar: allenamento gratuito, nel tuo browser, senza invio di dati.',
    'BiteRadar: free practice, in your browser, nothing is sent anywhere.'
  )
} as const;

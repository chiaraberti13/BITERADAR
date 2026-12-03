import { bi, type Localized } from '../types';

export interface HelpItem {
  term: string | Localized;
  def: Localized;
}

export const gameHelp = {
  title: bi('Prima volta qui? Come funziona Spot the Phish', 'First time here? How Spot the Phish works'),
  intro: bi(
    'È un allenamento senza rischi. Ti mostriamo un’email inventata con gli stessi indizi che guarderebbe un esperto. Tu decidi se fidarti e che cosa fare, poi leggi la spiegazione. Non servono conoscenze tecniche: ogni sigla è spiegata qui sotto e vicino al caso. Nessuna email vera, nessun dato inviato a un server, nessun voto: si impara confrontando il tuo ragionamento con il nostro.',
    'It is a risk-free workout. We show you an invented email with the same clues an expert would check. You decide whether to trust it and what to do, then read the explanation. No technical knowledge is needed: every acronym is explained below and next to the case. No real emails, no data sent to a server, no grades: you learn by comparing your reasoning with ours.'
  ),
  steps: [
    {
      term: bi('1 · Leggi la situazione', '1 · Read the situation'),
      def: bi(
        'Il riquadro in evidenza racconta che cosa è successo, come in una scena reale: per esempio “ricevi un avviso di reset password che non hai chiesto”.',
        'The highlighted box tells you what happened, like a real scene: for example “you receive a password-reset notice you never asked for”.'
      )
    },
    {
      term: bi('2 · Guarda gli indizi', '2 · Look at the clues'),
      def: bi(
        'Sotto trovi una webmail simulata: usala come la tua. Clicca il nome del mittente, passa il mouse sul pulsante, premi «Rispondi», apri «⋮ Altro → Mostra originale». Ogni controllo ti spiega che cosa stai vedendo. Una tabella riassuntiva è nascosta più in basso, per chi la vuole.',
        'Below is a simulated webmail: use it like your own. Click the sender’s name, hover the button, press “Reply”, open “⋮ More → Show original”. Each control explains what you are looking at. A summary table is tucked away further down, for those who want it.'
      )
    },
    {
      term: bi('3 · Scegli il giudizio', '3 · Pick the judgment'),
      def: bi(
        'Legittima, Phishing o Dati insufficienti. Scegli quello che i dati sostengono meglio, non quello che ti “sembra”.',
        'Legitimate, Phishing or Insufficient evidence. Choose what the data supports best, not what merely “feels” right.'
      )
    },
    {
      term: bi('4 · Scegli il prossimo passo', '4 · Pick the next step'),
      def: bi(
        'Anche una buona diagnosi serve a poco se poi fai la cosa sbagliata. Per questo c’è una seconda domanda: che cosa fai adesso? Poi leggi perché, che cosa non si può concludere e come verificare.',
        'A good diagnosis helps little if you then do the wrong thing. That is why there is a second question: what do you do now? Then read why, what cannot be concluded and how to verify.'
      )
    }
  ] satisfies HelpItem[],
  scoring: bi(
    'Il punteggio ha due parti separate: Giudizio (hai riconosciuto la situazione?) e Azione (hai scelto il passo sicuro?). “Dati insufficienti” è una risposta vera e spesso quella giusta: significa che da quel messaggio non puoi decidere e devi controllare altrove, per esempio aprendo il sito dal tuo segnalibro.',
    'The score has two separate parts: Judgment (did you recognise the situation?) and Action (did you choose the safe step?). “Insufficient evidence” is a real answer and often the right one: it means you cannot decide from that message and must check elsewhere, for example by opening the site from your own bookmark.'
  ),
  example: bi(
    'Esempio svolto. Arriva un “reset password” che non hai chiesto; il controllo DMARC è fallito e il link porta a un nome quasi identico a quello dell’azienda. Giudizio: Phishing. Prossimo passo: segnala e non cliccare. Per controllare l’account apri il sito dal tuo segnalibro.',
    'Worked example. A “password reset” arrives that you did not ask for; the DMARC check failed and the link leads to a name almost identical to the company’s. Judgment: Phishing. Next step: report it and do not click. To check your account, open the site from your own bookmark.'
  ),
  modesTitle: bi('Quale modalità scegliere', 'Which mode to choose'),
  modes: [
    {
      term: bi('Allenamento', 'Practice'),
      def: bi(
        'Il punto di partenza: un caso alla volta, spiegazione subito dopo ogni risposta. Comincia dal Livello 1.',
        'The place to start: one case at a time, explanation right after each answer. Begin with Level 1.'
      )
    },
    {
      term: bi('Sfida del giorno', 'Daily challenge'),
      def: bi(
        'Un solo caso al giorno, lo stesso per tutti (fuso UTC). Utile per confrontare le risposte con colleghi o amici.',
        'One case per day, the same for everyone (UTC). Handy for comparing answers with colleagues or friends.'
      )
    },
    {
      term: bi('Campagna awareness', 'Awareness campaign'),
      def: bi(
        '9 casi in tre fasi (pre-test e post-test senza spiegazioni, allenamento in mezzo) per misurare se si è imparato.',
        '9 cases in three phases (pre-test and post-test without explanations, practice in between) to measure whether you have learned.'
      )
    }
  ] satisfies HelpItem[]
};

export const clueLegend = {
  title: bi('Che cosa significano questi campi?', 'What do these fields mean?'),
  note: bi(
    'Nel tuo programma di posta di solito vedi soltanto nome e indirizzo del mittente: gli altri campi non compaiono nel messaggio. Stanno nel “sorgente” (Gmail: Mostra originale; Outlook: Visualizza dettagli messaggio; Thunderbird: Visualizza sorgente). Qui sono riassunti in tabella, con dati simulati; il pulsante “Mostra come appare nel sorgente dell’email” li mostra con la scrittura reale. L’Analizzatore li legge per te.',
    'In your mail program you usually see only the sender’s name and address: the other fields do not appear in the message. They live in the “source” (Gmail: Show original; Outlook: View message details; Thunderbird: View source). Here they are summarised in a table, with simulated data; the “Show how it looks in the email source” button shows them in their real notation. The Analyzer reads them for you.'
  ),
  items: [
    {
      term: 'From',
      def: bi(
        'Chi risulta mittente. Il nome può essere scelto da chiunque; conta il dominio dopo la @ (per esempio biblioteca.example).',
        'Who appears as sender. Anyone can pick the name; what counts is the domain after the @ (for example biblioteca.example).'
      )
    },
    {
      term: 'Reply-To',
      def: bi(
        'Dove andrebbe la tua risposta. Se il dominio è diverso dal mittente, la risposta finisce a qualcun altro.',
        'Where your reply would go. If the domain differs from the sender’s, your reply goes to someone else.'
      )
    },
    {
      term: 'Return-Path',
      def: bi(
        'Indirizzo tecnico per i messaggi di errore. Nelle newsletter è spesso diverso dal mittente ed è normale.',
        'Technical address for bounce messages. In newsletters it often differs from the sender and that is normal.'
      )
    },
    {
      term: 'Auth (SPF · DKIM · DMARC)',
      def: bi(
        'Tre controlli automatici fatti dal server che ha ricevuto il messaggio. SPF: il server era autorizzato a inviare per quel dominio? DKIM: la firma digitale del dominio è valida? DMARC: uno dei due coincide con il dominio mostrato in From? “pass” = superato, “fail” = fallito, “none” = assente. Attenzione: pass dimostra che un dominio è configurato bene, non che sia onesto; anche un truffatore può avere un dominio tutto in regola.',
        'Three automatic checks made by the server that received the message. SPF: was the server allowed to send for that domain? DKIM: is the domain’s digital signature valid? DMARC: does one of them match the domain shown in From? “pass” = passed, “fail” = failed, “none” = absent. Careful: pass proves a domain is well configured, not that it is honest; a fraudster can own a perfectly configured domain.'
      )
    },
    {
      term: 'URL',
      def: bi(
        'Dove porta davvero il link. Il testo di un link può mentire, la destinazione no. Scritture come hxxps e [.] sono indirizzi resi innocui (“defang”) perché nessuno li apra per errore.',
        'Where the link really goes. A link’s text can lie, its destination cannot. Forms like hxxps and [.] are defanged addresses made harmless so nobody opens them by mistake.'
      )
    },
    {
      term: bi('Allegato', 'Attachment'),
      def: bi(
        'Il file allegato e che cosa si può dire senza aprirlo. Aprire un allegato dubbio “per vedere” è proprio ciò che si vuole evitare.',
        'The attached file and what can be said without opening it. Opening a doubtful attachment “just to see” is exactly what you want to avoid.'
      )
    },
    {
      term: bi('Contesto', 'Context'),
      def: bi(
        'Informazione sulla situazione, non tecnica: l’hai chiesto tu? Te lo aspettavi? Spesso decide più del resto.',
        'Non-technical information about the situation: did you ask for it? Were you expecting it? It often decides more than anything else.'
      )
    }
  ] as HelpItem[]
};

export const answerHelp = {
  judgments: [
    {
      term: bi('Legittima', 'Legitimate'),
      def: bi(
        'Indizi e un tuo controllo indipendente sostengono che l’operazione è reale.',
        'The clues and an independent check of yours support that the operation is real.'
      )
    },
    {
      term: 'Phishing',
      def: bi('Gli indizi indicano un tentativo di inganno.', 'The clues point to an attempt to deceive.')
    },
    {
      term: bi('Dati insufficienti', 'Insufficient evidence'),
      def: bi(
        'Non puoi decidere da qui: va verificato altrove. È spesso la risposta giusta.',
        'You cannot decide from here: it must be verified elsewhere. It is often the right answer.'
      )
    }
  ] as HelpItem[],
  actions: [
    {
      term: bi('Prosegui dal canale ufficiale', 'Proceed via the official channel'),
      def: bi(
        'Continua, ma partendo da un sito o un’app che conosci, non dal messaggio.',
        'Carry on, but starting from a site or app you know, not from the message.'
      )
    },
    {
      term: bi('Interrompi e segnala', 'Stop and report'),
      def: bi(
        'Non cliccare né rispondere; inoltra il messaggio a chi se ne occupa (IT, sicurezza, fornitore).',
        'Do not click or reply; forward the message to whoever handles it (IT, security, the provider).'
      )
    },
    {
      term: bi('Sospendi e verifica fuori banda', 'Pause and verify out of band'),
      def: bi(
        'Fermati e controlla con un altro canale già noto, per esempio una telefonata a un numero che avevi.',
        'Pause and check through another, already known channel, for example a call to a number you already had.'
      )
    }
  ] as HelpItem[]
};

export const startHere = {
  title: bi('Nuovo qui? Un percorso consigliato', 'New here? A suggested path'),
  steps: [
    {
      href: '#analyzer',
      label: bi('1 · Prova un esempio nell’Analizzatore', '1 · Try an example in the Analyzer'),
      def: bi(
        'Scegli un esempio sintetico e guarda che cosa prova, che cosa nasconde e che cosa resta da verificare.',
        'Pick a synthetic example and see what it proves, what it hides and what is left to verify.'
      )
    },
    {
      href: '#guide/what-is-phishing',
      label: bi('2 · Leggi la prima guida', '2 · Read the first guide'),
      def: bi(
        'Che cos’è il phishing e come si presenta, per email, SMS e chat: la base per capire tutto il resto.',
        'What phishing is and how it shows up by email, SMS and chat: the base for understanding everything else.'
      )
    },
    {
      href: '#game',
      label: bi('3 · Allenati con Spot the Phish', '3 · Practise with Spot the Phish'),
      def: bi(
        'Livello 1, modalità Allenamento: con la spiegazione dopo ogni caso.',
        'Level 1, Practice mode: with the explanation after every case.'
      )
    }
  ]
};

export type MailPart = 'from' | 'reply' | 'link' | 'attach' | 'source' | 'context';
export const mailMock = {
  title: bi('Esplora un’email com’è davvero', 'Explore an email as it really looks'),
  intro: bi(
    'Questa è una webmail simulata, con cartelle, elenco dei messaggi e barra degli strumenti come in un servizio vero (i dati sono inventati). Usala come useresti la tua: clicca il nome del mittente, passa il mouse sul pulsante, premi «Rispondi», apri il menu ⋮. Dove clicchi, compare una nota che spiega che cosa stai vedendo e come controllarlo.',
    'This is a simulated webmail, with folders, message list and toolbar as in a real service (the data is made up). Use it as you would use your own: click the sender’s name, hover the button, press “Reply”, open the ⋮ menu. Wherever you click, a note appears explaining what you are looking at and how to check it.'
  ),
  hintsLabel: bi('Evidenzia che cosa si può provare', 'Highlight what you can try'),
  todoTitle: bi('Da provare nella finestra', 'To try in the window'),
  todo: {
    from: bi('Clicca sul nome del mittente', 'Click the sender’s name'),
    reply: bi('Premi «Rispondi» e guarda a chi andrebbe', 'Press “Reply” and see who it would go to'),
    link: bi('Passa il mouse sul pulsante (o toccalo)', 'Hover the button (or tap it)'),
    attach: bi('Clicca sull’allegato', 'Click the attachment'),
    source: bi('Apri ⋮ Altro → Mostra originale', 'Open ⋮ More → Show original'),
    context: bi('Chiediti che cosa sai tu di questo messaggio', 'Ask yourself what you know about this message')
  } as Record<MailPart, Localized>,
  outsideTitle: bi('Fuori dalla finestra', 'Outside the window'),
  outsideText: bi(
    'Un indizio non compare in nessuna webmail: ciò che sai tu. Premi il pulsante per ragionarci.',
    'One clue appears in no webmail: what you know. Press the button to think it through.'
  ),
  outsideButton: bi('Che cosa so di questo messaggio?', 'What do I know about this message?'),
  progress: (n: number, total: number): Localized =>
    bi(`Hai esplorato ${n} ${n === 1 ? 'punto' : 'punti'} su ${total}.`, `You have explored ${n} of ${total} points.`),
  parts: {
    from: {
      tag: bi('Chi ha scritto', 'Who wrote it'),
      where: bi(
        'Il «mittente» è la persona o l’azienda che dichiara di averti scritto. Di solito vedi solo un nome, che chiunque può scegliere a piacere (anche «La tua banca»). Quello che conta è l’indirizzo vero, con la parte dopo la @ (il «dominio»): compare cliccando sul nome.',
        'The “sender” is the person or company claiming to have written to you. You usually see only a name, which anyone can pick freely (even “Your bank”). What counts is the real address, with the part after the @ (the “domain”): it appears when you click the name.'
      ),
      how: bi(
        'Guarda il dominio dopo la @ e chiediti: è quello che mi aspetto da questa azienda o persona? Se è diverso o strano, non fidarti del nome.',
        'Look at the domain after the @ and ask: is it the one I expect from this company or person? If it is different or odd, do not trust the name.'
      )
    },
    reply: {
      tag: bi('Dove va la tua risposta', 'Where your reply goes'),
      where: bi(
        'Un’email può avere un secondo indirizzo («Reply-To», cioè «rispondi a») diverso dal mittente. Se premi «Rispondi», la tua risposta va lì, e non a chi ti ha scritto. Non lo vedi nel messaggio: compare solo quando rispondi. I truffatori lo usano per ricevere le tue risposte a un indirizzo che controllano loro.',
        'An email can have a second address (“Reply-To”) different from the sender. If you press “Reply”, your answer goes there, not to whoever wrote to you. You do not see it in the message: it only shows when you reply. Scammers use it to receive your answers at an address they control.'
      ),
      how: bi(
        'Prima di scrivere, leggi nel campo «A:» a chi andrebbe. Se il dominio è diverso da quello del mittente, fermati e contatta l’azienda con un canale che conosci.',
        'Before writing, read in the “To:” field who it would go to. If the domain differs from the sender’s, stop and contact the company through a channel you know.'
      )
    },
    link: {
      tag: bi('Dove porta il link', 'Where the link goes'),
      where: bi(
        'Il testo di un pulsante o di un link lo sceglie chi scrive: può dire una cosa e portare altrove. L’indirizzo vero compare in basso a sinistra quando ci passi sopra con il mouse, o tenendo premuto sul telefono, senza cliccare.',
        'The text of a button or link is chosen by whoever writes it: it can say one thing and go elsewhere. The real address appears at the bottom left when you hover over it, or long-press on a phone, without clicking.'
      ),
      how: bi(
        'Leggi il nome del sito prima del primo «/» (per esempio in «https://sito.example/pagina» è «sito.example») e confrontalo con il sito che conosci. Nel dubbio non cliccare: apri il sito dai tuoi segnalibri.',
        'Read the site name before the first “/” (for example in “https://site.example/page” it is “site.example”) and compare it with the site you know. If in doubt do not click: open the site from your bookmarks.'
      )
    },
    attach: {
      tag: bi('Allegato', 'Attachment'),
      where: bi(
        'Un file allegato al messaggio, con nome e dimensione. Il nome può ingannare (per esempio «fattura.pdf.zip» non è un PDF): il tipo vero lo stabilisce il contenuto del file.',
        'A file attached to the message, with name and size. The name can mislead (for example “invoice.pdf.zip” is not a PDF): the real type is determined by the file’s content.'
      ),
      how: bi(
        'Aprilo solo se lo aspettavi da quella persona. Diffida di archivi (.zip), doppie estensioni e documenti che chiedono di «abilitare le macro».',
        'Open it only if you expected it from that person. Distrust archives (.zip), double extensions and documents asking you to “enable macros”.'
      )
    },
    source: {
      tag: bi('Dati tecnici (sorgente)', 'Technical data (source)'),
      where: bi(
        'Ogni email porta con sé righe tecniche che di solito non vedi: da dove è partita e se il server del mittente ha superato tre controlli automatici (SPF, DKIM, DMARC). Si aprono da «⋮ Altro → Mostra originale» (Gmail) o «Visualizza sorgente» (Thunderbird).',
        'Every email carries technical lines you usually do not see: where it came from and whether the sender’s server passed three automatic checks (SPF, DKIM, DMARC). Open them from “⋮ More → Show original” (Gmail) or “View source” (Thunderbird).'
      ),
      how: bi(
        'Cerca la riga «Authentication-Results». «pass» significa controllo superato, «fail» fallito. Attenzione: pass dimostra solo che il dominio è configurato bene, non che chi scrive sia onesto. Puoi incollare il sorgente nell’Analizzatore per farlo leggere a BiteRadar.',
        'Find the “Authentication-Results” line. “pass” means check passed, “fail” failed. Careful: pass only proves the domain is well configured, not that whoever writes is honest. You can paste the source into the Analyzer to have BiteRadar read it.'
      )
    },
    context: {
      tag: bi('Quello che sai tu', 'What you know'),
      where: bi(
        'Nessuna webmail può mostrarlo: è ciò che sai già. Se hai chiesto tu quell’operazione, se aspettavi il messaggio, se conosci la persona. Spesso è l’indizio più forte.',
        'No webmail can show it: it is what you already know. Whether you asked for that operation, whether you were expecting the message, whether you know the person. It is often the strongest clue.'
      ),
      how: bi(
        'Chiediti: l’ho avviato io? me l’aspettavo? conosco davvero questa persona? Poi verifica da un canale che scegli tu (sito digitato a mano, telefono noto).',
        'Ask yourself: did I start this? was I expecting it? do I really know this person? Then verify through a channel you choose (a hand-typed site, a known phone number).'
      )
    }
  }
};

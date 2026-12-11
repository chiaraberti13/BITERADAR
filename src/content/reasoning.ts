import { bi, type Localized } from '../types';

/**
 * AN-49 — "Reason in four steps": the learner separates what is observed from what is inferred, picks an
 * interpretation, rates how sure the evidence allows them to be, and only then chooses an action. A good action
 * reached through weak reasoning is reported as such. All brands, numbers and people are invented.
 */
export type Certainty = 'unsure' | 'probable' | 'certain';
export type Quality = 0 | 1 | 2;

export interface Statement {
  text: Localized;
  /** true: directly observable in the message; false: an inference presented as if it were a fact. */
  fact: boolean;
  why: Localized;
}
export interface Choice {
  text: Localized;
  quality: Quality;
  why: Localized;
}
export interface ReasonCase {
  id: string;
  channel: Localized;
  title: Localized;
  /** What the person sees, as synthetic lines. */
  message: Localized[];
  /** Context the person knows and the message does not show. */
  context: Localized;
  statements: Statement[];
  interpretations: Choice[];
  best: Certainty;
  certaintyWhy: Localized;
  actions: Choice[];
}

export const CERTAINTY_ORDER: readonly Certainty[] = ['unsure', 'probable', 'certain'];

const S = (it: string, en: string, fact: boolean, whyIt: string, whyEn: string): Statement => ({
  text: bi(it, en),
  fact,
  why: bi(whyIt, whyEn)
});
const C = (it: string, en: string, quality: Quality, whyIt: string, whyEn: string): Choice => ({
  text: bi(it, en),
  quality,
  why: bi(whyIt, whyEn)
});

const rot = <T>(a: T[], k: number): T[] => a.map((_, i) => a[(i + k) % a.length] as T);

const BASE_CASES: readonly ReasonCase[] = [
  {
    id: 'rs-parcel',
    channel: bi('SMS', 'Text message'),
    title: bi('Un pacco in giacenza', 'A parcel on hold'),
    message: [
      bi('Da: PostaVeloce (nome del mittente, non un numero)', 'From: PostaVeloce (sender name, not a number)'),
      bi(
        'Pacco in giacenza. Paga 1,49 € di spese entro 24 ore: postaveloce-ritiro[.]example/p',
        'Parcel on hold. Pay €1.49 handling within 24 hours: postaveloce-ritiro[.]example/p'
      )
    ],
    context: bi(
      'Il sito ufficiale di PostaVeloce è postaveloce.example. Stai aspettando un ordine, ma non ricordi il corriere.',
      'PostaVeloce’s official site is postaveloce.example. You are waiting for an order, but you do not remember the courier.'
    ),
    statements: [
      S(
        'Chiede di pagare una piccola somma entro 24 ore.',
        'It asks you to pay a small amount within 24 hours.',
        true,
        'È scritto nel messaggio: si legge senza interpretare.',
        'It is written in the message: you can read it without interpreting.'
      ),
      S(
        'Il link porta a un dominio diverso da postaveloce.example.',
        'The link goes to a domain different from postaveloce.example.',
        true,
        'Si confronta il testo del link con il sito ufficiale che conosci: è un dato.',
        'You compare the link text with the official site you know: it is a data point.'
      ),
      S(
        'Non c’è il numero di spedizione né il tuo nome.',
        'There is no tracking number and no name of yours.',
        true,
        'Un’assenza verificabile guardando il testo.',
        'An absence you can check by reading the text.'
      ),
      S(
        'Il mittente è un truffatore.',
        'The sender is a scammer.',
        false,
        'È una conclusione, non un’osservazione: dipende da come leggi i dati sopra.',
        'It is a conclusion, not an observation: it depends on how you read the data above.'
      ),
      S(
        'Ti hanno scritto perché l’azienda ha subito una violazione dei dati.',
        'They wrote to you because the company suffered a data breach.',
        false,
        'È una spiegazione ipotetica: i numeri si ottengono in molti modi e il messaggio non lo dice.',
        'It is a hypothetical explanation: numbers are obtained in many ways and the message does not say.'
      ),
      S(
        'Il messaggio è stato inviato da un sistema automatico.',
        'The message was sent by an automated system.',
        false,
        'Non lo puoi vedere: è una supposizione sul modo in cui è stato spedito.',
        'You cannot see it: it is an assumption about how it was sent.'
      )
    ],
    interpretations: [
      C(
        'Probabile truffa sulle consegne: dominio estraneo, piccola somma, urgenza.',
        'Likely a delivery scam: unrelated domain, small amount and urgency.',
        2,
        'Combina tre dati osservati senza aggiungere altro. Resta un’ipotesi, ma ben sostenuta.',
        'It combines three observed data points without adding anything. It remains a hypothesis, but a well-supported one.'
      ),
      C(
        'Notifica vera: il corriere usa un sito diverso da quello ufficiale per far pagare le spese.',
        'Genuine notice: the courier uses a site other than its official one to charge handling fees.',
        1,
        'Possibile in astratto, ma nulla nel messaggio lo sostiene e il controllo è semplice e gratuito.',
        'Possible in the abstract, but nothing in the message supports it and checking is easy and free.'
      ),
      C(
        'Spam innocuo: se non clicco non succede niente e posso ignorarlo.',
        'Harmless spam: if I do not click, nothing happens and I can ignore it.',
        0,
        'Ignora che lo scopo è indurre un’azione; non dire “innocuo” senza aver deciso come comportarsi.',
        'It ignores that the aim is to induce an action; do not call it “harmless” before deciding what to do.'
      )
    ],
    best: 'probable',
    certaintyWhy: bi(
      'Tre dati convergono, ma non hai verificato sul sito del corriere: “probabile” è la fiducia che le prove consentono.',
      'Three data points converge, but you have not checked on the courier’s site: “probable” is the confidence the evidence allows.'
    ),
    actions: [
      C(
        'Apri il link per vedere se la richiesta di pagamento viene davvero dal corriere.',
        'Open the link to see whether the payment request really comes from the courier.',
        0,
        'Il controllo si fa su un canale tuo, non dentro il percorso proposto da chi ti scrive.',
        'The check is done on a channel of your own, not inside the path offered by the sender.'
      ),
      C(
        'Apri l’app del corriere o digita tu il suo indirizzo, controlla e segnala l’SMS.',
        'Open the courier’s app or type its address yourself, check and report the text.',
        2,
        'È una verifica indipendente e lascia la decisione ai fatti.',
        'It is an independent check and leaves the decision to the facts.'
      ),
      C(
        'Rispondi “STOP” per non ricevere altri messaggi da questo mittente.',
        'Reply “STOP” so you stop receiving messages from this sender.',
        0,
        'Una risposta conferma che il numero è attivo e aumenta i messaggi.',
        'A reply confirms the number is live and increases the messages.'
      ),
      C(
        'Cancella il messaggio e non fai altro: se l’ordine esiste, prima o poi lo scoprirai.',
        'Delete the message and do nothing else: if the order exists, you will find out sooner or later.',
        1,
        'Evita il rischio, ma se l’ordine esiste resti senza sapere dov’è e non segnali.',
        'It avoids the risk, but if the order exists you do not know where it is and you do not report.'
      )
    ]
  },
  {
    id: 'rs-card',
    channel: bi('Email', 'Email'),
    title: bi('Avviso di pagamento con carta', 'Card payment notice'),
    message: [
      bi('Da: avvisi@bancademo.example', 'From: avvisi@bancademo.example'),
      bi(
        'Hai pagato 34,90 € a Libreria Aurora con la carta ****1234. Se non riconosci l’operazione, apri l’app e blocca la carta.',
        'You paid €34.90 to Libreria Aurora with card ****1234. If you do not recognise the payment, open the app and block the card.'
      )
    ],
    context: bi(
      'Dieci minuti fa hai comprato un libro da Libreria Aurora con quella carta. Il dominio della tua banca è bancademo.example.',
      'Ten minutes ago you bought a book from Libreria Aurora with that card. Your bank’s domain is bancademo.example.'
    ),
    statements: [
      S(
        'Il messaggio non contiene link né allegati.',
        'The message contains no links or attachments.',
        true,
        'Si vede leggendo il testo.',
        'You can see it by reading the text.'
      ),
      S(
        'Importo ed esercente coincidono con un acquisto che hai appena fatto.',
        'Amount and merchant match a purchase you just made.',
        true,
        'È un confronto tra ciò che il messaggio dice e ciò che sai tu.',
        'It is a comparison between what the message says and what you know.'
      ),
      S(
        'Ti invita a usare l’app, non un link.',
        'It tells you to use the app, not a link.',
        true,
        'Lo dice il testo.',
        'The text says so.'
      ),
      S(
        'Una banca vera non scriverebbe con questo tono.',
        'A real bank would not write in this tone.',
        false,
        'È un giudizio soggettivo: le banche vere usano toni molto diversi.',
        'It is a subjective judgement: real banks use very different tones.'
      ),
      S(
        'Il messaggio è sicuro perché è scritto bene.',
        'The message is safe because it is well written.',
        false,
        'La buona scrittura non prova nulla: anche i messaggi fraudolenti possono essere ben scritti.',
        'Good writing proves nothing: fraudulent messages can be well written too.'
      ),
      S(
        'Il mittente è verificato perché il nome è quello giusto.',
        'The sender is verified because the name is right.',
        false,
        'Il nome visibile si può scegliere liberamente: non è una verifica.',
        'The visible name can be freely chosen: it is not a verification.'
      )
    ],
    interpretations: [
      C(
        'Probabilmente una notifica vera: coincide con un tuo acquisto, non chiede nulla.',
        'Probably genuine: it matches a purchase of yours, asks for nothing.',
        2,
        'Si appoggia a due dati indipendenti dal messaggio. Anche qui l’assenza di segnali non è una prova.',
        'It rests on two data points independent of the message. Here too, the absence of signals is not proof.'
      ),
      C(
        'Phishing: le banche non mandano mai email di questo tipo ai clienti.',
        'Phishing: banks never send emails of this kind to customers.',
        0,
        'È falso come regola generale: molte banche inviano avvisi. Un sospetto automatico non è ragionamento.',
        'It is false as a general rule: many banks send notices. Automatic suspicion is not reasoning.'
      ),
      C(
        'Non si può dire nulla finché non si chiama la banca per chiedere conferma.',
        'Nothing can be said until the bank is called to ask for confirmation.',
        1,
        'Prudente ma eccessivo: hai già due riscontri. Resta utile controllare nell’app.',
        'Cautious but excessive: you already have two matches. Checking in the app is still useful.'
      )
    ],
    best: 'probable',
    certaintyWhy: bi(
      'I riscontri sono buoni ma vengono dal messaggio e dalla tua memoria: l’app darebbe conferma indipendente.',
      'The matches are good but come from the message and your memory: the app would give independent confirmation.'
    ),
    actions: [
      C(
        'Apri tu l’app della banca e guarda il movimento.',
        'Open the bank’s app yourself and look at the transaction.',
        2,
        'Conferma indipendente senza usare nulla del messaggio.',
        'Independent confirmation without using anything from the message.'
      ),
      C(
        'Blocca subito la carta per sicurezza.',
        'Block the card straight away, just to be on the safe side.',
        0,
        'Reazione sproporzionata: crea disagi e ti fa saltare il passo di verifica.',
        'Disproportionate reaction: it causes disruption and skips the verification step.'
      ),
      C(
        'Ignora l’avviso: tanto riconosci l’acquisto.',
        'Ignore the notice: you recognise the purchase anyway.',
        1,
        'Ragionevole, ma se l’avviso fosse falso non ti accorgeresti di un diverso addebito.',
        'Reasonable, but if the notice were fake you would not notice a different charge.'
      ),
      C(
        'Rispondi all’email chiedendo conferma.',
        'Reply to the email asking the sender for confirmation.',
        0,
        'Rispondere a un mittente non verificato non è una verifica.',
        'Replying to an unverified sender is not a check.'
      )
    ]
  },
  {
    id: 'rs-colleague',
    channel: bi('Email di lavoro', 'Work email'),
    title: bi('Un documento da un collega', 'A document from a colleague'),
    message: [
      bi(
        'Da: Marco Bianchi <marco.bianchi.work@mailpersonale.example>',
        'From: Marco Bianchi <marco.bianchi.work@mailpersonale.example>'
      ),
      bi('Oggetto: Puoi dare un’occhiata?', 'Subject: Can you take a look?'),
      bi(
        'Ciao, ti condivido un file, dimmi cosa ne pensi. Link: docs-condivisi.example/d/8f2',
        'Hi, sharing a file with you, tell me what you think. Link: docs-condivisi.example/d/8f2'
      )
    ],
    context: bi(
      'Marco è un collega vero. Di solito vi scrivete dalla posta aziendale, ma ogni tanto lavora da casa.',
      'Marco is a real colleague. You usually write from company mail, but he sometimes works from home.'
    ),
    statements: [
      S(
        'Il nome mostrato è quello di Marco ma l’indirizzo è di un servizio di posta personale.',
        'The displayed name is Marco’s but the address is from a personal mail service.',
        true,
        'Si legge nell’intestazione del messaggio.',
        'You read it in the message header.'
      ),
      S(
        'Il testo è breve e non cita nessun progetto.',
        'The text is short and mentions no project.',
        true,
        'Si vede leggendo.',
        'You can see it by reading.'
      ),
      S(
        'Il link porta a un servizio di condivisione documenti.',
        'The link goes to a document-sharing service.',
        true,
        'È indicato dal dominio nel link.',
        'The domain in the link indicates it.'
      ),
      S(
        'L’account di Marco è stato violato.',
        'Marco’s account has been compromised.',
        false,
        'Un’ipotesi: potrebbe esserlo, ma anche usare un indirizzo personale.',
        'A hypothesis: it could be, but he could also be using a personal address.'
      ),
      S(
        'È un attacco mirato contro di te.',
        'It is a targeted attack against you.',
        false,
        'Non hai dati sul bersaglio: potrebbe essere inviato a molti.',
        'You have no data on the target: it could be sent to many.'
      ),
      S(
        'Il servizio di condivisione è affidabile perché è molto noto.',
        'The sharing service is reliable because it is well known.',
        false,
        'Un servizio noto può ospitare contenuti di chiunque: la fama non dice niente su questo file.',
        'A well-known service can host anyone’s content: fame says nothing about this file.'
      )
    ],
    interpretations: [
      C(
        'Non si può dire: può essere Marco con un altro indirizzo oppure un impostore.',
        'Cannot say: it may be Marco on another address, or an impostor.',
        2,
        'Riconosce i limiti dei dati e indica che serve una verifica fuori da questo messaggio.',
        'It recognises the limits of the data and indicates that a check outside this message is needed.'
      ),
      C(
        'Phishing certo: l’indirizzo è diverso da quello aziendale di Marco, quindi è un falso.',
        'Certain phishing: the address differs from Marco’s company one, so it is a fake.',
        0,
        'Un indirizzo diverso è un indizio, non una prova: troppo sicuro.',
        'A different address is a clue, not proof: too certain.'
      ),
      C(
        'È Marco, il nome è il suo, quindi il file va bene.',
        'It is Marco, the name is his, so the file is fine.',
        0,
        'Si fida del nome visibile, che è proprio ciò che si falsifica.',
        'It trusts the visible name, which is exactly what is forged.'
      )
    ],
    best: 'unsure',
    certaintyWhy: bi(
      'I dati non permettono di scegliere tra le due letture: “incerto” è la risposta onesta.',
      'The data do not allow choosing between the two readings: “unsure” is the honest answer.'
    ),
    actions: [
      C(
        'Chiedi a Marco, per telefono o in chat, se il file l’ha mandato lui.',
        'Ask Marco, by phone or chat, whether he sent the file.',
        2,
        'Verifica su un canale indipendente, senza aprire nulla.',
        'Check on an independent channel without opening anything.'
      ),
      C(
        'Apri il link solo per dare una rapida occhiata al documento, senza scaricarlo.',
        'Open the link just to take a quick look at the document, without downloading it.',
        0,
        'Aprire è già l’azione rischiosa, prima di aver verificato.',
        'Opening is already the risky action, before verifying.'
      ),
      C(
        'Rispondi a quell’indirizzo chiedendo: “Sei davvero tu, Marco?”',
        'Reply to that address asking: “Is it really you, Marco?”',
        0,
        'Se l’indirizzo non è di Marco, la risposta va a chi ha scritto.',
        'If the address is not Marco’s, the reply goes to whoever wrote.'
      ),
      C(
        'Segnala subito al reparto IT e non fai altro, senza sentire Marco.',
        'Report to IT straight away and do nothing else, without talking to Marco.',
        1,
        'Prudente e corretto in azienda, ma una telefonata a Marco avrebbe chiarito subito.',
        'Cautious and right at work, but a call to Marco would have clarified at once.'
      )
    ]
  },
  {
    id: 'rs-code',
    channel: bi('WhatsApp', 'WhatsApp'),
    title: bi('«Mi manda il codice?»', '“Can you send me the code?”'),
    message: [
      bi(
        'Giulia (contatto salvato): Ciao! Sto cambiando telefono e ho un problema con l’app…',
        'Giulia (saved contact): Hi! I am changing phone and I have a problem with the app…'
      ),
      bi(
        'Ti arriverà un codice via SMS: me lo mandi? Mi serve urgente 🙏',
        'You will get a code by text: can you send it to me? I need it urgently 🙏'
      )
    ],
    context: bi(
      'Pochi secondi prima hai ricevuto un SMS con un codice di verifica di WhatsApp che non avevi richiesto.',
      'A few seconds earlier you received a WhatsApp verification code by text that you had not requested.'
    ),
    statements: [
      S(
        'Chiede di inoltrarle un codice che ti arriva via SMS.',
        'It asks you to forward her a code that arrives by text.',
        true,
        'Lo scrive il messaggio.',
        'The message says so.'
      ),
      S(
        'Il codice è arrivato subito dopo senza che tu lo chiedessi.',
        'The code arrived right after without you asking for it.',
        true,
        'È un fatto della tua situazione, osservabile.',
        'It is a fact about your situation, observable.'
      ),
      S(
        'Il messaggio arriva da un contatto salvato in rubrica.',
        'The message comes from a contact saved in your address book.',
        true,
        'Lo vedi nell’app.',
        'You see it in the app.'
      ),
      S(
        'Giulia ha perso il controllo del suo account.',
        'Giulia has lost control of her account.',
        false,
        'È un’ipotesi molto plausibile, ma non lo vedi: potrebbe essere un suo account usato da altri o un altro errore.',
        'It is a very plausible hypothesis, but you cannot see it: her account could be in use by others or something else.'
      ),
      S(
        'Chi scrive sta cercando di prendere il tuo account.',
        'Whoever is writing is trying to take over your account.',
        false,
        'È la lettura del loro scopo: ragionevole, ma resta un’interpretazione.',
        'It is a reading of their purpose: reasonable, but still an interpretation.'
      ),
      S(
        'Giulia è stata ingenua a far sapere il suo numero.',
        'Giulia was naive to let her number out.',
        false,
        'È un giudizio senza dati, e non cambia ciò che devi fare.',
        'It is a judgement with no data, and it does not change what you must do.'
      )
    ],
    interpretations: [
      C(
        'Probabile tentativo di rubarti l’account WhatsApp tramite un contatto compromesso.',
        'Probably an attempt to steal your WhatsApp account through a compromised contact.',
        2,
        'Spiega insieme il codice non richiesto e la richiesta di inoltrarlo.',
        'It explains both the unrequested code and the request to forward it.'
      ),
      C(
        'Giulia ha sbagliato numero e vuole soltanto recuperare il suo codice personale.',
        'Giulia got a number wrong and only wants to recover her own personal code.',
        0,
        'Non spiega perché a te sia arrivato un codice che nessuno ti aveva spedito su tua richiesta.',
        'It does not explain why you received a code that you never asked to be sent.'
      ),
      C(
        'È uno scherzo di un amico che vuole solo farti perdere un po’ di tempo.',
        'It is a friend’s joke meant to waste a little of your time.',
        0,
        'Una supposizione comoda che minimizza un rischio concreto.',
        'A convenient assumption that plays down a concrete risk.'
      )
    ],
    best: 'certain',
    certaintyWhy: bi(
      'Un codice che non hai chiesto e che qualcuno ti chiede di inoltrare è un segnale così preciso che la certezza di non inoltrarlo è giustificata. Su chi sta scrivendo resti incerto, ma l’azione è chiara.',
      'A code you did not ask for that someone asks you to forward is such a specific signal that being certain not to forward it is justified. You remain unsure who is writing, but the action is clear.'
    ),
    actions: [
      C(
        'Non mandare nulla, chiama Giulia al suo numero e segnala il messaggio.',
        'Send nothing, call Giulia on her own number and report the message.',
        2,
        'Il codice resta tuo, e avvisi la persona che sta subendo un furto di account.',
        'The code stays yours, and you warn the person whose account is being taken.'
      ),
      C(
        'Invia il codice a Giulia per aiutarla a sistemare il problema.',
        'Send Giulia the code to help her sort out the problem.',
        0,
        'Consegni l’accesso al tuo account a chi te lo chiede.',
        'You hand access to your account to whoever asks for it.'
      ),
      C(
        'Rispondi chiedendo una prova che sia davvero lei, prima di decidere.',
        'Reply asking for proof that it is really her, before deciding.',
        1,
        'Non invii il codice, ma parli con chi potrebbe essere l’attaccante: meglio un canale diverso.',
        'You do not send the code, but you talk to whoever may be the attacker: a different channel is better.'
      ),
      C(
        'Blocca il contatto e non fai altro, così il problema è risolto.',
        'Block the contact and do nothing else, so the problem is solved.',
        1,
        'Ti protegge, ma Giulia non sa che il suo account è in uso da altri.',
        'It protects you, but Giulia does not know her account is being used by others.'
      )
    ]
  },
  {
    id: 'rs-bill',
    channel: bi('Email', 'Email'),
    title: bi('Una bolletta del fornitore', 'A supplier bill'),
    message: [
      bi('Da: clienti@energiademo.example', 'From: clienti@energiademo.example'),
      bi('Oggetto: Nuova bolletta disponibile', 'Subject: New bill available'),
      bi(
        'La tua bolletta di 63,20 € è disponibile. Accedi all’area clienti dal pulsante qui sotto per vederla.',
        'Your €63.20 bill is available. Sign in to the customer area with the button below to view it.'
      )
    ],
    context: bi(
      'Hai davvero un contratto con Energia Demo e nel tuo archivio ci sono bollette precedenti dallo stesso dominio. Le intestazioni mostrano SPF e DKIM superati.',
      'You do have a contract with Energia Demo and your archive holds earlier bills from the same domain. The headers show SPF and DKIM passed.'
    ),
    statements: [
      S(
        'Il dominio mittente coincide con quello delle bollette passate.',
        'The sender domain matches that of past bills.',
        true,
        'Lo confronti con le email in archivio.',
        'You compare it with the emails in your archive.'
      ),
      S(
        'SPF e DKIM risultano superati.',
        'SPF and DKIM show as passed.',
        true,
        'È un dato delle intestazioni.',
        'It is a data point from the headers.'
      ),
      S(
        'Per vedere la bolletta il messaggio ti porta a un pulsante con un link.',
        'To view the bill the message sends you to a button with a link.',
        true,
        'Lo vedi nel messaggio.',
        'You see it in the message.'
      ),
      S(
        'L’autenticazione superata significa che il messaggio è sicuro.',
        'Passed authentication means the message is safe.',
        false,
        'SPF e DKIM indicano che il dominio ha autorizzato l’invio, non che il contenuto o il link siano innocui.',
        'SPF and DKIM show the domain authorised the sending, not that the content or the link is harmless.'
      ),
      S(
        'L’importo è normale, quindi è vero.',
        'The amount is normal, so it is real.',
        false,
        'L’importo si può imitare: è coerente, non dimostra l’origine.',
        'The amount can be imitated: it is consistent, it does not prove the origin.'
      ),
      S(
        'Nessuno falsificherebbe una bolletta così piccola.',
        'Nobody would forge such a small bill.',
        false,
        'Le somme piccole sono proprio quelle che passano inosservate.',
        'Small sums are exactly those that go unnoticed.'
      )
    ],
    interpretations: [
      C(
        'Probabilmente legittima, ma il link va evitato: accedi dal tuo percorso abituale.',
        'Probably legitimate, but the link is best avoided: sign in through your usual route.',
        2,
        'Valuta l’origine con i dati e separa “il messaggio è plausibile” da “il link è sicuro”.',
        'It judges the origin with data and separates “the message is plausible” from “the link is safe”.'
      ),
      C(
        'È sicura al 100%: l’autenticazione tecnica del mittente è superata.',
        'It is 100% safe: the sender’s technical authentication passed.',
        0,
        'Confonde l’autenticazione del dominio con la sicurezza del contenuto.',
        'It confuses domain authentication with the safety of the content.'
      ),
      C(
        'È phishing: i link nelle email sono sempre pericolosi, qualunque sia il mittente.',
        'It is phishing: links in emails are always dangerous, whatever the sender.',
        0,
        'Una regola assoluta che ignora i dati a favore della legittimità.',
        'An absolute rule that ignores the data pointing to legitimacy.'
      )
    ],
    best: 'probable',
    certaintyWhy: bi(
      'Più riscontri indipendenti sul mittente, ma il percorso del link non è verificato: “probabile”.',
      'Several independent matches on the sender, but the link path is not verified: “probable”.'
    ),
    actions: [
      C(
        'Apri l’area clienti dal segnalibro o dall’app e controlla lì.',
        'Open the customer area from your bookmark or the app and check there.',
        2,
        'Raggiungi lo stesso servizio senza passare dal link del messaggio.',
        'You reach the same service without going through the message’s link.'
      ),
      C(
        'Clicca il pulsante nell’email: i controlli tecnici sono superati.',
        'Click the button in the email: the technical checks passed.',
        1,
        'Probabilmente andrà bene, ma usi il percorso proposto dal messaggio quando ne hai uno più sicuro.',
        'It will probably be fine, but you use the message’s path when a safer one exists.'
      ),
      C(
        'Paga subito dal link nell’email per non rischiare la mora.',
        'Pay straight away from the link in the email to avoid late fees.',
        0,
        'Paghi attraverso un percorso non verificato, per un’urgenza che il messaggio non dichiara.',
        'You pay through an unverified path, for an urgency the message does not state.'
      ),
      C(
        'Cancella l’email per precauzione e aspetti la prossima bolletta.',
        'Delete the email as a precaution and wait for the next bill.',
        1,
        'Sicuro, ma rischi di perdere una bolletta vera e non verifichi nulla.',
        'Safe, but you risk missing a real bill and you verify nothing.'
      )
    ]
  }
];

/** The authored order always lists the best answer first; rotate it so position never gives it away. */
export const REASON_CASES: readonly ReasonCase[] = BASE_CASES.map((c, i) => ({
  ...c,
  interpretations: rot(c.interpretations, (i + 1) % c.interpretations.length),
  actions: rot(c.actions, (i * 3 + 2) % c.actions.length)
}));

export interface ReasonResult {
  observation: number;
  observationMax: number;
  interpretation: Quality;
  certainty: Quality;
  action: Quality;
  verdict: 'solid' | 'weak-reasoning' | 'review';
}

/** Distance on the ordered scale decides the certainty score: right level 2, one step off 1, opposite 0. */
export function certaintyQuality(best: Certainty, chosen: Certainty): Quality {
  const d = Math.abs(CERTAINTY_ORDER.indexOf(best) - CERTAINTY_ORDER.indexOf(chosen));
  return d === 0 ? 2 : d === 1 ? 1 : 0;
}

export function scoreCase(
  c: ReasonCase,
  ticked: readonly number[],
  interpretation: number,
  certainty: Certainty,
  action: number
): ReasonResult {
  const observation = c.statements.filter((s, i) => ticked.includes(i) === s.fact).length;
  const interp = c.interpretations[interpretation]?.quality ?? 0;
  const cert = certaintyQuality(c.best, certainty);
  const act = c.actions[action]?.quality ?? 0;
  const strong = observation >= c.statements.length - 1 && interp >= 1 && cert >= 1;
  const verdict = strong && act >= 1 ? 'solid' : act === 2 ? 'weak-reasoning' : 'review';
  return {
    observation,
    observationMax: c.statements.length,
    interpretation: interp,
    certainty: cert,
    action: act,
    verdict
  };
}

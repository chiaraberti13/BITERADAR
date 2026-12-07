import { bi, type Localized } from '../types';
import type { ExerciseId } from './ids';

/**
 * Scenario-based assessment ("Verifica"). Each exercise belongs to one of the twelve domains,
 * links to the guide that teaches it and explains EVERY option, so a wrong choice teaches as much
 * as the right one. Domains and addresses are synthetic (`.example`, RFC 5737).
 */
export interface Option {
  text: Localized;
  why: Localized;
}

export interface Exercise {
  id: ExerciseId;
  /** Domain id (see `content/coverage.ts`). */
  domain: string;
  /** Slug of the guide to review (exists in `guides.json`). */
  guide: string;
  scenario: Localized;
  question: Localized;
  options: [Option, Option, Option];
  /** Index of the correct option. */
  answer: 0 | 1 | 2;
}

const o = (it: string, en: string, whyIt: string, whyEn: string): Option => ({
  text: bi(it, en),
  why: bi(whyIt, whyEn)
});

export const EXERCISES: readonly Exercise[] = [
  {
    id: 'spf-scope',
    domain: 'authentication',
    guide: 'authentication',
    scenario: bi(
      'Un messaggio mostra From: direzione@banca-clienti.example e Authentication-Results: spf=pass smtp.mailfrom=mailer.news-sender.example.',
      'A message shows From: direzione@banca-clienti.example and Authentication-Results: spf=pass smtp.mailfrom=mailer.news-sender.example.'
    ),
    question: bi('Cosa dimostra quel «spf=pass»?', 'What does that “spf=pass” prove?'),
    options: [
      o(
        'Che il server era autorizzato a inviare per il dominio dell’envelope, non necessariamente per quello del From.',
        'That the server was allowed to send for the envelope domain, not necessarily for the From domain.',
        'Corretto: senza allineamento con il dominio From, il «pass» non dice nulla sull’identità visibile.',
        'Correct: without alignment with the From domain, the “pass” says nothing about the visible identity.'
      ),
      o(
        'Che il dominio del mittente visibile è stato verificato e il messaggio proviene davvero da banca-clienti.example.',
        'That the visible sender’s domain was verified and the message really comes from banca-clienti.example.',
        'SPF controlla il dominio dell’envelope (mailer.news-sender.example), non l’indirizzo From che legge l’utente.',
        'SPF checks the envelope domain (mailer.news-sender.example), not the From address the user reads.'
      ),
      o(
        'Che il contenuto non è stato alterato durante il percorso e il messaggio è arrivato integro al destinatario.',
        'That the content was not altered in transit and the message reached the recipient intact.',
        'SPF non protegge il contenuto: l’integrità è compito di DKIM.',
        'SPF does not protect the content: integrity is DKIM’s job.'
      )
    ],
    answer: 0
  },
  {
    id: 'dkim-meaning',
    domain: 'authentication',
    guide: 'authentication',
    scenario: bi(
      'Il messaggio ha dkim=pass header.d=promo-sender.example, ma il From è assistenza@banca-clienti.example.',
      'The message has dkim=pass header.d=promo-sender.example, while the From is assistenza@banca-clienti.example.'
    ),
    question: bi('Cosa puoi concludere?', 'What can you conclude?'),
    options: [
      o(
        'Che la firma è valida e il messaggio non è stato modificato, quindi il contenuto si può considerare affidabile.',
        'That the signature is valid and the message was not modified, so the content can be considered reliable.',
        'Una firma valida non dice nulla sull’onestà del contenuto o sull’identità visibile.',
        'A valid signature says nothing about the honesty of the content or the visible identity.'
      ),
      o(
        'Che promo-sender.example ha firmato il messaggio; non che banca-clienti.example lo abbia inviato.',
        'That promo-sender.example signed the message; not that banca-clienti.example sent it.',
        'Corretto: la firma è valida per il dominio d=, che qui non coincide con il From.',
        'Correct: the signature is valid for the d= domain, which here does not match the From.'
      ),
      o(
        'Che la firma è sospetta perché il dominio firmatario e quello del From non coincidono, quindi è stata falsificata.',
        'That the signature is suspicious because the signing domain and the From domain differ, so it was forged.',
        'La firma può essere valida: è l’assenza di allineamento a rendere il «pass» poco informativo.',
        'The signature can be valid: it is the lack of alignment that makes the “pass” uninformative.'
      )
    ],
    answer: 1
  },
  {
    id: 'dmarc-alignment',
    domain: 'authentication',
    guide: 'authentication',
    scenario: bi(
      'spf=pass e dkim=pass, ma entrambi per domini diversi da quello del From; dmarc=fail.',
      'spf=pass and dkim=pass, both for domains different from the From domain; dmarc=fail.'
    ),
    question: bi('Perché DMARC fallisce?', 'Why does DMARC fail?'),
    options: [
      o(
        'Perché il ricevente non ha potuto completare i controlli SPF e DKIM prima di valutare la policy.',
        'Because the receiver could not complete the SPF and DKIM checks before evaluating the policy.',
        'Sono stati controllati e sono passati: il problema è altrove.',
        'They were checked and passed: the problem is elsewhere.'
      ),
      o(
        'Perché il dominio del From non pubblica un record DMARC e il ricevente applica quindi il valore predefinito.',
        'Because the From domain does not publish a DMARC record and the receiver applies the default value.',
        'Con un record mancante l’esito sarebbe «none», non un fallimento per allineamento.',
        'With a missing record the result would be “none”, not an alignment failure.'
      ),
      o(
        'Perché i due «pass» riguardano domini diversi da quello del From, quindi nessuno è allineato.',
        'Because the two “pass” results concern domains other than the From domain, so neither is aligned.',
        'Corretto: DMARC richiede che il dominio autenticato coincida con quello visibile.',
        'Correct: DMARC requires the authenticated domain to match the visible one.'
      )
    ],
    answer: 2
  },
  {
    id: 'forwarding',
    domain: 'authentication',
    guide: 'authentication',
    scenario: bi(
      'Un messaggio inoltrato da una mailing list mostra spf=fail, dkim=pass allineato e una catena ARC valida.',
      'A message forwarded by a mailing list shows spf=fail, aligned dkim=pass and a valid ARC chain.'
    ),
    question: bi('Come lo interpreti?', 'How do you read it?'),
    options: [
      o(
        'Probabile spoofing: il fallimento SPF indica che il server di invio non era autorizzato dal dominio.',
        'Likely spoofing: the SPF failure indicates the sending server was not authorized by the domain.',
        'L’inoltro cambia il server di invio e rompe SPF senza che ci sia un attacco.',
        'Forwarding changes the sending server and breaks SPF without any attack.'
      ),
      o(
        'Un fallimento SPF compatibile con l’inoltro; DKIM allineato e ARC pesano di più, ma non provano da soli la legittimità.',
        'An SPF failure compatible with forwarding; aligned DKIM and ARC weigh more, but do not prove legitimacy on their own.',
        'Corretto: si pesano le evidenze e si dichiara cosa resta da verificare.',
        'Correct: weigh the evidence and state what is left to verify.'
      ),
      o(
        'Risultati contraddittori: finché non si legge il testo del messaggio, l’autenticazione non permette alcuna lettura.',
        'Contradictory results: until the message text is read, authentication allows no reading at all.',
        'Le evidenze di autenticazione esistono e vanno pesate, non ignorate.',
        'The authentication evidence exists and must be weighed, not ignored.'
      )
    ],
    answer: 1
  },
  {
    id: 'received-order',
    domain: 'email-fundamentals',
    guide: 'headers',
    scenario: bi(
      'Il messaggio ha sei header Received. Il più basso dichiara di provenire da mail.banca-clienti.example.',
      'The message has six Received headers. The lowest one claims to come from mail.banca-clienti.example.'
    ),
    question: bi('Di quali Received puoi fidarti?', 'Which Received headers can you trust?'),
    options: [
      o(
        'Di quelli aggiunti dai tuoi server o dal tuo provider; gli altri sono dichiarazioni da verificare.',
        'Of those added by your own servers or provider; the others are claims to verify.',
        'Corretto: l’affidabilità dipende da chi ha aggiunto l’header.',
        'Correct: reliability depends on who added the header.'
      ),
      o(
        'Del più basso, perché registra il primo passaggio ed è quindi il più vicino al mittente reale.',
        'Of the lowest, because it records the first hop and is therefore closest to the real sender.',
        'È proprio il più facile da falsificare: il mittente può scriverlo prima di consegnare il messaggio.',
        'It is precisely the easiest to forge: the sender can write it before handing the message over.'
      ),
      o(
        'Di tutti, perché ogni server della catena aggiunge il proprio e la sequenza non può essere alterata.',
        'Of all of them, because every server in the chain adds its own and the sequence cannot be altered.',
        'Il mittente può inserire header falsi prima di consegnare il messaggio.',
        'The sender can insert fake headers before handing the message over.'
      )
    ],
    answer: 0
  },
  {
    id: 'no-signal',
    domain: 'forensics',
    guide: 'forensic-triage',
    scenario: bi(
      'L’analisi non trova segnali forti: autenticazione allineata, nessun link, nessun allegato.',
      'The analysis finds no strong signals: aligned authentication, no links, no attachments.'
    ),
    question: bi('Qual è la conclusione corretta?', 'What is the correct conclusion?'),
    options: [
      o(
        'Il messaggio risulta sicuro: autenticazione allineata e assenza di link e allegati coprono i vettori principali.',
        'The message is safe: aligned authentication and no links or attachments cover the main vectors.',
        '«Nessun segnale evidente» non è «sicuro»: una richiesta di pagamento ben scritta non lascia tracce tecniche.',
        '“No evident signal” is not “safe”: a well-written payment request leaves no technical trace.'
      ),
      o(
        'Il messaggio è sospetto proprio perché troppo pulito: un mittente legittimo lascerebbe qualche irregolarità.',
        'The message is suspicious precisely because it is too clean: a legitimate sender would leave some irregularity.',
        'Un messaggio pulito non è un indizio di colpa: sarebbe una conclusione non giustificata.',
        'A clean message is not a sign of guilt: that would be an unjustified conclusion.'
      ),
      o(
        'Nessun segnale nei dati analizzati; il contesto e la richiesta vanno comunque valutati.',
        'No signal in the analysed data; the context and the request must still be assessed.',
        'Corretto: l’assenza di segnali non sostituisce il giudizio sul contesto.',
        'Correct: absence of signals does not replace judgment on the context.'
      )
    ],
    answer: 2
  },
  {
    id: 'insufficient-data',
    domain: 'forensics',
    guide: 'forensic-triage',
    scenario: bi(
      'Ti incollano solo il corpo di un’email, senza header né sorgente.',
      'You are given only the body of an email, with no headers or source.'
    ),
    question: bi('Cosa puoi dire sull’autenticazione?', 'What can you say about authentication?'),
    options: [
      o(
        'Che probabilmente SPF, DKIM e DMARC sono falliti, dato che chi invia phishing di solito non li configura.',
        'That SPF, DKIM and DMARC probably failed, since whoever sends phishing usually does not configure them.',
        'Senza header non si sa nulla: dichiararli falliti sarebbe inventare un risultato.',
        'Without headers nothing is known: declaring them failed would invent a result.'
      ),
      o(
        'Dati insufficienti: servono gli header originali per valutare SPF, DKIM e DMARC.',
        'Insufficient data: the original headers are needed to assess SPF, DKIM and DMARC.',
        'Corretto: dichiarare i limiti è un esito valido e premiato.',
        'Correct: stating the limits is a valid and rewarded outcome.'
      ),
      o(
        'Che probabilmente sono passati, perché il testo è scritto bene e il messaggio è arrivato in casella.',
        'That they probably passed, because the text is well written and the message reached the inbox.',
        'Anche «passati» sarebbe inventato: arrivare in casella non dice nulla sugli esiti.',
        'Declaring them passed would be invented too: reaching the inbox says nothing about the results.'
      )
    ],
    answer: 1
  },
  {
    id: 'bec-payment',
    domain: 'bec',
    guide: 'payments',
    scenario: bi(
      'La direzione chiede per email, con urgenza e riservatezza, di cambiare l’IBAN di un fornitore. Nessun link, nessun allegato; l’autenticazione è allineata.',
      'Management asks by email, urgently and confidentially, to change a supplier’s IBAN. No links, no attachments; authentication is aligned.'
    ),
    question: bi('Cosa fai?', 'What do you do?'),
    options: [
      o(
        'Sospendo e verifico fuori banda, con un canale già noto, prima di cambiare l’IBAN.',
        'I pause and verify out of band, through an already known channel, before changing the IBAN.',
        'Corretto: la verifica fuori banda è il controllo proporzionato a una richiesta di pagamento.',
        'Correct: out-of-band verification is the proportionate control for a payment request.'
      ),
      o(
        'Procedo: l’autenticazione è allineata e non ci sono link né allegati, quindi i controlli tecnici sono a posto.',
        'I proceed: authentication is aligned and there are no links or attachments, so the technical checks are fine.',
        'Un account compromesso o un dominio simile può superare i controlli tecnici: la leva è il contesto.',
        'A compromised account or a look-alike domain can pass the technical checks: the lever is the context.'
      ),
      o(
        'Rispondo all’email chiedendo conferma della richiesta e attendo la risposta prima di cambiare l’IBAN.',
        'I reply to the email asking for confirmation of the request and wait for the answer before changing the IBAN.',
        'Se l’account è compromesso, la risposta arriva all’attaccante.',
        'If the account is compromised, the reply reaches the attacker.'
      )
    ],
    answer: 0
  },
  {
    id: 'punycode-link',
    domain: 'url',
    guide: 'links-and-spoofing',
    scenario: bi(
      'Un link mostra «banca-clienti.example» ma l’host reale è xn--bnca-clienti-cbb.example (bánca-clienti.example).',
      'A link shows “banca-clienti.example” but the real host is xn--bnca-clienti-cbb.example (bánca-clienti.example).'
    ),
    question: bi('Come procedi?', 'How do you proceed?'),
    options: [
      o(
        'Apro il link in una scheda privata per vedere dove porta, senza inserire nessun dato.',
        'I open the link in a private tab to see where it leads, without entering any data.',
        'Aprire un link sospetto espone comunque a rischi: in analisi si decodifica e si confronta senza visitarlo.',
        'Opening a suspicious link still exposes you to risk: in analysis you decode and compare without visiting.'
      ),
      o(
        'Lo considero identico: le due forme differiscono solo per un accento, che i browser normalizzano.',
        'I treat it as identical: the two forms differ only by an accent, which browsers normalize.',
        'Proprio l’aspetto quasi identico è lo scopo di un dominio omografico: sono domini diversi.',
        'Looking almost identical is exactly the purpose of a homograph domain: they are different domains.'
      ),
      o(
        'Decodifico il Punycode e confronto l’host reale con quello mostrato, senza aprire il link.',
        'I decode the Punycode and compare the real host with the displayed one, without opening the link.',
        'Corretto: la differenza tra host mostrato e reale è un segnale, da valutare con il contesto.',
        'Correct: the difference between displayed and real host is a signal, to weigh with the context.'
      )
    ],
    answer: 2
  },
  {
    id: 'display-name',
    domain: 'phishing',
    guide: 'social-engineering',
    scenario: bi(
      'Il nome visualizzato è «Supporto IT» ma l’indirizzo è supporto.it@altro-dominio.example, un dominio che non conosci.',
      'The displayed name is “IT Support” but the address is supporto.it@altro-dominio.example, a domain you do not know.'
    ),
    question: bi('Quanto ti fidi del nome visualizzato?', 'How much do you trust the displayed name?'),
    options: [
      o(
        'Abbastanza: corrisponde a un reparto reale e il client di posta non lo mostrerebbe se fosse falso.',
        'Fairly: it matches a real department and the mail client would not show it if it were fake.',
        'Il nome visualizzato lo sceglie il mittente: il client mostra ciò che l’header dichiara.',
        'The sender chooses the displayed name: the client shows what the header declares.'
      ),
      o(
        'Non è un’identità verificata: contano l’indirizzo reale, il contesto e la richiesta.',
        'It is not a verified identity: the real address, the context and the request matter.',
        'Corretto: si verifica l’indirizzo reale e la richiesta, non l’etichetta.',
        'Correct: verify the real address and the request, not the label.'
      ),
      o(
        'Dipende dal contenuto: se non ci sono link né richieste di dati, il nome si può considerare attendibile.',
        'It depends on the content: if there are no links or requests for data, the name can be considered reliable.',
        'L’assenza di link non verifica l’identità del mittente.',
        'The absence of links does not verify the sender’s identity.'
      )
    ],
    answer: 1
  },
  {
    id: 'qr-code',
    domain: 'phishing',
    guide: 'qr-codes-and-quishing',
    scenario: bi(
      'Un’email chiede di inquadrare un codice QR con il telefono personale per «riattivare l’account».',
      'An email asks you to scan a QR code with your personal phone to “reactivate the account”.'
    ),
    question: bi('Qual è la risposta proporzionata?', 'What is the proportionate response?'),
    options: [
      o(
        'Non inquadro; segnalo tramite il canale previsto e valuto la destinazione solo in un ambiente controllato.',
        'I do not scan it; I report it through the designated channel and assess the destination only in a controlled environment.',
        'Corretto: si segnala e si valuta la destinazione senza visitarla.',
        'Correct: report it and assess the destination without visiting it.'
      ),
      o(
        'Inquadro con cautela e controllo l’indirizzo mostrato dal telefono prima di inserire qualsiasi dato.',
        'I scan it carefully and check the address shown by the phone before entering any data.',
        'Il QR sposta l’azione su un dispositivo personale meno protetto, e la pagina può già raccogliere dati o impronte.',
        'The QR moves the action to a less protected personal device, and the page may already collect data or fingerprints.'
      ),
      o(
        'Elimino l’email e non faccio altro: così il rischio per me è azzerato e il problema è chiuso.',
        'I delete the email and do nothing else: that removes the risk for me and closes the matter.',
        'Eliminare non permette di avvisare gli altri destinatari né di migliorare i controlli.',
        'Deleting does not let you warn other recipients or improve the controls.'
      )
    ],
    answer: 0
  },
  {
    id: 'bec-reply-to',
    domain: 'bec',
    guide: 'payments',
    scenario: bi(
      'Una fattura arriva da amministrazione@supplier.example, ma l’indirizzo di risposta è ufficio@billing-desk.example e chiede di pagare su un nuovo conto entro oggi.',
      'An invoice arrives from amministrazione@supplier.example, but the reply address is ufficio@billing-desk.example and it asks to pay a new account by today.'
    ),
    question: bi('Quale segnale ti dice di fermarti?', 'Which signal tells you to stop?'),
    options: [
      o(
        'Il fatto che arrivi una fattura non attesa, perché le fatture sono il formato preferito dalle frodi.',
        'The fact that an unexpected invoice arrives, because invoices are the format fraud prefers.',
        'Le fatture sono messaggi ordinari: il segnale sta nel dominio di risposta e nella richiesta, non nel tipo di documento.',
        'Invoices are ordinary messages: the signal is in the reply domain and the request, not in the document type.'
      ),
      o(
        'Nessuno in particolare: il mittente visibile è quello atteso e la scadenza è normale per un pagamento.',
        'None in particular: the visible sender is the expected one and the deadline is normal for a payment.',
        'Il mittente visibile è solo una parte dell’identità: l’indirizzo di risposta decide dove va la conversazione.',
        'The visible sender is only part of the identity: the reply address decides where the conversation goes.'
      ),
      o(
        'La risposta va a un dominio diverso dal mittente, insieme a un cambio di conto con scadenza ravvicinata.',
        'The reply goes to a different domain than the sender, together with an account change and a tight deadline.',
        'Corretto: premere Rispondi invierebbe la conferma a un terzo. Il segnale non dimostra la frode, ma impone una verifica fuori banda.',
        'Correct: pressing Reply would send the confirmation to a third party. The signal does not prove fraud, but it requires out-of-band verification.'
      )
    ],
    answer: 2
  },
  {
    id: 'bec-no-signals',
    domain: 'bec',
    guide: 'payments',
    scenario: bi(
      'Un fornitore noto scrive dal solito indirizzo che il conto di accredito cambia dal prossimo trimestre. L’analisi non mostra segnali sull’identità né linguaggio urgente.',
      'A known supplier writes from the usual address that the payment account changes next quarter. The analysis shows no identity signals and no urgent language.'
    ),
    question: bi('Come interpreti l’assenza di segnali?', 'How do you read the absence of signals?'),
    options: [
      o(
        'Non prova nulla sulla richiesta: la confermo con un canale già noto e con una seconda approvazione.',
        'It proves nothing about the request: I confirm it through an already-known channel and a second approval.',
        'Corretto: il rischio sta nella variazione delle coordinate, che si controlla con la procedura, non con il testo del messaggio.',
        'Correct: the risk is in the change of bank details, which is controlled by procedure, not by the message text.'
      ),
      o(
        'È un indizio favorevole: un truffatore userebbe urgenza e pressione, quindi aggiorno l’anagrafica.',
        'It is a favorable sign: a fraudster would use urgency and pressure, so I update the vendor record.',
        'Una casella legittima compromessa darebbe lo stesso quadro: nessun segnale non equivale a sicurezza.',
        'A compromised legitimate mailbox would give the same picture: no signals is not the same as safe.'
      ),
      o(
        'Rispondo al messaggio chiedendo una conferma scritta e aggiorno l’anagrafica quando arriva.',
        'I reply to the message asking for written confirmation and update the vendor record when it arrives.',
        'Se la casella è compromessa, la conferma arriva dall’attaccante: serve un canale indipendente.',
        'If the mailbox is compromised, the confirmation comes from the attacker: an independent channel is needed.'
      )
    ],
    answer: 0
  },
  {
    id: 'dmarc-enforcement',
    domain: 'threat-intel',
    guide: 'infrastructure-and-detection',
    scenario: bi(
      'Il dominio corp.example pubblica DMARC con p=none e un indirizzo rua per i report aggregati. I report mostrano un servizio di fatturazione legittimo che invia per conto del dominio ma non è ancora allineato.',
      'The domain corp.example publishes DMARC with p=none and a rua address for aggregate reports. The reports show a legitimate billing service that sends on behalf of the domain but is not yet aligned.'
    ),
    question: bi(
      'Qual è il passo corretto prima di portare la policy a p=reject?',
      'What is the correct step before moving the policy to p=reject?'
    ),
    options: [
      o(
        'Passare subito a p=reject: i report dimostrano che il dominio è abusato e va protetto senza attendere.',
        'Switch to p=reject immediately: the reports prove the domain is being abused and must be protected without waiting.',
        'I report rua mostrano la distribuzione dei mittenti, non un abuso: forzare reject ora scarterebbe le email legittime non ancora allineate.',
        'The rua reports show the distribution of senders, not abuse: forcing reject now would drop the legitimate, not-yet-aligned mail.'
      ),
      o(
        'Inventariare i mittenti dai report, allinearli con SPF/DKIM e passare prima a quarantine, poi a reject.',
        'Inventory the senders from the reports, align them with SPF/DKIM, and move first to quarantine, then to reject.',
        'Corretto: la migrazione p=none → quarantine → reject usa l’inventario dei report rua per non bloccare i servizi legittimi.',
        'Correct: the p=none → quarantine → reject migration uses the rua inventory so legitimate services are not blocked.'
      ),
      o(
        'Pubblicare BIMI con il logo del marchio: i riceventi smetteranno di consegnare i messaggi con spoofing.',
        'Publish BIMI with the brand logo: receivers will stop delivering messages that spoof the domain.',
        'BIMI mostra un logo solo quando DMARC è già in enforcement: non è un controllo di autenticazione e non sostituisce la migrazione.',
        'BIMI shows a logo only once DMARC is already enforced: it is not an authentication control and does not replace the migration.'
      )
    ],
    answer: 1
  },
  {
    id: 'mta-sts-scope',
    domain: 'threat-intel',
    guide: 'infrastructure-and-detection',
    scenario: bi(
      'Un responsabile chiede se pubblicare MTA-STS e TLS-RPT per corp.example fermi il phishing che imita il marchio da domini simili.',
      'A manager asks whether publishing MTA-STS and TLS-RPT for corp.example will stop phishing that imitates the brand from lookalike domains.'
    ),
    question: bi('Cosa coprono davvero MTA-STS e TLS-RPT?', 'What do MTA-STS and TLS-RPT actually cover?'),
    options: [
      o(
        'Bloccano le email provenienti da domini che somigliano a corp.example, perché i riceventi li confrontano con il record pubblicato.',
        'They block mail coming from domains that resemble corp.example, because receivers compare them with the published record.',
        'MTA-STS riguarda la cifratura del trasporto verso il proprio dominio, non la somiglianza dei domini mittenti.',
        'MTA-STS concerns transport encryption toward one’s own domain, not the resemblance of sending domains.'
      ),
      o(
        'Autenticano l’indirizzo From visibile all’utente, completando in questo modo ciò che SPF e DKIM non coprono.',
        'They authenticate the From address the user sees, thereby completing what SPF and DKIM do not cover.',
        'L’allineamento del From è compito di DMARC con SPF/DKIM: MTA-STS e TLS-RPT operano sul livello di trasporto.',
        'From alignment is the job of DMARC with SPF/DKIM: MTA-STS and TLS-RPT operate at the transport layer.'
      ),
      o(
        'Impongono un trasporto SMTP cifrato e autenticato verso il dominio e ne riportano i guasti; i domini simili restano fuori.',
        'They enforce authenticated, encrypted SMTP transport to the domain and report its failures; lookalike domains stay out of scope.',
        'Corretto: proteggono il transito verso corp.example, ma il phishing da un dominio sosia non attraversa quel canale.',
        'Correct: they protect transit to corp.example, but phishing from a lookalike domain does not travel through that channel.'
      )
    ],
    answer: 2
  },
  {
    id: 'soc-correlation',
    domain: 'threat-intel',
    guide: 'infrastructure-and-detection',
    scenario: bi(
      'Una regola SOC segnala ogni email che contiene la parola «fattura». Genera molti falsi positivi su messaggi legittimi del reparto acquisti.',
      'A SOC rule flags every email containing the word “invoice”. It produces many false positives on legitimate messages from the purchasing team.'
    ),
    question: bi('Come rendi la regola più utile?', 'How do you make the rule more useful?'),
    options: [
      o(
        'Correlo più segnali (fallimento DMARC, dominio di risposta diverso, mittente nuovo) e misuro i falsi positivi su un campione etichettato.',
        'I correlate several signals (DMARC failure, different reply domain, new sender) and measure false positives on a labeled sample.',
        'Corretto: una regola multi-segnale colpisce la combinazione che caratterizza l’abuso, e la misura sul campione ne tiene sotto controllo il rumore.',
        'Correct: a multi-signal rule targets the combination that characterizes abuse, and measuring it on the sample keeps its noise in check.'
      ),
      o(
        'Estendo la regola con altre parole tipiche delle frodi (pagamento, urgente, IBAN) per catturare più casi sospetti.',
        'I extend the rule with other words typical of fraud (payment, urgent, IBAN) to catch more suspicious cases.',
        'Più parole chiave singole aumentano i falsi positivi: il testo da solo non distingue il legittimo dall’abuso.',
        'More single keywords increase false positives: text alone does not separate the legitimate from the abusive.'
      ),
      o(
        'La disattivo e mi affido ai controlli sul mittente: i falsi positivi mostrano che questa detection non serve.',
        'I disable it and rely on sender checks: the false positives show that this detection is not useful.',
        'Il rumore indica una regola da affinare, non l’inutilità della detection: si corregge con la correlazione e la misura.',
        'Noise indicates a rule to refine, not that detection is useless: it is fixed with correlation and measurement.'
      )
    ],
    answer: 0
  },
  {
    id: 'legit-delivery',
    domain: 'messaging',
    guide: 'delivery-bank-and-authority-messages',
    scenario: bi(
      'Hai ordinato un pacco ieri. Arriva un SMS da «CorriereDemo» con un codice di tracciamento identico a quello nell’email di conferma del negozio e un link a corrieredemo.example. Non chiede pagamenti né dati.',
      'You ordered a parcel yesterday. An SMS arrives from “CourierDemo” with a tracking code identical to the one in the shop’s confirmation email and a link to corrieredemo.example. It asks for no payment and no data.'
    ),
    question: bi('Come ti comporti?', 'How do you behave?'),
    options: [
      o(
        'Lo segnalo come smishing ed elimino l’SMS: ogni messaggio con un link da un corriere va trattato come una truffa.',
        'I report it as smishing and delete the SMS: every courier message with a link must be treated as a scam.',
        'Così si perde un avviso probabilmente reale: sospettare di tutto è una strategia costosa quanto fidarsi di tutto, e abitua a ignorare le segnalazioni.',
        'That discards a probably real notice: suspecting everything is as costly as trusting everything, and teaches people to ignore reports.'
      ),
      o(
        'Controllo la spedizione dall’app del corriere o dall’area ordini del negozio, senza dipendere dal link dell’SMS.',
        'I check the shipment from the courier’s app or the shop’s order area, without depending on the SMS link.',
        'Corretto: il messaggio è plausibile e coerente con un ordine reale, ma non è dimostrato. Il percorso che conosci già dà la stessa informazione senza rischio.',
        'Correct: the message is plausible and consistent with a real order, but not proven. The path you already know gives the same information at no risk.'
      ),
      o(
        'Apro il link: il codice coincide con quello dell’email, quindi il messaggio è autentico e posso fidarmi della pagina.',
        'I open the link: the code matches the email, so the message is authentic and I can trust the page.',
        'Un codice corretto non prova l’autenticità: il numero può essere stato visto in un’altra fuga di dati o dedotto, e il link resta da verificare.',
        'A correct code does not prove authenticity: the number may have leaked elsewhere or been guessed, and the link is still unverified.'
      )
    ],
    answer: 1
  },
  {
    id: 'legit-it-notice',
    domain: 'phishing',
    guide: 'incident-reporting',
    scenario: bi(
      'Da it@corp.example, con autenticazione allineata, arriva un avviso: «Domani la politica delle password cambia. Accedi come sempre alla intranet dal tuo segnalibro per aggiornarla». Nessun link, nessun allegato; lo stesso annuncio è già sulla intranet.',
      'From it@corp.example, with aligned authentication, a notice arrives: “Tomorrow the password policy changes. Sign in to the intranet from your bookmark as usual to update it.” No links, no attachments; the same announcement is already on the intranet.'
    ),
    question: bi('Qual è la risposta proporzionata?', 'What is the proportionate response?'),
    options: [
      o(
        'Segnalo il messaggio al SOC: qualunque comunicazione sulle password è un tentativo di phishing finché non è dimostrato il contrario.',
        'I report the message to the SOC: any communication about passwords is a phishing attempt until proven otherwise.',
        'L’avviso è confermato da un canale indipendente (la intranet) e non chiede nulla di rischioso: segnalare tutto sovraccarica il SOC e riduce l’attenzione sui casi reali.',
        'The notice is confirmed by an independent channel (the intranet) and asks nothing risky: reporting everything overloads the SOC and reduces attention to real cases.'
      ),
      o(
        'Rispondo all’email per chiedere al reparto IT se l’aggiornamento è obbligatorio e attendo la loro risposta prima di muovermi.',
        'I reply to the email to ask IT whether the update is mandatory and wait for their answer before acting.',
        'La verifica c’è già, e proprio da un canale indipendente: rispondere allo stesso messaggio non aggiunge garanzie e rallenta un’azione che non richiede dati.',
        'The check already exists, and from an independent channel: replying to the same message adds no assurance and delays an action that needs no data.'
      ),
      o(
        'Aggiorno la password dalla intranet aperta dal segnalibro: l’email avvisa, la fonte che conta è la intranet.',
        'I update the password from the intranet opened via my bookmark: the email warns, the source that counts is the intranet.',
        'Corretto: la comunicazione è coerente con un canale indipendente e non chiede dati. L’azione avviene sul percorso che già conosci, non su ciò che il messaggio contiene.',
        'Correct: the communication is consistent with an independent channel and asks for no data. The action happens on the path you already know, not on what the message contains.'
      )
    ],
    answer: 2
  },
  {
    id: 'ambiguous-newsletter',
    domain: 'email-fundamentals',
    guide: 'links-and-spoofing',
    scenario: bi(
      'Ricevi la prima email di «NegozioDemo» (negoziodemo.example) da offerte@mail.promo-invii.example, con spf, dkim e dmarc allineati con promo-invii.example. I link puntano a click.promo-invii.example. Ti eri iscritto alla newsletter la settimana scorsa.',
      'You receive the first email from “ShopDemo” (negoziodemo.example) from offerte@mail.promo-invii.example, with spf, dkim and dmarc aligned with promo-invii.example. The links point to click.promo-invii.example. You subscribed to the newsletter last week.'
    ),
    question: bi('Cosa puoi concludere?', 'What can you conclude?'),
    options: [
      o(
        'Che i dati tecnici non bastano: confronto con la conferma di iscrizione e raggiungo il negozio dal sito noto.',
        'That the technical data is not enough: I compare it with the subscription confirmation and reach the shop from the known site.',
        'Corretto: è compatibile con un fornitore di invio legittimo, ma il legame con il negozio si conferma con una fonte indipendente, come la conferma di iscrizione.',
        'Correct: it is compatible with a legitimate sending provider, but the link to the shop is confirmed by an independent source, such as the subscription confirmation.'
      ),
      o(
        'Che è autentica: spf, dkim e dmarc passano, quindi il messaggio è sicuro e posso cliccare i link.',
        'That it is authentic: spf, dkim and dmarc pass, so the message is safe and I can click the links.',
        'L’allineamento è con promo-invii.example, non con il negozio: autentica il fornitore, non il rapporto con NegozioDemo né la sicurezza dei link.',
        'Alignment is with promo-invii.example, not with the shop: it authenticates the provider, not the relation with ShopDemo nor the safety of the links.'
      ),
      o(
        'Che è una frode: il dominio mittente non è negoziodemo.example, e un’azienda legittima scriverebbe dal proprio dominio.',
        'That it is fraud: the sender domain is not negoziodemo.example, and a legitimate company would write from its own domain.',
        'Molte aziende usano fornitori di invio con domini propri: la differenza è un indizio da verificare, non una prova.',
        'Many companies use sending providers with their own domains: the difference is a lead to verify, not proof.'
      )
    ],
    answer: 0
  },
  {
    id: 'ambiguous-new-number',
    domain: 'messaging',
    guide: 'whatsapp-and-messaging-app-scams',
    scenario: bi(
      'Su WhatsApp, da un numero che non hai in rubrica, arriva: «Ciao, sono Marco, ho cambiato telefono. Mi mandi l’ordine del giorno della riunione di domani?». La foto profilo è quella di Marco, il tuo collega.',
      'On WhatsApp, from a number not in your contacts, you get: “Hi, it’s Marco, I changed phones. Can you send me tomorrow’s meeting agenda?” The profile picture is your colleague Marco’s.'
    ),
    question: bi('Come procedi?', 'How do you proceed?'),
    options: [
      o(
        'Non rispondo sul nuovo numero: chiamo Marco sul numero che conosco o gli scrivo sul canale aziendale.',
        'I do not reply on the new number: I call Marco on the number I know or message him on the company channel.',
        'Corretto: è un caso ambiguo che si risolve con una verifica fuori banda, prima di rispondere. Se è lui, costa un minuto; se non lo è, ha fermato la frode.',
        'Correct: it is an ambiguous case solved by out-of-band verification before replying. If it is him, it costs a minute; if not, it stopped the fraud.'
      ),
      o(
        'Blocco e segnalo il numero come truffa: un contatto non salvato che chiede qualcosa è sempre un tentativo di frode.',
        'I block and report the number as a scam: an unsaved contact asking for something is always a fraud attempt.',
        'Potrebbe essere davvero Marco: bloccare subito, senza controllare, può far perdere un contatto legittimo. Il comportamento giusto è verificare.',
        'It might really be Marco: blocking at once without checking can lose a legitimate contact. The right behaviour is to verify.'
      ),
      o(
        'Lo invio: l’ordine del giorno non è riservato e la foto è quella di Marco, quindi il rischio è trascurabile.',
        'I send it: the agenda is not confidential and the picture is Marco’s, so the risk is negligible.',
        'La foto si copia in pochi secondi e la richiesta è fatta per essere innocua: una prima risposta conferma che il numero è attivo e apre la strada a richieste successive.',
        'The picture is copied in seconds and the request is designed to look harmless: a first reply confirms the number is active and opens the way to later requests.'
      )
    ],
    answer: 0
  },
  {
    id: 'unrequested-otp',
    domain: 'phishing',
    guide: 'passwords-and-mfa',
    scenario: bi(
      'Ricevi un SMS dal tuo servizio di posta: «Codice di verifica: 482915. Non condividerlo». Non hai tentato alcun accesso. Dopo pochi minuti un numero sconosciuto ti chiama e dice di essere «l’assistenza».',
      'You receive an SMS from your mail service: “Verification code: 482915. Do not share it.” You attempted no sign-in. A few minutes later an unknown number calls and says it is “support”.'
    ),
    question: bi('Cosa fai?', 'What do you do?'),
    options: [
      o(
        'Ignoro l’SMS e il codice: sarà stato un errore del servizio, e senza clic non può succedere nulla di male.',
        'I ignore the SMS and the code: it must have been a service error, and without a click nothing bad can happen.',
        'Un codice non richiesto indica che qualcuno sta provando ad accedere al tuo account, forse con la tua password: lasciarlo correre toglie l’occasione di reagire.',
        'An unrequested code suggests someone is trying to sign in to your account, possibly with your password: letting it pass removes the chance to react.'
      ),
      o(
        'Non comunico il codice, chiudo la chiamata e cambio la password dal sito ufficiale, controllando gli accessi attivi.',
        'I do not share the code, hang up and change the password from the official site, checking active sessions.',
        'Corretto: non è provato che l’account sia compromesso, ma il quadro è coerente con un tentativo in corso. Si agisce sul canale ufficiale, senza fornire il codice.',
        'Correct: it is not proven the account is compromised, but the picture is consistent with an attempt in progress. Act on the official channel without giving the code.'
      ),
      o(
        'Rispondo alla chiamata e comunico il codice per confermare l’identità: il chiamante sa già che l’SMS è appena arrivato.',
        'I answer the call and give the code to confirm my identity: the caller already knows the SMS just arrived.',
        'Che il chiamante sappia dell’SMS è proprio il motivo per sospettare: sta tentando l’accesso in quel momento e ha bisogno del codice. Il codice non si comunica a nessuno.',
        'The caller knowing about the SMS is exactly why to be suspicious: they are signing in right now and need the code. The code is never given to anyone.'
      )
    ],
    answer: 1
  },
  {
    id: 'expected-macro-invoice',
    domain: 'attachments',
    guide: 'attachment-and-container-analysis',
    scenario: bi(
      'Un fornitore che conosci ti manda dalla sua solita casella la fattura attesa questa settimana, come fattura.xlsm. Aprendola compare «Abilita contenuto per visualizzare i dati». Il corpo del messaggio è breve e coerente con le vostre email precedenti.',
      'A supplier you know sends from their usual mailbox the invoice you expected this week, as invoice.xlsm. Opening it shows “Enable content to view the data”. The message body is short and consistent with your earlier emails.'
    ),
    question: bi('Come procedi?', 'How do you proceed?'),
    options: [
      o(
        'Abilito il contenuto: il fornitore è noto, la fattura è attesa e il messaggio è coerente, quindi il file è affidabile.',
        'I enable the content: the supplier is known, the invoice is expected and the message is consistent, so the file is reliable.',
        'Il contesto attendibile non dimostra che il file sia innocuo: una casella compromessa spedisce allegati credibili. La richiesta di abilitare le macro è il vero segnale.',
        'A trustworthy context does not prove the file is harmless: a compromised mailbox sends credible attachments. The request to enable macros is the real signal.'
      ),
      o(
        'Elimino il file e blocco il mittente: un allegato con macro è sempre malevolo e il fornitore va considerato compromesso.',
        'I delete the file and block the sender: an attachment with macros is always malicious and the supplier must be considered compromised.',
        'Le macro hanno usi legittimi e la compromissione non è provata: bloccare un fornitore reale danneggia il rapporto e non risolve la domanda sulla fattura.',
        'Macros have legitimate uses and compromise is not proven: blocking a real supplier damages the relationship and does not answer the question about the invoice.'
      ),
      o(
        'Non abilito il contenuto: chiedo al fornitore, su un canale noto, se ha inviato un file con macro e chiedo il PDF.',
        'I do not enable the content: I ask the supplier, on a known channel, whether they sent a file with macros and request a PDF.',
        'Corretto: non è dimostrato che il file sia malevolo, ma abilitare le macro è un’azione difficile da annullare. La verifica fuori banda costa poco e propone un formato più sicuro.',
        'Correct: it is not proven the file is malicious, but enabling macros is hard to undo. Out-of-band verification costs little and proposes a safer format.'
      )
    ],
    answer: 2
  }
];

import { bi, type Localized } from '../types';
import type { ExerciseId } from './ids';

/**
 * Scenario-based assessment ("Verifica"). Each exercise belongs to one of the eleven domains,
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
      'Il filtro di sicurezza della posta di un’azienda ha una regola che segnala ogni email con la parola «fattura». Genera molti falsi positivi su messaggi legittimi del reparto acquisti.',
      'A company’s mail security filter has a rule that flags every email containing the word “invoice”. It produces many false positives on legitimate messages from the purchasing team.'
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
  },
  {
    id: 'urgent-bank-call',
    domain: 'phishing',
    guide: 'sms-voice-and-messaging-scams',
    scenario: bi(
      'Ti chiama un numero che sul display mostra il nome della tua banca: «Sono dell’antifrode, c’è un bonifico sospetto di 1.900 euro a suo nome. Per annullarlo deve leggermi il codice che sta per ricevere, subito, o i soldi partono».',
      'A call comes in with your bank’s name on the display: “I am from anti-fraud, there is a suspicious 1,900-euro transfer in your name. To cancel it you must read me the code you are about to receive, right now, or the money goes out.”'
    ),
    question: bi('Cosa fai?', 'What do you do?'),
    options: [
      o(
        'Leggo il codice: la persona conosce già l’importo, quindi è davvero della banca e c’è poco tempo.',
        'I read the code: the person already knows the amount, so they are really from the bank and time is short.',
        'Conoscere un importo non prova nulla: i dati si ottengono con una violazione o con le prime mosse della truffa. Il codice non si legge mai al telefono: sta autorizzando qualcosa.',
        'Knowing an amount proves nothing: data comes from a breach or from the first moves of the scam. A code is never read over the phone: it is authorising something.'
      ),
      o(
        'Chiedo di richiamare io e intanto controllo l’app: se non vedo nulla di strano, aspetto il loro nuovo contatto.',
        'I ask to call back myself and meanwhile check the app: if I see nothing odd, I wait for their next contact.',
        'Controllare l’app è utile, ma aspettare un nuovo contatto lascia a loro l’iniziativa. Il richiamo va fatto da te, al numero ufficiale.',
        'Checking the app is useful, but waiting for their next contact leaves the initiative with them. The callback must come from you, on the official number.'
      ),
      o(
        'Riaggancio e chiamo io la banca dal numero stampato sulla carta, senza dare codici a nessuno.',
        'I hang up and call the bank myself on the number printed on my card, giving codes to no one.',
        'Corretto: il nome sul display si falsifica e la fretta è parte dell’inganno. Un canale tuo permette di sapere se esiste davvero un bonifico, senza cedere codici.',
        'Correct: the name on the display can be faked and the rush is part of the deception. A channel of your own tells you whether a transfer really exists, without giving up codes.'
      )
    ],
    answer: 2
  },
  {
    id: 'cloned-voice',
    domain: 'messaging',
    guide: 'ai-generated-phishing-and-deepfakes',
    scenario: bi(
      'Ricevi una nota vocale di tua figlia: «Mamma, ho avuto un incidente, ho perso il telefono, mi servono subito 800 euro su questo IBAN, ti spiego dopo». La voce è la sua, anche l’intercalare. Il numero non è in rubrica.',
      'You receive a voice note from your daughter: “Mum, I had an accident, I lost my phone, I need 800 euros right now to this IBAN, I will explain later.” The voice is hers, even her way of speaking. The number is not in your contacts.'
    ),
    question: bi('Come procedi?', 'How do you proceed?'),
    options: [
      o(
        'Pago subito: la voce è inconfondibile, è lei, e se aspetto potrebbe restare senza aiuto.',
        'I pay right away: the voice is unmistakable, it is her, and if I wait she might be left without help.',
        'Una voce si può clonare con pochi secondi di audio. Riconoscerla non è una verifica: serve un canale che chi scrive non controlla.',
        'A voice can be cloned from a few seconds of audio. Recognising it is not a verification: you need a channel the writer does not control.'
      ),
      o(
        'La chiamo sul suo numero di sempre e non pago finché non ho parlato direttamente con lei.',
        'I call her on her usual number and do not pay until I have spoken to her directly.',
        'Corretto: richiamare il numero che conosci è la verifica che l’impostore non può intercettare. Se è davvero lei, costa un minuto.',
        'Correct: calling the number you know is the check the impostor cannot intercept. If it really is her, it costs a minute.'
      ),
      o(
        'Rispondo sul nuovo numero con una domanda che solo lei sa e pago se risponde bene.',
        'I reply on the new number with a question only she knows and pay if she answers well.',
        'Chi prepara la truffa ha spesso informazioni dai profili social o da altri furti: la domanda resta sul canale dell’impostore e non è una verifica indipendente.',
        'Whoever prepares the scam often has information from social profiles or other thefts: the question stays on the impostor’s channel and is not an independent check.'
      )
    ],
    answer: 1
  },
  {
    id: 'romance-money',
    domain: 'messaging',
    guide: 'job-investment-and-romance-scams',
    scenario: bi(
      'Da tre mesi chatti ogni giorno con una persona conosciuta online, che non hai mai visto in videochiamata perché «la connessione è debole». Oggi ti scrive: bloccata in un Paese lontano senza il portafoglio, ti chiede 600 euro e giura di restituirli. Ti ripete di non parlarne con nessuno.',
      'For three months you have chatted every day with someone you met online and never seen on a video call because “the connection is weak”. Today they write: stuck in a faraway country without a wallet, they ask for 600 euros and swear to pay them back. They keep telling you not to tell anyone.'
    ),
    question: bi('Cosa fai?', 'What do you do?'),
    options: [
      o(
        'Invio la somma: tre mesi di conversazioni mostrano che la persona è sincera e 600 euro sono pochi.',
        'I send the sum: three months of conversations show the person is sincere and 600 euros is little.',
        'Il tempo investito è proprio ciò su cui contano queste truffe, e dopo la prima richiesta ne arrivano altre. La durata non è una prova di identità.',
        'The time invested is exactly what these scams count on, and after the first request more arrive. Duration is not proof of identity.'
      ),
      o(
        'Non invio nulla e chiudo la chat: chi chiede denaro online è sempre un truffatore.',
        'I send nothing and close the chat: anyone who asks for money online is always a scammer.',
        'Chiudere è prudente, ma la certezza assoluta non c’è e senza parlarne con qualcuno resti solo. L’azione utile è un confronto con una persona di fiducia.',
        'Closing is prudent, but there is no absolute certainty and without talking to someone you stay alone. The useful step is checking with someone you trust.'
      ),
      o(
        'Sospendo ogni invio, chiedo una videochiamata e ne parlo con una persona di fiducia prima di rispondere ancora.',
        'I stop any sending, ask for a video call and talk to someone I trust before replying again.',
        'Corretto: segreto, fretta e rifiuto della videochiamata sono segnali tipici. Una verifica concreta e un confronto con altri tolgono l’isolamento su cui il raggiro si regge.',
        'Correct: secrecy, rush and refusal of a video call are typical signals. A concrete check and talking to others removes the isolation the scam relies on.'
      )
    ],
    answer: 2
  },
  {
    id: 'marketplace-deposit',
    domain: 'messaging',
    guide: 'social-media-and-marketplace-scams',
    scenario: bi(
      'Su un sito di annunci trovi una bicicletta a 350 euro invece di 900. La venditrice dice di avere altri acquirenti: «Per tenerla ti basta una caparra di 100 euro su una ricarica prepagata, poi ci vediamo». Non vuole usare i pagamenti protetti del sito.',
      'On a classifieds site you find a bike for 350 euros instead of 900. The seller says she has other buyers: “To keep it for you a 100-euro deposit on a prepaid top-up is enough, then we meet.” She does not want to use the site’s protected payments.'
    ),
    question: bi('Come ti comporti?', 'How do you behave?'),
    options: [
      o(
        'Verso la caparra: sono solo 100 euro e l’annuncio ha foto curate e una descrizione molto dettagliata.',
        'I pay the deposit: it is only 100 euros and the ad has neat photos and a very detailed description.',
        'Foto e descrizioni si copiano da altri annunci. Una caparra con un mezzo non tracciabile e senza tutele è proprio il segnale da cui guardarsi.',
        'Photos and descriptions are copied from other ads. A deposit through an untraceable means with no protections is exactly the signal to watch.'
      ),
      o(
        'Propongo di pagare solo di persona alla consegna, dopo aver visto la bici, o con i pagamenti protetti.',
        'I propose paying only in person on handover, after seeing the bike, or with the protected payments.',
        'Corretto: il prezzo troppo basso e la fretta non provano la frode, ma il modo di pagare decide se puoi perdere denaro. Se rifiuta ogni opzione tracciabile, hai la risposta.',
        'Correct: a too-low price and rush do not prove fraud, but how you pay decides whether you can lose money. If she refuses every traceable option, you have your answer.'
      ),
      o(
        'Le chiedo un documento d’identità e, se me lo manda, verso la caparra richiesta.',
        'I ask her for an ID document and, if she sends it, I pay the requested deposit.',
        'Un documento si può rubare o falsificare e non ti protegge dal pagamento non tracciabile. Il rischio sta nel metodo di pagamento, non nel nome.',
        'An ID can be stolen or forged and does not protect you from an untraceable payment. The risk is in the payment method, not in the name.'
      )
    ],
    answer: 1
  },
  {
    id: 'fake-support-social',
    domain: 'messaging',
    guide: 'social-media-and-marketplace-scams',
    scenario: bi(
      'Scrivi un reclamo pubblico a una banca su un social. Dopo pochi minuti ti risponde in privato un profilo con il logo della banca e il nome «Assistenza Clienti»: «Ci dispiace, per risolvere confermi qui i tuoi dati e il codice che le arriva per SMS». Il profilo è stato creato il mese scorso.',
      'You post a public complaint to a bank on a social network. A few minutes later a profile with the bank’s logo and the name “Customer Support” replies privately: “We are sorry, to fix it please confirm your details and the code you get by SMS here.” The profile was created last month.'
    ),
    question: bi('Cosa fai?', 'What do you do?'),
    options: [
      o(
        'Non invio nulla e cerco l’assistenza dal sito o dall’app ufficiale della banca, segnalando il profilo al social.',
        'I send nothing and look for support through the bank’s official site or app, reporting the profile to the social network.',
        'Corretto: i profili falsi rispondono ai reclami perché sanno che sei già in cerca di aiuto. L’assistenza vera non chiede codici in chat e si raggiunge dai canali ufficiali.',
        'Correct: fake profiles reply to complaints because they know you are already looking for help. Real support does not ask for codes in chat and is reached through official channels.'
      ),
      o(
        'Invio i dati ma non il codice: il codice è il dato più sensibile e così limito il rischio.',
        'I send my details but not the code: the code is the most sensitive item and so I limit the risk.',
        'Anche i dati personali bastano per preparare altri attacchi e rendere credibile la telefonata successiva. Non andava ceduto nulla.',
        'Personal details alone suffice to prepare further attacks and make the next call credible. Nothing should have been given.'
      ),
      o(
        'Rispondo che i dati li do solo per telefono e chiedo il loro numero, che poi chiamo.',
        'I reply that I will give details only by phone and ask for their number, which I then call.',
        'Il numero lo fornisce chi ti ha contattato, quindi è il suo canale: una telefonata a quel numero non è indipendente. Il canale giusto lo cerchi tu.',
        'The number is supplied by whoever contacted you, so it is their channel: a call to that number is not independent. The right channel is one you find yourself.'
      )
    ],
    answer: 0
  },
  {
    id: 'investment-guaranteed',
    domain: 'bec',
    guide: 'job-investment-and-romance-scams',
    scenario: bi(
      'Un amico ti inoltra l’invito a un gruppo che «segue i mercati»: ti promettono un rendimento garantito del 2% a settimana e mostrano schermate di guadagni di altri iscritti. Il consulente è reperibile solo in chat e chiede di versare 500 euro su una piattaforma che non conosci.',
      'A friend forwards an invitation to a group that “follows the markets”: they promise a guaranteed 2% a week and show screenshots of other members’ gains. The adviser can only be reached by chat and asks you to deposit 500 euros on a platform you do not know.'
    ),
    question: bi('Come valuti la proposta?', 'How do you assess the offer?'),
    options: [
      o(
        'Verso la cifra: me l’ha inoltrata un amico e tanti iscritti dichiarano di aver guadagnato.',
        'I deposit the sum: a friend forwarded it and many members say they have earned money from it.',
        'L’amico può essere stato ingannato a sua volta e le testimonianze si fabbricano. Nessun investimento regolare garantisce un rendimento.',
        'The friend may have been deceived too and testimonials are fabricated. No regulated investment guarantees a return.'
      ),
      o(
        'La ignoro e basta: un investimento su chat è sempre una truffa e non vale la pena controllare.',
        'I just ignore it: an investment offered on chat is always a scam and checking is not worth it.',
        'Ignorare protegge te ma non chi te l’ha inoltrata, e senza verificare non impari a distinguere. Controllare il registro è semplice e informa anche l’amico.',
        'Ignoring protects you but not the person who forwarded it, and without checking you do not learn to tell. Checking the register is simple and informs your friend too.'
      ),
      o(
        'Cerco l’operatore nel registro pubblico degli intermediari autorizzati e avviso l’amico.',
        'I look the operator up in the public register of authorised intermediaries and warn my friend.',
        'Corretto: «garantito» e prove sociali sono segnali, ma la verifica che chiude la questione è una fonte pubblica che l’operatore non controlla.',
        'Correct: “guaranteed” and social proof are signals, but the check that settles it is a public source the operator does not control.'
      )
    ],
    answer: 2
  },
  {
    id: 'job-deposit',
    domain: 'phishing',
    guide: 'job-investment-and-romance-scams',
    scenario: bi(
      'Dopo aver messo il CV online ricevi su un’app di messaggistica un’offerta di lavoro da casa pagata 200 euro al giorno. Per «attivare l’account» chiedono un deposito di 60 euro e il tuo IBAN per ricevere i pagamenti dei clienti, che dovrai inoltrare a loro.',
      'After putting your CV online you receive on a messaging app a work-from-home offer paying 200 euros a day. To “activate the account” they ask for a 60-euro deposit and your IBAN to receive customers’ payments, which you must forward to them.'
    ),
    question: bi('Come rispondi?', 'How do you respond?'),
    options: [
      o(
        'Verso il deposito ma non fornisco ancora l’IBAN: è la parte più delicata e la cifra è piccola.',
        'I pay the deposit but do not give the IBAN yet: it is the most delicate part and the sum is small.',
        'Il deposito è già il segnale: un datore di lavoro vero non ti fa pagare per lavorare. Cedere denaro conferma che sei raggiungibile.',
        'The deposit is already the signal: a real employer does not make you pay to work. Giving money confirms you are reachable.'
      ),
      o(
        'Rifiuto, controllo la società nel registro delle imprese e sul sito ufficiale e segnalo l’annuncio.',
        'I decline, check the company in the business register and on its official site and report the ad.',
        'Corretto: pagare per lavorare e far transitare soldi sul proprio conto sono tipici di truffe e riciclaggio. Il registro e il sito ufficiale mostrano se l’offerta esiste.',
        'Correct: paying to work and routing money through your own account are typical of scams and money laundering. The register and the official site show whether the offer exists.'
      ),
      o(
        'Accetto una prova con un solo pagamento da inoltrare, e se tutto va bene continuo a lavorare.',
        'I accept a trial with a single payment to forward, and if all goes well I keep working.',
        'La prova serve a farti iniziare: far passare soldi di terzi sul tuo conto può renderti coinvolto in un riciclaggio fin dal primo pagamento.',
        'The trial is meant to get you started: passing third parties’ money through your account can involve you in laundering from the first payment.'
      )
    ],
    answer: 1
  },
  {
    id: 'director-chat',
    domain: 'bec',
    guide: 'payments',
    scenario: bi(
      'Lavori in amministrazione. Un messaggio da un numero nuovo, con la foto del direttore: «Sono in riunione riservata, non posso telefonare. Serve un bonifico urgente di 15.000 euro a uno studio legale entro le 15. Non dirlo a nessuno». La procedura prevede doppia autorizzazione sopra 5.000 euro.',
      'You work in finance. A message from a new number, with the director’s photo: “I am in a confidential meeting, I cannot phone. An urgent 15,000-euro transfer to a law firm is needed by 3 pm. Tell no one.” The procedure requires double authorisation above 5,000 euros.'
    ),
    question: bi('Cosa fai?', 'What do you do?'),
    options: [
      o(
        'Preparo il bonifico ma lo lascio in attesa della seconda autorizzazione, così rispetto la procedura.',
        'I prepare the transfer but leave it waiting for the second authorisation, so I follow the procedure.',
        'Preparare l’operazione dà già forza alla richiesta e il secondo firmatario potrebbe fidarsi di te. Prima si verifica la richiesta, poi si prepara.',
        'Preparing the operation already gives the request weight and the second approver might trust you. First you verify the request, then you prepare it.'
      ),
      o(
        'Rispondo al numero nuovo chiedendo il nome dello studio e la causale, per poi preparare il pagamento.',
        'I reply to the new number asking for the law firm’s name and the reference, then prepare the payment.',
        'Rispondere sul canale del mittente non verifica nulla: l’impostore ha risposte pronte. Serve un canale tuo.',
        'Replying on the sender’s channel verifies nothing: the impostor has answers ready. You need a channel of your own.'
      ),
      o(
        'Non pago: chiamo il direttore o la sua assistente ai numeri in rubrica e avviso la sicurezza del tentativo.',
        'I do not pay: I call the director or their assistant on the numbers in the address book and tell security about the attempt.',
        'Corretto: urgenza e segretezza sono il segnale. La verifica su un numero già noto e la segnalazione proteggono anche i colleghi.',
        'Correct: urgency and secrecy are the signal. Verification on an already known number and reporting protect colleagues too.'
      )
    ],
    answer: 2
  },
  {
    id: 'legit-urgent-deadline',
    domain: 'messaging',
    guide: 'delivery-bank-and-authority-messages',
    scenario: bi(
      'Nell’app del tuo fornitore di energia, che usi da anni, compare una notifica: «Il pagamento della bolletta di 84 euro scade tra 3 giorni». Non contiene collegamenti, non chiede dati e importo e scadenza coincidono con la bolletta che trovi nella tua area personale.',
      'In the app of your energy provider, which you have used for years, a notification appears: “The 84-euro bill payment is due in 3 days.” It contains no links, asks for no details, and amount and due date match the bill in your personal area.'
    ),
    question: bi('Come ti comporti?', 'How do you behave?'),
    options: [
      o(
        'Pago dalla tua area personale, aperta dall’app che conosci, e non da altri collegamenti.',
        'I pay from my personal area, opened from the app I know, and not from any other link.',
        'Corretto: qui la scadenza è vera e verificabile in un luogo tuo. La fretta da sola non rende sospetto un messaggio: contano canale, richieste e coincidenza con i fatti.',
        'Correct: here the deadline is real and verifiable in a place of your own. Urgency alone does not make a message suspicious: channel, requests and a match with the facts count.'
      ),
      o(
        'La segnalo come phishing: una scadenza ravvicinata è sempre un segnale di truffa.',
        'I report it as phishing: a near deadline is always a sign of fraud.',
        'Una scadenza non è di per sé un indizio: qui non ci sono link né richieste di dati e tutto coincide con la tua area. Diffidare per sistema ha un costo.',
        'A deadline is not a clue in itself: here there are no links or requests for details and everything matches your area. Distrusting by default has a cost.'
      ),
      o(
        'La ignoro: se fosse vera arriverebbe anche una lettera o un’email.',
        'I ignore it: if it were genuine a letter or an email would arrive too.',
        'Ignorare un avviso vero può costare un ritardo. Con una verifica in un canale tuo si chiude il dubbio in un minuto.',
        'Ignoring a genuine notice can cost a late payment. A check on a channel of your own settles the doubt in a minute.'
      )
    ],
    answer: 0
  }
];

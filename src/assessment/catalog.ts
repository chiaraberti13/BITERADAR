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
      {
        text: bi('Che il mittente visibile è autentico.', 'That the visible sender is authentic.'),
        why: bi(
          'SPF controlla il dominio dell’envelope (mailer.news-sender.example), non l’indirizzo From che legge l’utente.',
          'SPF checks the envelope domain (mailer.news-sender.example), not the From address the user reads.'
        )
      },
      {
        text: bi(
          'Che il server era autorizzato per il dominio dell’envelope, non per quello del From.',
          'That the server was authorized for the envelope domain, not for the From domain.'
        ),
        why: bi(
          'Corretto: senza allineamento con il dominio From, il «pass» non dice nulla sull’identità visibile.',
          'Correct: without alignment with the From domain, the “pass” says nothing about the visible identity.'
        )
      },
      {
        text: bi('Che il messaggio non è stato modificato.', 'That the message was not modified.'),
        why: bi(
          'SPF non protegge il contenuto: l’integrità è compito di DKIM.',
          'SPF does not protect the content: integrity is DKIM’s job.'
        )
      }
    ],
    answer: 1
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
      {
        text: bi(
          'Che promo-sender.example ha firmato le parti indicate; non che banca-clienti.example abbia inviato il messaggio.',
          'That promo-sender.example signed the indicated parts; not that banca-clienti.example sent the message.'
        ),
        why: bi(
          'Corretto: la firma è valida per il dominio d=, che qui non coincide con il From.',
          'Correct: the signature is valid for the d= domain, which here does not match the From.'
        )
      },
      {
        text: bi('Che il messaggio è sicuro.', 'That the message is safe.'),
        why: bi(
          'Una firma valida non dice nulla sull’onestà del contenuto o sull’identità visibile.',
          'A valid signature says nothing about the honesty of the content or the visible identity.'
        )
      },
      {
        text: bi(
          'Che la firma è falsa perché i domini differiscono.',
          'That the signature is fake because the domains differ.'
        ),
        why: bi(
          'La firma può essere valida: è l’assenza di allineamento a rendere il «pass» poco informativo.',
          'The signature can be valid: it is the lack of alignment that makes the “pass” uninformative.'
        )
      }
    ],
    answer: 0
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
      {
        text: bi('Perché SPF e DKIM non sono stati controllati.', 'Because SPF and DKIM were not checked.'),
        why: bi(
          'Sono stati controllati e sono passati: il problema è altrove.',
          'They were checked and passed: the problem is elsewhere.'
        )
      },
      {
        text: bi('Perché il record DMARC è mancante.', 'Because the DMARC record is missing.'),
        why: bi(
          'Con un record mancante l’esito sarebbe «none», non un fallimento per allineamento.',
          'With a missing record the result would be “none”, not an alignment failure.'
        )
      },
      {
        text: bi(
          'Perché nessuno dei due «pass» è allineato con il dominio del From.',
          'Because neither “pass” is aligned with the From domain.'
        ),
        why: bi(
          'Corretto: DMARC richiede che il dominio autenticato coincida con quello visibile.',
          'Correct: DMARC requires the authenticated domain to match the visible one.'
        )
      }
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
      {
        text: bi('Phishing: SPF è fallito.', 'Phishing: SPF failed.'),
        why: bi(
          'L’inoltro cambia il server di invio e rompe SPF senza che ci sia un attacco.',
          'Forwarding changes the sending server and breaks SPF without any attack.'
        )
      },
      {
        text: bi('Non si può dire nulla senza leggere il testo.', 'Nothing can be said without reading the text.'),
        why: bi(
          'Le evidenze di autenticazione esistono e vanno pesate, non ignorate.',
          'The authentication evidence exists and must be weighed, not ignored.'
        )
      },
      {
        text: bi(
          'Un fallimento SPF compatibile con un inoltro; DKIM allineato e ARC pesano di più, ma non provano da soli la legittimità.',
          'An SPF failure compatible with forwarding; aligned DKIM and ARC weigh more, but do not prove legitimacy on their own.'
        ),
        why: bi(
          'Corretto: si pesano le evidenze e si dichiara cosa resta da verificare.',
          'Correct: weigh the evidence and state what is left to verify.'
        )
      }
    ],
    answer: 2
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
      {
        text: bi('Di tutti, perché sono generati dai server.', 'All of them, because servers generate them.'),
        why: bi(
          'Il mittente può inserire header falsi prima di consegnare il messaggio.',
          'The sender can insert fake headers before handing the message over.'
        )
      },
      {
        text: bi(
          'Solo del più basso, perché è il più vicino al mittente.',
          'Only the lowest, because it is closest to the sender.'
        ),
        why: bi('È proprio il più facile da falsificare.', 'It is precisely the easiest to forge.')
      },
      {
        text: bi(
          'Di quelli aggiunti dai tuoi server o dal tuo provider; gli altri sono dichiarazioni da verificare.',
          'Of those added by your own servers or provider; the others are claims to verify.'
        ),
        why: bi(
          'Corretto: l’affidabilità dipende da chi ha aggiunto l’header.',
          'Correct: reliability depends on who added the header.'
        )
      }
    ],
    answer: 2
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
      {
        text: bi('Il messaggio è sicuro.', 'The message is safe.'),
        why: bi(
          '«Nessun segnale evidente» non è «sicuro»: una richiesta di pagamento ben scritta non lascia tracce tecniche.',
          '“No evident signal” is not “safe”: a well-written payment request leaves no technical trace.'
        )
      },
      {
        text: bi(
          'Nessun segnale evidente nei dati analizzati; il contesto della richiesta va comunque valutato.',
          'No evident signal in the analysed data; the context of the request must still be assessed.'
        ),
        why: bi(
          'Corretto: l’assenza di segnali non sostituisce il giudizio sul contesto.',
          'Correct: absence of signals does not replace judgment on the context.'
        )
      },
      {
        text: bi(
          'Il messaggio è malevolo, perché è troppo pulito.',
          'The message is malicious, because it is too clean.'
        ),
        why: bi(
          'Un messaggio pulito non è un indizio di colpa: sarebbe una conclusione non giustificata.',
          'A clean message is not a sign of guilt: that would be an unjustified conclusion.'
        )
      }
    ],
    answer: 1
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
      {
        text: bi('Che SPF, DKIM e DMARC sono falliti.', 'That SPF, DKIM and DMARC failed.'),
        why: bi(
          'Senza header non si sa nulla: dichiararlo falliti sarebbe inventare un risultato.',
          'Without headers nothing is known: declaring them failed would invent a result.'
        )
      },
      {
        text: bi('Che sono passati.', 'That they passed.'),
        why: bi('Anche «passati» sarebbe inventato.', 'Declaring them passed would be invented too.')
      },
      {
        text: bi(
          'Dati insufficienti: servono gli header originali.',
          'Insufficient data: the original headers are needed.'
        ),
        why: bi(
          'Corretto: dichiarare i limiti è un esito valido e premiato.',
          'Correct: stating the limits is a valid and rewarded outcome.'
        )
      }
    ],
    answer: 2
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
      {
        text: bi('Procedo: l’autenticazione è a posto.', 'I proceed: authentication is fine.'),
        why: bi(
          'Un account compromesso o un dominio simile può superare i controlli tecnici: la leva è il contesto.',
          'A compromised account or a look-alike domain can pass the technical checks: the lever is the context.'
        )
      },
      {
        text: bi(
          'Sospendo e verifico fuori banda, con un canale già noto, prima di cambiare l’IBAN.',
          'I pause and verify out of band, through an already known channel, before changing the IBAN.'
        ),
        why: bi(
          'Corretto: la verifica fuori banda è il controllo proporzionato a una richiesta di pagamento.',
          'Correct: out-of-band verification is the proportionate control for a payment request.'
        )
      },
      {
        text: bi('Rispondo all’email chiedendo conferma.', 'I reply to the email asking for confirmation.'),
        why: bi(
          'Se l’account è compromesso, la risposta arriva all’attaccante.',
          'If the account is compromised, the reply reaches the attacker.'
        )
      }
    ],
    answer: 1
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
      {
        text: bi('Apro il link per vedere dove porta.', 'I open the link to see where it leads.'),
        why: bi(
          'Aprire un link sospetto espone a rischi: in analisi si decodifica e si confronta senza visitarlo.',
          'Opening a suspicious link exposes you to risk: in analysis you decode and compare without visiting.'
        )
      },
      {
        text: bi(
          'Decodifico il Punycode e confronto l’host reale con quello mostrato, senza aprire il link.',
          'I decode the Punycode and compare the real host with the displayed one, without opening the link.'
        ),
        why: bi(
          'Corretto: la differenza tra host mostrato e reale è un segnale, da valutare con il contesto.',
          'Correct: the difference between displayed and real host is a signal, to weigh with the context.'
        )
      },
      {
        text: bi('Lo ignoro: sembra identico.', 'I ignore it: it looks identical.'),
        why: bi(
          'Proprio l’aspetto identico è lo scopo di un dominio omografico.',
          'Looking identical is exactly the purpose of a homograph domain.'
        )
      }
    ],
    answer: 1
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
      {
        text: bi('Molto: è il nome del reparto.', 'A lot: it is the department’s name.'),
        why: bi('Il nome visualizzato lo sceglie il mittente.', 'The sender chooses the displayed name.')
      },
      {
        text: bi(
          'Per nulla: non è un’identità verificata; conta l’indirizzo e il contesto.',
          'Not at all: it is not a verified identity; the address and context matter.'
        ),
        why: bi(
          'Corretto: si verifica l’indirizzo reale e la richiesta, non l’etichetta.',
          'Correct: verify the real address and the request, not the label.'
        )
      },
      {
        text: bi('Basta che non ci siano link.', 'As long as there are no links.'),
        why: bi(
          'L’assenza di link non verifica l’identità del mittente.',
          'The absence of links does not verify the sender’s identity.'
        )
      }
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
      {
        text: bi('Inquadro: è solo un codice.', 'I scan it: it is only a code.'),
        why: bi(
          'Il QR nasconde la destinazione e sposta l’azione su un dispositivo meno protetto.',
          'The QR hides the destination and moves the action to a less protected device.'
        )
      },
      {
        text: bi('Elimino l’email senza dirlo a nessuno.', 'I delete the email without telling anyone.'),
        why: bi(
          'Eliminare non permette di avvisare gli altri destinatari né di migliorare i controlli.',
          'Deleting does not let you warn other recipients or improve the controls.'
        )
      },
      {
        text: bi(
          'Non inquadro; segnalo tramite il canale previsto e, se serve, decodifico l’URL in un ambiente controllato senza aprirlo.',
          'I do not scan it; I report it through the designated channel and, if needed, decode the URL in a controlled environment without opening it.'
        ),
        why: bi(
          'Corretto: si segnala e si valuta la destinazione senza visitarla.',
          'Correct: report it and assess the destination without visiting it.'
        )
      }
    ],
    answer: 2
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
      {
        text: bi(
          'La risposta va a un dominio diverso da quello del mittente, insieme a un cambio di conto con scadenza ravvicinata.',
          'The reply goes to a different domain than the sender, together with an account change and a tight deadline.'
        ),
        why: bi(
          'Corretto: premere Rispondi invierebbe la conferma a un terzo. Il segnale non dimostra la frode, ma impone una verifica fuori banda.',
          'Correct: pressing Reply would send the confirmation to a third party. The signal does not prove fraud, but it requires out-of-band verification.'
        )
      },
      {
        text: bi('Il fatto che sia una fattura.', 'The fact that it is an invoice.'),
        why: bi(
          'Le fatture sono messaggi ordinari: il segnale sta nel dominio di risposta e nella richiesta, non nel tipo di documento.',
          'Invoices are ordinary messages: the signal is in the reply domain and the request, not in the document type.'
        )
      },
      {
        text: bi('Nessuno: il mittente visibile è quello atteso.', 'None: the visible sender is the expected one.'),
        why: bi(
          'Il mittente visibile è solo una parte dell’identità: l’indirizzo di risposta decide dove va la conversazione.',
          'The visible sender is only part of the identity: the reply address decides where the conversation goes.'
        )
      }
    ],
    answer: 0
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
      {
        text: bi(
          'La richiesta è sicura e aggiorno l’anagrafica.',
          'The request is safe and I update the vendor record.'
        ),
        why: bi(
          'Una casella legittima compromessa darebbe lo stesso quadro: nessun segnale non equivale a sicurezza.',
          'A compromised legitimate mailbox would give the same picture: no signals is not the same as safe.'
        )
      },
      {
        text: bi(
          'Non prova nulla sulla richiesta: la confermo con un canale già noto e con una seconda approvazione.',
          'It proves nothing about the request: I confirm it through an already-known channel and a second approval.'
        ),
        why: bi(
          'Corretto: il rischio sta nella variazione delle coordinate, che si controlla con la procedura, non con il testo del messaggio.',
          'Correct: the risk is in the change of bank details, which is controlled by procedure, not by the message text.'
        )
      },
      {
        text: bi(
          'Rispondo al messaggio e attendo la conferma scritta.',
          'I reply to the message and wait for written confirmation.'
        ),
        why: bi(
          'Se la casella è compromessa, la conferma arriva dall’attaccante: serve un canale indipendente.',
          'If the mailbox is compromised, the confirmation comes from the attacker: an independent channel is needed.'
        )
      }
    ],
    answer: 1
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
      {
        text: bi(
          'Passare subito a p=reject: i report dimostrano che il dominio è abusato.',
          'Switch to p=reject immediately: the reports prove the domain is being abused.'
        ),
        why: bi(
          'I report rua mostrano la distribuzione dei mittenti, non un abuso: forzare reject ora scarterebbe le email legittime non ancora allineate.',
          'The rua reports show the distribution of senders, not abuse: forcing reject now would drop the legitimate, not-yet-aligned mail.'
        )
      },
      {
        text: bi(
          'Inventariare i mittenti dai report, allinearli con SPF/DKIM e passare prima a quarantine, poi a reject.',
          'Inventory the senders from the reports, align them with SPF/DKIM, and move first to quarantine, then to reject.'
        ),
        why: bi(
          'Corretto: la migrazione p=none → quarantine → reject usa l’inventario dei report rua per non bloccare i servizi legittimi.',
          'Correct: the p=none → quarantine → reject migration uses the rua inventory so legitimate services are not blocked.'
        )
      },
      {
        text: bi(
          'Pubblicare BIMI: mostrando il logo, i ricerventi smetteranno di consegnare lo spoofing.',
          'Publish BIMI: showing the logo will make receivers stop delivering spoofing.'
        ),
        why: bi(
          'BIMI mostra un logo solo quando DMARC è già in enforcement: non è un controllo di autenticazione e non sostituisce la migrazione.',
          'BIMI shows a logo only once DMARC is already enforced: it is not an authentication control and does not replace the migration.'
        )
      }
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
      {
        text: bi(
          'Garantiscono il trasporto SMTP cifrato e autenticato verso il dominio e ne riportano i guasti; non coprono i domini simili.',
          'They enforce authenticated, encrypted SMTP transport to the domain and report its failures; they do not cover lookalike domains.'
        ),
        why: bi(
          'Corretto: proteggono il transito verso corp.example, ma il phishing da un dominio sosia non attraversa quel canale.',
          'Correct: they protect transit to corp.example, but phishing from a lookalike domain does not travel through that channel.'
        )
      },
      {
        text: bi(
          'Bloccano ogni email proveniente da domini che somigliano a corp.example.',
          'They block any mail coming from domains that resemble corp.example.'
        ),
        why: bi(
          'MTA-STS riguarda la cifratura del trasporto verso il proprio dominio, non la somiglianza dei domini mittenti.',
          'MTA-STS concerns transport encryption toward one’s own domain, not the resemblance of sending domains.'
        )
      },
      {
        text: bi(
          'Autenticano l’indirizzo From visibile all’utente.',
          'They authenticate the From address the user sees.'
        ),
        why: bi(
          'L’allineamento del From è compito di DMARC con SPF/DKIM: MTA-STS e TLS-RPT operano sul livello di trasporto.',
          'From alignment is the job of DMARC with SPF/DKIM: MTA-STS and TLS-RPT operate at the transport layer.'
        )
      }
    ],
    answer: 0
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
      {
        text: bi(
          'Aggiungere altre parole chiave sospette alla stessa regola.',
          'Add more suspicious keywords to the same rule.'
        ),
        why: bi(
          'Più parole chiave singole aumentano i falsi positivi: il testo da solo non distingue il legittimo dall’abuso.',
          'More single keywords increase false positives: text alone does not separate the legitimate from the abusive.'
        )
      },
      {
        text: bi(
          'Correlare più segnali (fallimento DMARC, dominio di risposta diverso, mittente nuovo) e misurare i falsi positivi su un campione etichettato.',
          'Correlate several signals (DMARC failure, different reply domain, new sender) and measure false positives on a labeled sample.'
        ),
        why: bi(
          'Corretto: una regola multi-segnale colpisce la combinazione che caratterizza l’abuso, e la misura sul campione ne tiene sotto controllo il rumore.',
          'Correct: a multi-signal rule targets the combination that characterizes abuse, and measuring it on the sample keeps its noise in check.'
        )
      },
      {
        text: bi(
          'Disattivare la regola: i falsi positivi dimostrano che la detection non serve.',
          'Disable the rule: the false positives prove detection is pointless.'
        ),
        why: bi(
          'Il rumore indica una regola da affinare, non l’inutilità della detection: si corregge con la correlazione e la misura.',
          'Noise indicates a rule to refine, not that detection is useless: it is fixed with correlation and measurement.'
        )
      }
    ],
    answer: 1
  }
];

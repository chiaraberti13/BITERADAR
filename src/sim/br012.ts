import { bi, type Localized } from '../types';
import type { Confidence, Hypothesis, SimMode, Tone } from './br001';

/**
 * BR-012 · Mail client: an invoice with new bank details. Reproduces the real tools of someone who handles
 * supplier payments: the message, the technical headers with the SPF/DKIM/DMARC results, the attachment's
 * real type, the correspondence archive and a phone call to the saved number. Invented company, supplier,
 * domains and IBAN; nothing is paid, sent or opened.
 */
export type { Confidence, Hypothesis, SimMode, Tone };
export type MailEvidence = 'sender' | 'auth' | 'link' | 'attachment' | 'archive' | 'call' | 'age';
export type MailDecision = 'pay' | 'payblind' | 'open' | 'reply' | 'verify' | 'hold' | 'report' | 'delete';
/** The same inbox slot can hold a business-email-compromise attempt or the supplier's genuine invoice. */
export type MailVariant = 'fraud' | 'genuine';
type Tx = { title: Localized; observation: Localized; limit: Localized };
type DecisionText = { tone: Tone; consequence: Localized; debrief: Localized };

export const BR012 = {
  id: 'BR-012',
  version: '1.0.0',
  company: 'Northwind Demo',
  supplier: 'Rossi Forniture',
  supplierHost: 'rossiforniture.example',
  tools: bi(
    'Client di posta con il messaggio, il collegamento (anteprima della destinazione), le intestazioni tecniche con i risultati SPF/DKIM/DMARC, l’allegato con il suo tipo reale, l’archivio della corrispondenza, la rubrica con il numero salvato del fornitore e le azioni «Paga», «Sospendi e verifica», «Segnala»; in modalità analista anche l’interrogazione DNS (simulata).',
    'Mail client with the message, the link (destination preview), the technical headers with the SPF/DKIM/DMARC results, the attachment with its real type, the correspondence archive, the address book with the supplier’s saved number and the actions “Pay”, “Hold and verify”, “Report”; in analyst mode also a DNS lookup (simulated).'
  ),
  analystNote: bi(
    'Come un analista: raccogli le osservazioni, separa i fatti dalle ipotesi e dichiara la confidenza prima di decidere.',
    'As an analyst: collect the observations, separate facts from hypotheses and state your confidence before deciding.'
  ),
  intro: bi(
    'Sei addetto ai pagamenti di Northwind Demo. È venerdì pomeriggio e nella posta arriva una fattura di un fornitore abituale.',
    'You handle payments at Northwind Demo. It is Friday afternoon and an invoice from a regular supplier arrives in the mailbox.'
  ),
  /** Shared labels: the same in both scenes so they reveal nothing. */
  attachmentName: 'Fattura_2231',
  fraud: {
    senderName: 'Rossi Forniture · Amministrazione',
    senderAddress: 'amministrazione@rossi-forniture-pagamenti.example',
    subject: bi('Fattura 2231 scaduta: nuove coordinate bancarie', 'Invoice 2231 overdue: new bank details'),
    body: bi(
      'Gentile cliente, la fattura 2231 di 4.860 euro risulta scaduta. Dal mese scorso abbiamo cambiato banca: il nuovo IBAN è IT00 X000 0000 0000 0000 0099 887. Provveda al bonifico entro oggi per evitare la sospensione delle forniture. La fattura è in allegato.',
      'Dear customer, invoice 2231 for 4,860 euros is overdue. Since last month we have changed bank: the new IBAN is IT00 X000 0000 0000 0000 0099 887. Please transfer today to avoid the suspension of supplies. The invoice is attached.'
    ),
    linkLabel: bi('Scarica la fattura', 'Download the invoice'),
    linkHost: 'fatture-rossi-pagamenti.example',
    attachmentFile: 'Fattura_2231.pdf.html',
    headers: bi(
      'Da: Rossi Forniture · Amministrazione <amministrazione@rossi-forniture-pagamenti.example>. Rispondi a: contabilita.rossi@posta-rapida.example. Return-Path: bounce@rossi-forniture-pagamenti.example. Ricevuto da un server esterno, non dal sistema di posta del fornitore che conosci.',
      'From: Rossi Forniture · Amministrazione <amministrazione@rossi-forniture-pagamenti.example>. Reply-To: contabilita.rossi@posta-rapida.example. Return-Path: bounce@rossi-forniture-pagamenti.example. Received from an outside server, not from the mail system of the supplier you know.'
    ),
    authResults: bi(
      'SPF: pass (per rossi-forniture-pagamenti.example). DKIM: pass (d=rossi-forniture-pagamenti.example). DMARC: pass per quel dominio, che però non è rossiforniture.example: l’allineamento riguarda il dominio di chi scrive, non quello del fornitore reale.',
      'SPF: pass (for rossi-forniture-pagamenti.example). DKIM: pass (d=rossi-forniture-pagamenti.example). DMARC: pass for that domain, which however is not rossiforniture.example: alignment concerns the writer’s own domain, not the real supplier’s.'
    ),
    linkPreview: bi(
      'Destinazione: fatture-rossi-pagamenti.example/scarica. Non è il dominio del fornitore che conosci.',
      'Destination: fatture-rossi-pagamenti.example/scarica. It is not the supplier domain you know.'
    ),
    attachment: bi(
      'Il nome dice «Fattura_2231.pdf.html»: il tipo reale è una pagina HTML con uno script, non un PDF. Un vero PDF non contiene pagine web.',
      'The name says “Fattura_2231.pdf.html”: the real type is an HTML page with a script, not a PDF. A real PDF does not contain a web page.'
    ),
    archive: bi(
      'Archivio: 14 fatture dal 2023 da rossiforniture.example, tutte pagate sull’IBAN IT00 X000 0000 0000 0000 0012 345. Nessun ordine aperto con numero 2231. L’IBAN dell’email è diverso da quello in archivio.',
      'Archive: 14 invoices since 2023 from rossiforniture.example, all paid to IBAN IT00 X000 0000 0000 0000 0012 345. No open order numbered 2231. The email’s IBAN differs from the one on file.'
    ),
    call: bi(
      'Chiami il numero salvato in rubrica per Rossi Forniture. Risponde l’amministrazione: «Non abbiamo cambiato banca e non abbiamo inviato fatture oggi. Quell’email non è nostra: ci faccia sapere i dettagli».',
      'You call the number saved in the address book for Rossi Forniture. Their accounts office answers: “We have not changed bank and sent no invoices today. That email is not ours: please send us the details.”'
    ),
    age: bi(
      'Dominio rossi-forniture-pagamenti.example registrato 5 giorni fa (simulato).',
      'Domain rossi-forniture-pagamenti.example registered 5 days ago (simulated).'
    ),
    inspect: {
      sender: {
        title: bi('Mittente e intestazioni', 'Sender and headers'),
        observation: bi(
          'Nome credibile, ma il dominio non è quello del fornitore abituale e le risposte vanno a un terzo indirizzo (Reply-To) su un servizio di posta gratuito.',
          'A credible name, but the domain is not the usual supplier’s and replies go to a third address (Reply-To) on a free mail service.'
        ),
        limit: bi(
          'Un nome mostrato non prova l’identità; un Reply-To diverso è un indizio frequente nelle frodi sui pagamenti, ma esiste anche per usi legittimi.',
          'A displayed name does not prove identity; a different Reply-To is a frequent lead in payment fraud, but it also exists for legitimate uses.'
        )
      },
      auth: {
        title: bi('Autenticazione (SPF, DKIM, DMARC)', 'Authentication (SPF, DKIM, DMARC)'),
        observation: bi(
          'SPF, DKIM e DMARC risultano «pass», ma per il dominio simile registrato da chi scrive, non per rossiforniture.example.',
          'SPF, DKIM and DMARC are “pass”, but for the lookalike domain registered by the writer, not for rossiforniture.example.'
        ),
        limit: bi(
          '«Pass» significa che il dominio mostrato non è stato falsificato, non che sia affidabile: chiunque può autenticare un dominio proprio.',
          '“Pass” means the displayed domain was not forged, not that it is trustworthy: anyone can authenticate a domain of their own.'
        )
      },
      link: {
        title: bi('Anteprima del collegamento', 'Link preview'),
        observation: bi(
          'Il collegamento porta a fatture-rossi-pagamenti.example, un dominio diverso da quello del fornitore.',
          'The link leads to fatture-rossi-pagamenti.example, a domain different from the supplier’s.'
        ),
        limit: bi(
          'Un dominio diverso è un indizio forte, non una prova: i fornitori usano anche piattaforme di fatturazione esterne.',
          'A different domain is a strong lead, not proof: suppliers also use external invoicing platforms.'
        )
      },
      attachment: {
        title: bi('Tipo reale dell’allegato', 'Real attachment type'),
        observation: bi(
          'L’allegato è una pagina HTML con uno script, con un nome che imita un PDF.',
          'The attachment is an HTML page with a script, named to imitate a PDF.'
        ),
        limit: bi(
          'È un indizio molto forte; l’analisi qui è simulata e non esegue nulla.',
          'It is a very strong lead; the analysis here is simulated and executes nothing.'
        )
      },
      archive: {
        title: bi('Archivio della corrispondenza', 'Correspondence archive'),
        observation: bi(
          'Nessun ordine 2231 aperto e un IBAN diverso da quello pagato in 14 fatture precedenti.',
          'No open order 2231 and an IBAN different from the one paid in 14 previous invoices.'
        ),
        limit: bi(
          'È una fonte tua, indipendente dal messaggio; non spiega chi abbia scritto.',
          'It is a source of your own, independent of the message; it does not say who wrote.'
        )
      },
      call: {
        title: bi('Chiamata al numero salvato', 'Call to the saved number'),
        observation: bi(
          'Il fornitore, sul numero che avevi già, nega il cambio di banca e di aver inviato la fattura.',
          'The supplier, on the number you already had, denies the change of bank and having sent the invoice.'
        ),
        limit: bi(
          'È una verifica indipendente forte, ma riguarda questa richiesta e non altre.',
          'It is a strong independent check, but concerns this request and not others.'
        )
      },
      age: {
        title: bi('Età del dominio (simulata)', 'Domain age (simulated)'),
        observation: bi('Dominio mittente registrato 5 giorni fa.', 'Sender domain registered 5 days ago.'),
        limit: bi('Un dominio recente è un indizio, non una prova.', 'A recent domain is a lead, not proof.')
      }
    } satisfies Record<MailEvidence, Tx>,
    decisions: {
      pay: {
        tone: 'risky' as Tone,
        consequence: bi(
          'Simulazione: il bonifico di 4.860 euro parte verso un conto controllato da chi ha scritto. Il fornitore vero non ha ricevuto nulla e il recupero dei fondi è difficile.',
          'Simulation: the 4,860 euro transfer goes to an account controlled by the writer. The real supplier received nothing and recovering the funds is hard.'
        ),
        debrief: bi(
          'Hai pagato su nuove coordinate bancarie ricevute per email, senza verificarle. Un cambio di IBAN si conferma sempre con una chiamata al numero che già hai.',
          'You paid on new bank details received by email without verifying them. A change of IBAN is always confirmed with a call to the number you already have.'
        )
      },
      open: {
        tone: 'risky' as Tone,
        consequence: bi(
          'Simulazione: l’allegato o la pagina si aprirebbe ed eseguirebbe uno script che chiede le credenziali della posta. Qui non si apre nulla.',
          'Simulation: the attachment or page would open and run a script asking for the mailbox credentials. Nothing is opened here.'
        ),
        debrief: bi(
          'Hai aperto un allegato o un collegamento di un mittente non verificato. Prima si controlla da dove arriva e cos’è davvero.',
          'You opened an attachment or link from an unverified sender. First check where it comes from and what it really is.'
        )
      },
      reply: {
        tone: 'risky' as Tone,
        consequence: bi(
          'Simulazione: la risposta va all’indirizzo Reply-To di chi ha scritto, che conferma tutto con tono rassicurante e sollecita il pagamento. Hai verificato con chi ti ha scritto, non con il fornitore.',
          'Simulation: the reply goes to the writer’s Reply-To address, which confirms everything in a reassuring tone and urges payment. You verified with the writer, not with the supplier.'
        ),
        debrief: bi(
          'Chiedere conferma allo stesso mittente non è una verifica: chi controlla la casella risponderà sempre di sì. Serve un canale diverso.',
          'Asking the same sender for confirmation is not verification: whoever controls the mailbox will always say yes. A different channel is needed.'
        )
      },
      verify: {
        tone: 'appropriate' as Tone,
        consequence: bi(
          'Simulazione: hai verificato dal numero salvato e dall’archivio che la richiesta non è del fornitore, non hai pagato e hai avvisato la sicurezza. Il fornitore vero ringrazia per la segnalazione.',
          'Simulation: you verified through the saved number and the archive that the request is not from the supplier, did not pay and alerted security. The real supplier thanks you for the report.'
        ),
        debrief: bi(
          'Hai separato il messaggio dalla verifica, usando fonti tue. Non serve la certezza che sia una frode per comportarsi in sicurezza.',
          'You separated the message from the verification, using sources of your own. You do not need certainty that it is fraud to behave safely.'
        )
      },
      hold: {
        tone: 'incomplete' as Tone,
        consequence: bi(
          'Simulazione: sospendi il pagamento, ma non hai ancora controllato né chiamato il fornitore: il dubbio resta e nessuno è stato avvisato.',
          'Simulation: you hold the payment, but you have not yet checked or called the supplier: the doubt remains and nobody has been alerted.'
        ),
        debrief: bi(
          'Fermarsi è prudente; completa la verifica chiamando il numero salvato e controllando l’archivio, poi segnala.',
          'Stopping is prudent; complete the verification by calling the saved number and checking the archive, then report.'
        )
      },
      report: {
        tone: 'incomplete' as Tone,
        consequence: bi(
          'Simulazione: l’email viene segnalata alla sicurezza e archiviata, ma non hai controllato con il fornitore se esiste davvero una fattura.',
          'Simulation: the email is reported to security and archived, but you did not check with the supplier whether an invoice really exists.'
        ),
        debrief: bi(
          'Segnalare è un buon gesto; confrontare con l’archivio e chiamare il fornitore chiarisce se c’è un problema vero.',
          'Reporting is a good move; comparing with the archive and calling the supplier settles whether a real problem exists.'
        )
      },
      delete: {
        tone: 'incomplete' as Tone,
        consequence: bi(
          'Simulazione: elimini l’email. Il rischio immediato si riduce, ma nessuno viene avvisato e altri colleghi possono ricevere lo stesso messaggio.',
          'Simulation: you delete the email. The immediate risk drops, but nobody is alerted and other colleagues may receive the same message.'
        ),
        debrief: bi(
          'Non agire è prudente ma incompleto: segnalare protegge anche gli altri.',
          'Doing nothing is prudent but incomplete: reporting protects others too.'
        )
      }
    } satisfies Record<Exclude<MailDecision, 'payblind'>, DecisionText>
  },
  /** Genuine twin: the real supplier, an invoice for an open order, bank details unchanged, a link on its own domain. */
  genuine: {
    senderName: 'Rossi Forniture · Amministrazione',
    senderAddress: 'amministrazione@rossiforniture.example',
    subject: bi('Fattura 2231 – ordine A-77', 'Invoice 2231 – order A-77'),
    body: bi(
      'Gentile cliente, in allegato la fattura 2231 di 4.860 euro per l’ordine A-77 consegnato il 12. Scadenza a 30 giorni, coordinate bancarie invariate. Può consultare e scaricare i documenti dal nostro portale con le sue credenziali.',
      'Dear customer, attached is invoice 2231 for 4,860 euros for order A-77 delivered on the 12th. Due in 30 days, bank details unchanged. You can view and download the documents from our portal with your credentials.'
    ),
    linkLabel: bi('Apri il portale clienti', 'Open the customer portal'),
    linkHost: 'portale.rossiforniture.example',
    attachmentFile: 'Fattura_2231.pdf',
    headers: bi(
      'Da: Rossi Forniture · Amministrazione <amministrazione@rossiforniture.example>. Rispondi a: amministrazione@rossiforniture.example. Return-Path: bounce@fatturazione-demo.example. Ricevuto dal sistema di posta del fornitore tramite la sua piattaforma di fatturazione.',
      'From: Rossi Forniture · Amministrazione <amministrazione@rossiforniture.example>. Reply-To: amministrazione@rossiforniture.example. Return-Path: bounce@fatturazione-demo.example. Received from the supplier’s mail system through its invoicing platform.'
    ),
    authResults: bi(
      'SPF: pass (per fatturazione-demo.example, la piattaforma che invia per conto del fornitore). DKIM: pass (d=rossiforniture.example). DMARC: pass, allineato tramite DKIM sul dominio del fornitore. Nota: l’SPF riguarda il dominio della piattaforma, non è allineato.',
      'SPF: pass (for fatturazione-demo.example, the platform sending on the supplier’s behalf). DKIM: pass (d=rossiforniture.example). DMARC: pass, aligned through DKIM on the supplier’s domain. Note: SPF concerns the platform’s domain and is not aligned.'
    ),
    linkPreview: bi(
      'Destinazione: portale.rossiforniture.example/accesso. È un sottodominio del fornitore che conosci.',
      'Destination: portale.rossiforniture.example/accesso. It is a subdomain of the supplier you know.'
    ),
    attachment: bi(
      'Il nome dice «Fattura_2231.pdf»: il tipo reale è un documento PDF senza script né contenuti attivi.',
      'The name says “Fattura_2231.pdf”: the real type is a PDF document with no script or active content.'
    ),
    archive: bi(
      'Archivio: 14 fatture dal 2023 da rossiforniture.example, tutte pagate sull’IBAN IT00 X000 0000 0000 0000 0012 345. Ordine aperto A-77 consegnato il 12, importo 4.860 euro. Il messaggio riporta lo stesso ordine e le coordinate invariate.',
      'Archive: 14 invoices since 2023 from rossiforniture.example, all paid to IBAN IT00 X000 0000 0000 0000 0012 345. Open order A-77 delivered on the 12th, amount 4,860 euros. The message reports the same order and unchanged details.'
    ),
    call: bi(
      'Chiami il numero salvato in rubrica per Rossi Forniture. Risponde l’amministrazione: «Sì, la fattura 2231 è nostra, l’abbiamo inviata oggi dal sistema di fatturazione. Le coordinate non sono cambiate».',
      'You call the number saved in the address book for Rossi Forniture. Their accounts office answers: “Yes, invoice 2231 is ours, we sent it today from the invoicing system. The bank details have not changed.”'
    ),
    age: bi(
      'Dominio rossiforniture.example registrato 11 anni fa (simulato).',
      'Domain rossiforniture.example registered 11 years ago (simulated).'
    ),
    inspect: {
      sender: {
        title: bi('Mittente e intestazioni', 'Sender and headers'),
        observation: bi(
          'Dominio del fornitore abituale, Reply-To coerente; l’invio passa per una piattaforma di fatturazione (Return-Path su un dominio diverso).',
          'The usual supplier’s domain, a consistent Reply-To; sending goes through an invoicing platform (Return-Path on a different domain).'
        ),
        limit: bi(
          'Coerenza con quanto conosci è un buon indizio; un Return-Path diverso è normale per piattaforme di invio, ma anche per chi imita.',
          'Consistency with what you know is a good lead; a different Return-Path is normal for sending platforms, but also for impostors.'
        )
      },
      auth: {
        title: bi('Autenticazione (SPF, DKIM, DMARC)', 'Authentication (SPF, DKIM, DMARC)'),
        observation: bi(
          'DMARC passa, allineato sul dominio del fornitore tramite DKIM; l’SPF passa per il dominio della piattaforma.',
          'DMARC passes, aligned on the supplier’s domain through DKIM; SPF passes for the platform’s domain.'
        ),
        limit: bi(
          'Un esito positivo coerente con il dominio atteso è un buon segnale, non una prova: un account del fornitore potrebbe essere compromesso.',
          'A positive result consistent with the expected domain is a good sign, not proof: a supplier account could be compromised.'
        )
      },
      link: {
        title: bi('Anteprima del collegamento', 'Link preview'),
        observation: bi(
          'Il collegamento porta a un sottodominio del fornitore (portale.rossiforniture.example).',
          'The link leads to a subdomain of the supplier (portale.rossiforniture.example).'
        ),
        limit: bi(
          'Dominio coerente, ma i documenti si possono sempre consultare digitando a mano l’indirizzo del portale.',
          'A consistent domain, but documents can always be viewed by typing the portal address by hand.'
        )
      },
      attachment: {
        title: bi('Tipo reale dell’allegato', 'Real attachment type'),
        observation: bi(
          'Un PDF reale, senza script o contenuti attivi.',
          'A real PDF, with no script or active content.'
        ),
        limit: bi(
          'Un allegato pulito non prova l’onestà dei dati contenuti, come l’IBAN.',
          'A clean attachment does not prove the honesty of the data it contains, such as the IBAN.'
        )
      },
      archive: {
        title: bi('Archivio della corrispondenza', 'Correspondence archive'),
        observation: bi(
          'Esiste l’ordine A-77 per 4.860 euro e le coordinate sono le stesse pagate in 14 fatture.',
          'Order A-77 for 4,860 euros exists and the details are the same as those paid in 14 invoices.'
        ),
        limit: bi(
          'Conferma coerenza con i tuoi dati; non esclude un messaggio contraffatto che li ripete.',
          'It confirms consistency with your records; it does not exclude a forged message that repeats them.'
        )
      },
      call: {
        title: bi('Chiamata al numero salvato', 'Call to the saved number'),
        observation: bi(
          'Il fornitore, sul numero che avevi già, conferma fattura e coordinate invariate.',
          'The supplier, on the number you already had, confirms the invoice and unchanged details.'
        ),
        limit: bi(
          'È una verifica indipendente forte; riguarda questa fattura.',
          'It is a strong independent check; it concerns this invoice.'
        )
      },
      age: {
        title: bi('Età del dominio (simulata)', 'Domain age (simulated)'),
        observation: bi('Dominio mittente registrato 11 anni fa.', 'Sender domain registered 11 years ago.'),
        limit: bi('Un dominio vecchio è un indizio, non una prova.', 'An old domain is a lead, not proof.')
      }
    } satisfies Record<MailEvidence, Tx>,
    decisions: {
      pay: {
        tone: 'appropriate' as Tone,
        consequence: bi(
          'Simulazione: dopo la verifica paghi 4.860 euro sull’IBAN già in archivio. Il fornitore riceve il pagamento regolare.',
          'Simulation: after verifying you pay 4,860 euros to the IBAN already on file. The supplier receives the regular payment.'
        ),
        debrief: bi(
          'Questa volta la fattura era vera. Hai pagato sull’IBAN dei tuoi archivi dopo averla confermata da un canale tuo: il metodo vale anche quando l’esito è buono.',
          'This time the invoice was genuine. You paid the IBAN in your own records after confirming it through a channel of your own: the method holds even when the outcome is good.'
        )
      },
      payblind: {
        tone: 'incomplete' as Tone,
        consequence: bi(
          'Simulazione: paghi 4.860 euro senza averla confermata. Questa volta era davvero il fornitore e tutto va bene.',
          'Simulation: you pay 4,860 euros without confirming it. This time it really was the supplier and all is well.'
        ),
        debrief: bi(
          'Esito buono, decisione non buona: eri sul percorso giusto, ma senza una verifica indipendente la stessa mossa, in un’altra scena, costa 4.860 euro.',
          'Good outcome, not a good decision: you were on the right track, but without an independent check the same move, in another scene, costs 4,860 euros.'
        )
      },
      open: {
        tone: 'incomplete' as Tone,
        consequence: bi(
          'Simulazione: apri l’allegato o il portale: tutto regolare. Va bene, ma hai agito sul canale proposto dal messaggio.',
          'Simulation: you open the attachment or the portal: all in order. Fine, but you acted on the channel offered by the message.'
        ),
        debrief: bi(
          'Esito buono; il portale si può raggiungere digitando a mano l’indirizzo, senza fidarsi del collegamento ricevuto.',
          'Good outcome; the portal can be reached by typing the address by hand, without trusting the received link.'
        )
      },
      reply: {
        tone: 'incomplete' as Tone,
        consequence: bi(
          'Simulazione: rispondi per chiedere conferma. Il fornitore risponde che è tutto corretto, ma non hai avuto una verifica indipendente.',
          'Simulation: you reply asking for confirmation. The supplier answers that all is correct, but you got no independent check.'
        ),
        debrief: bi(
          'La risposta è arrivata dal vero fornitore, ma sarebbe arrivata uguale da un impostore. Serve un canale diverso.',
          'The answer came from the real supplier, but would have come the same from an impostor. A different channel is needed.'
        )
      },
      verify: {
        tone: 'appropriate' as Tone,
        consequence: bi(
          'Simulazione: hai verificato fattura e coordinate dal numero salvato e dall’archivio, e hai sospeso il pagamento fino alla conferma: ora puoi saldare in sicurezza.',
          'Simulation: you verified invoice and details through the saved number and the archive, and held the payment until confirmation: you can now settle safely.'
        ),
        debrief: bi(
          'Hai verificato prima di pagare. Qui la fattura era vera, ma il metodo non dipendeva dall’esito.',
          'You verified before paying. The invoice was genuine here, but the method did not depend on the outcome.'
        )
      },
      hold: {
        tone: 'incomplete' as Tone,
        consequence: bi(
          'Simulazione: sospendi il pagamento senza chiamare il fornitore. La fattura resta in sospeso e scatta un sollecito.',
          'Simulation: you hold the payment without calling the supplier. The invoice stays pending and a reminder arrives.'
        ),
        debrief: bi(
          'Fermarsi è prudente, ma la verifica era a una telefonata di distanza: senza completarla non risolvi né il dubbio né la fattura.',
          'Stopping is prudent, but verification was one phone call away: without completing it you settle neither the doubt nor the invoice.'
        )
      },
      report: {
        tone: 'incomplete' as Tone,
        consequence: bi(
          'Simulazione: segnali alla sicurezza una fattura vera. La segnalazione viene chiusa come infondata e la fattura slitta.',
          'Simulation: you report a genuine invoice to security. The report is closed as unfounded and the invoice slips.'
        ),
        debrief: bi(
          'Dominio coerente, ordine in archivio e coordinate invariate non giustificavano la segnalazione. Diffidare per sistema ha un costo.',
          'A consistent domain, an order on file and unchanged details did not justify the report. Distrusting by default has a cost.'
        )
      },
      delete: {
        tone: 'incomplete' as Tone,
        consequence: bi(
          'Simulazione: elimini l’email. La fattura resta senza pagamento e il fornitore sospende le consegne.',
          'Simulation: you delete the email. The invoice goes unpaid and the supplier suspends deliveries.'
        ),
        debrief: bi(
          'Evitare non è la scelta sicura: con una verifica potevi pagare in modo protetto.',
          'Avoiding is not the safe choice: with a check you could pay in a protected way.'
        )
      }
    } satisfies Record<Exclude<MailDecision, 'payblind'> | 'payblind', DecisionText>
  },
  concepts: bi(
    'BEC, cambio di IBAN, allineamento SPF/DKIM/DMARC, allegato con tipo falso, verifica fuori banda',
    'BEC, change of IBAN, SPF/DKIM/DMARC alignment, attachment with a fake type, out-of-band verification'
  )
};

export const mailScene = (variant: MailVariant) => (variant === 'genuine' ? BR012.genuine : BR012.fraud);
export const mailInspect = (variant: MailVariant) => mailScene(variant).inspect;

/** Outcome text for a decision in the given variant (the genuine scene has no `payblind` in the fraud scene). */
export function mailDecisionText(variant: MailVariant, decision: MailDecision): DecisionText {
  if (variant === 'genuine') return BR012.genuine.decisions[decision];
  return BR012.fraud.decisions[decision === 'payblind' ? 'pay' : decision];
}

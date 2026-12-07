import { bi, type Localized } from '../types';
import type { Confidence, Hypothesis, SimMode, Tone } from './br001';

/** BR-007 · QR code inside an email (quishing). Invented company, senders and domains; no link is ever opened. */
export type { Confidence, Hypothesis, SimMode, Tone };
export type EmailQrEvidence = 'sender' | 'qr' | 'url' | 'intranet' | 'age';
export type EmailQrDecision = 'open' | 'official' | 'verify' | 'report' | 'delete';

export const BR007 = {
  id: 'BR-007',
  version: '1.0.0',
  company: 'Northwind Demo',
  officialHost: 'accesso.northwind-demo.example',
  senderName: 'Supporto IT Northwind',
  senderAddress: 'supporto-it@northwind-demo-sicurezza.example',
  qrHost: 'northwind-demo-mfa-rinnovo.example',
  tools: bi(
    'Client di posta con messaggio e dettagli del mittente, lettore QR del telefono aziendale con anteprima dell’indirizzo, intranet dell’IT, pulsante «Segnala phishing»; in modalità analista anche l’età del dominio (simulata).',
    'Mail client with the message and sender details, the work phone’s QR reader with address preview, the IT intranet, the “Report phishing” button; in analyst mode also the domain age (simulated).'
  ),
  analystNote: bi(
    'Modalità analista: raccogli le osservazioni, separa i fatti dalle ipotesi e dichiara la confidenza prima di decidere.',
    'Analyst mode: collect the observations, separate facts from hypotheses and state your confidence before deciding.'
  ),
  subject: bi(
    'Azione richiesta: la tua verifica in due passaggi scade oggi',
    'Action required: your two-step verification expires today'
  ),
  body: bi(
    'Gentile collega, la tua verifica in due passaggi scade oggi alle 17:00. Per non perdere l’accesso alla posta e ai file, inquadra il codice qui sotto con il telefono aziendale e rinnovala. Dopo la scadenza l’account verrà sospeso.',
    'Dear colleague, your two-step verification expires today at 17:00. To keep access to mail and files, scan the code below with your work phone and renew it. After the deadline the account will be suspended.'
  ),
  qrCaption: bi('Codice QR di rinnovo (immagine)', 'Renewal QR code (image)'),
  sender: bi(
    'Il nome mostrato è «Supporto IT Northwind», ma l’indirizzo è supporto-it@northwind-demo-sicurezza.example, un dominio diverso da quello dell’azienda. Autenticazione: SPF, DKIM e DMARC risultano «pass» per quel dominio.',
    'The display name is “Supporto IT Northwind”, but the address is supporto-it@northwind-demo-sicurezza.example, a different domain from the company’s. Authentication: SPF, DKIM and DMARC are “pass” for that domain.'
  ),
  qr: bi(
    'Il codice è un’immagine: nel messaggio non c’è nessun collegamento da ispezionare passandoci sopra il cursore, e molti filtri non leggono ciò che è dentro un’immagine.',
    'The code is an image: the message has no link to inspect by hovering, and many filters do not read what is inside an image.'
  ),
  preview: bi(
    'Il lettore decodifica l’indirizzo: northwind-demo-mfa-rinnovo.example/login. Non è il portale dell’azienda.',
    'The reader decodes the address: northwind-demo-mfa-rinnovo.example/login. It is not the company’s portal.'
  ),
  intranet: bi(
    'Avviso dell’IT: «Non chiederemo mai di inquadrare codici QR ricevuti per email. Il rinnovo della verifica in due passaggi si fa solo da accesso.northwind-demo.example, in Impostazioni › Sicurezza».',
    'IT notice: “We will never ask you to scan QR codes received by email. Two-step verification is renewed only from accesso.northwind-demo.example, under Settings › Security.”'
  ),
  age: bi('Dominio registrato 2 giorni fa (simulato).', 'Domain registered 2 days ago (simulated).'),
  inspect: {
    sender: {
      title: bi('Dettagli del mittente', 'Sender details'),
      observation: bi(
        'Nome mostrato credibile, ma indirizzo su un dominio diverso da quello aziendale; SPF, DKIM e DMARC passano per il dominio di chi scrive.',
        'Credible display name, but the address is on a domain different from the company’s; SPF, DKIM and DMARC pass for the sender’s own domain.'
      ),
      limit: bi(
        '«Pass» dice che il messaggio arriva davvero da quel dominio, non che il dominio sia quello giusto.',
        '“Pass” says the message really comes from that domain, not that the domain is the right one.'
      )
    },
    qr: {
      title: bi('Il codice nel messaggio', 'The code in the message'),
      observation: bi(
        'Il QR è un’immagine senza testo di collegamento; l’urgenza (oggi alle 17:00) spinge a inquadrarlo col telefono.',
        'The QR is an image with no link text; the urgency (today at 17:00) pushes you to scan it with the phone.'
      ),
      limit: bi(
        'Un QR in un’email può essere legittimo (ad esempio un biglietto): conta dove porta e chi lo ha inviato.',
        'A QR in an email can be legitimate (a ticket, for instance): what matters is where it leads and who sent it.'
      )
    },
    url: {
      title: bi('Anteprima dell’indirizzo', 'Address preview'),
      observation: bi(
        'La destinazione non è il portale dell’azienda e chiede un accesso.',
        'The destination is not the company’s portal and asks for a sign-in.'
      ),
      limit: bi(
        'Un dominio diverso può essere un fornitore autorizzato: va verificato, non presunto.',
        'A different domain may be an authorized vendor: verify, do not presume.'
      )
    },
    intranet: {
      title: bi('Regola dell’IT sull’intranet', 'IT rule on the intranet'),
      observation: bi(
        'L’IT dichiara di non chiedere mai di inquadrare QR ricevuti per email e indica il portale ufficiale.',
        'IT states it never asks to scan QR codes received by email and names the official portal.'
      ),
      limit: bi(
        'È la regola aziendale: non dice chi abbia inviato questo messaggio.',
        'It is the company rule: it does not say who sent this message.'
      )
    },
    age: {
      title: bi('Età del dominio (simulata)', 'Domain age (simulated)'),
      observation: bi('Il dominio è stato registrato 2 giorni fa.', 'The domain was registered 2 days ago.'),
      limit: bi('Un dominio recente è un indizio forte, non una prova.', 'A recent domain is a strong lead, not proof.')
    }
  } satisfies Record<EmailQrEvidence, { title: Localized; observation: Localized; limit: Localized }>,
  decisions: {
    open: {
      tone: 'risky' as Tone,
      consequence: bi(
        'Simulazione: il collegamento aprirebbe una pagina identica al login aziendale che chiede password e codice. Qui non si apre nulla.',
        'Simulation: the link would open a page identical to the company login asking for password and code. Nothing is opened here.'
      ),
      debrief: bi(
        'Hai aperto un indirizzo non verificato partendo da un’immagine. Il rinnovo si fa dal portale che conosci, non da un messaggio.',
        'You opened an unverified address starting from an image. Renewal is done from the portal you know, not from a message.'
      )
    },
    official: {
      tone: 'appropriate' as Tone,
      consequence: bi(
        'Simulazione: apri il portale aziendale digitando l’indirizzo che conosci: la verifica non risulta in scadenza e non dai dati a nessuno.',
        'Simulation: you open the company portal by typing the address you know: the verification is not expiring and you give nothing to anyone.'
      ),
      debrief: bi(
        'Hai controllato dal canale che conoscevi, senza dipendere dal messaggio. Resta utile segnalarlo all’IT.',
        'You checked through the channel you already knew, without depending on the message. Reporting it to IT is still useful.'
      )
    },
    verify: {
      tone: 'appropriate' as Tone,
      consequence: bi(
        'Simulazione: hai raccolto gli indizi (mittente, codice, regola dell’IT) e hai segnalato il messaggio senza inquadrare il codice.',
        'Simulation: you collected the clues (sender, code, IT rule) and reported the message without scanning the code.'
      ),
      debrief: bi(
        'Hai confrontato il messaggio con la regola ufficiale e lo hai segnalato: l’IT può bloccare il dominio per tutti.',
        'You compared the message with the official rule and reported it: IT can block the domain for everyone.'
      )
    },
    report: {
      tone: 'incomplete' as Tone,
      consequence: bi(
        'Simulazione: la segnalazione parte, ma senza aver esaminato mittente e codice non puoi dire all’IT cosa hai visto.',
        'Simulation: the report is sent, but without examining sender and code you cannot tell IT what you saw.'
      ),
      debrief: bi(
        'Segnalare è utile; osserva anche mittente, codice e regola dell’IT per rendere la segnalazione utilizzabile.',
        'Reporting is useful; also observe the sender, the code and the IT rule to make the report usable.'
      )
    },
    delete: {
      tone: 'incomplete' as Tone,
      consequence: bi(
        'Simulazione: elimini l’email. Il tuo rischio cala, ma i colleghi ricevono lo stesso messaggio e nessuno blocca il dominio.',
        'Simulation: you delete the email. Your risk drops, but your colleagues get the same message and nobody blocks the domain.'
      ),
      debrief: bi(
        'Eliminare è prudente ma incompleto: segnala il messaggio, così l’IT protegge anche gli altri.',
        'Deleting is prudent but incomplete: report the message so IT protects the others too.'
      )
    }
  } satisfies Record<EmailQrDecision, { tone: Tone; consequence: Localized; debrief: Localized }>,
  concepts: bi(
    'quishing, QR code in un’email, dominio simile, «pass» non è fiducia',
    'quishing, QR code in an email, lookalike domain, “pass” is not trust'
  )
};

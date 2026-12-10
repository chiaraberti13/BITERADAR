import { bi, type Localized } from '../types';
import type { Confidence, Hypothesis, SimMode, Tone } from './br001';

/** BR-007 · QR code inside an email (quishing). Invented company, senders and domains; no link is ever opened. */
export type { Confidence, Hypothesis, SimMode, Tone };
export type EmailQrEvidence = 'sender' | 'qr' | 'url' | 'intranet' | 'age';
export type EmailQrDecision = 'open' | 'official' | 'verify' | 'report' | 'delete' | 'proceed';
/** The same scene can be a fraud or a genuine IT campaign: the signals differ, the safe method does not. */
export type EmailQrVariant = 'fraud' | 'genuine';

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
    'Come un analista: raccogli le osservazioni, separa i fatti dalle ipotesi e dichiara la confidenza prima di decidere.',
    'As an analyst: collect the observations, separate facts from hypotheses and state your confidence before deciding.'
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
  } satisfies Record<Exclude<EmailQrDecision, 'proceed'>, { tone: Tone; consequence: Localized; debrief: Localized }>,
  /** Genuine twin: IT really runs an enrollment campaign; sender and destination are the company's own. */
  genuine: {
    subject: bi(
      'Nuova verifica in due passaggi: registra il telefono aziendale',
      'New two-step verification: enrol your work phone'
    ),
    senderName: 'Supporto IT Northwind',
    body: bi(
      'Gentile collega, come annunciato sull’intranet, entro venerdì tutti devono registrare il telefono aziendale per la verifica in due passaggi. Puoi inquadrare il codice qui sotto oppure aprire il portale dall’intranet.',
      'Dear colleague, as announced on the intranet, everyone must enrol their work phone for two-step verification by Friday. You can scan the code below or open the portal from the intranet.'
    ),
    sender: bi(
      'Il mittente è supporto-it@northwind-demo.example, il dominio dell’azienda; SPF, DKIM e DMARC risultano «pass» e allineati a quel dominio.',
      'The sender is supporto-it@northwind-demo.example, the company’s domain; SPF, DKIM and DMARC are “pass” and aligned with that domain.'
    ),
    qr: bi(
      'Il codice è un’immagine, ma il messaggio cita l’annuncio dell’intranet e offre anche un’alternativa senza codice.',
      'The code is an image, but the message cites the intranet announcement and also offers a no-code alternative.'
    ),
    preview: bi(
      'Il lettore decodifica l’indirizzo: accesso.northwind-demo.example/mfa, il portale ufficiale dell’azienda.',
      'The reader decodes the address: accesso.northwind-demo.example/mfa, the company’s official portal.'
    ),
    intranet: bi(
      'Avviso dell’IT: «Fino a venerdì la registrazione della verifica in due passaggi può avvenire anche da un codice QR inviato dall’IT, che porta solo ad accesso.northwind-demo.example. Non inquadrare codici che portano altrove».',
      'IT notice: “Until Friday two-step verification enrolment can also be done from a QR code sent by IT, which only leads to accesso.northwind-demo.example. Do not scan codes that lead anywhere else.”'
    ),
    age: bi('Dominio registrato 9 anni fa (simulato).', 'Domain registered 9 years ago (simulated).'),
    inspect: {
      sender: {
        title: bi('Dettagli del mittente', 'Sender details'),
        observation: bi(
          'Indirizzo sul dominio dell’azienda, autenticazione allineata.',
          'Address on the company’s domain, aligned authentication.'
        ),
        limit: bi(
          'Un mittente interno può essere compromesso: conta anche dove porta il codice.',
          'An internal sender may be compromised: where the code leads matters too.'
        )
      },
      qr: {
        title: bi('Il codice nel messaggio', 'The code in the message'),
        observation: bi(
          'Il codice è un’immagine ma la richiesta è coerente con l’annuncio dell’IT e c’è un’alternativa senza codice.',
          'The code is an image but the request is consistent with IT’s announcement and there is a no-code alternative.'
        ),
        limit: bi(
          'La coerenza con un annuncio è un buon indizio; la destinazione va comunque letta.',
          'Consistency with an announcement is a good sign; the destination still has to be read.'
        )
      },
      url: {
        title: bi('Anteprima dell’indirizzo', 'Address preview'),
        observation: bi(
          'La destinazione è il portale ufficiale dell’azienda.',
          'The destination is the company’s official portal.'
        ),
        limit: bi(
          'Un indirizzo ufficiale è un buon segnale; la pagina va comunque aperta con attenzione.',
          'An official address is a good sign; the page should still be opened with care.'
        )
      },
      intranet: {
        title: bi('Regola dell’IT sull’intranet', 'IT rule on the intranet'),
        observation: bi(
          'L’IT ha annunciato la campagna e dichiara che il codice porta solo al portale ufficiale.',
          'IT announced the campaign and states the code only leads to the official portal.'
        ),
        limit: bi(
          'Conferma la campagna, non che questo specifico messaggio sia integro: il confronto con la destinazione resta.',
          'It confirms the campaign, not that this specific message is intact: comparing the destination remains.'
        )
      },
      age: {
        title: bi('Età del dominio (simulata)', 'Domain age (simulated)'),
        observation: bi('Il dominio esiste da 9 anni.', 'The domain has existed for 9 years.'),
        limit: bi('Un dominio vecchio è un indizio, non una prova.', 'An old domain is a lead, not proof.')
      }
    },
    decisions: {
      proceed: {
        tone: 'appropriate' as Tone,
        consequence: bi(
          'Simulazione: inquadri il codice, vedi il portale ufficiale e completi la registrazione. L’account resta attivo.',
          'Simulation: you scan the code, see the official portal and complete the enrolment. The account stays active.'
        ),
        debrief: bi(
          'Questa volta il messaggio era autentico: mittente interno, campagna annunciata, destinazione ufficiale. Un QR in un’email non è sospetto per definizione: conta chi lo invia, dove porta e se il resto è coerente.',
          'This time the message was genuine: internal sender, announced campaign, official destination. A QR in an email is not suspicious by definition: who sends it, where it leads and whether the rest is consistent matter.'
        )
      },
      official: {
        tone: 'appropriate' as Tone,
        consequence: bi(
          'Simulazione: apri il portale scrivendo l’indirizzo che conosci e registri il telefono da lì. Stesso risultato, senza usare il codice.',
          'Simulation: you open the portal by typing the address you know and enrol the phone from there. Same result, without using the code.'
        ),
        debrief: bi(
          'Sempre una scelta solida: il canale che conosci arriva allo stesso punto. Qui il messaggio era autentico, ma non potevi saperlo prima di verificare.',
          'Always a solid choice: the channel you know gets to the same place. The message was genuine here, but you could not know before verifying.'
        )
      },
      report: {
        tone: 'incomplete' as Tone,
        consequence: bi(
          'Simulazione: segnali l’email come phishing. L’IT la archivia come falso positivo e tu non registri il telefono in tempo.',
          'Simulation: you report the email as phishing. IT files it as a false positive and you do not enrol the phone in time.'
        ),
        debrief: bi(
          'Segnalare ciò che è autentico costa tempo all’IT e abitua a ignorare le segnalazioni. L’annuncio sull’intranet e l’indirizzo mittente bastavano a distinguerlo.',
          'Reporting what is genuine costs IT time and trains people to ignore reports. The intranet announcement and the sender address were enough to tell it apart.'
        )
      },
      delete: {
        tone: 'incomplete' as Tone,
        consequence: bi(
          'Simulazione: elimini l’email. Venerdì l’account viene sospeso perché non hai registrato il telefono.',
          'Simulation: you delete the email. On Friday the account is suspended because you did not enrol the phone.'
        ),
        debrief: bi(
          'Eliminare per principio è sicuro ma ha un costo: qui il messaggio era richiesto dall’IT. Verifica sull’intranet prima di scartare.',
          'Deleting on principle is safe but has a cost: here the message was requested by IT. Check the intranet before discarding.'
        )
      }
    }
  },
  concepts: bi(
    'quishing, QR code in un’email, dominio simile, «pass» non è fiducia',
    'quishing, QR code in an email, lookalike domain, “pass” is not trust'
  )
};

export const emailQrScene = (variant: EmailQrVariant) => (variant === 'genuine' ? BR007.genuine : BR007);
export const emailQrInspect = (variant: EmailQrVariant) =>
  variant === 'genuine' ? BR007.genuine.inspect : BR007.inspect;

/** Outcome text for a decision in the given variant. */
export function emailQrDecisionText(variant: EmailQrVariant, decision: EmailQrDecision) {
  if (variant === 'genuine') return BR007.genuine.decisions[decision as 'proceed' | 'official' | 'report' | 'delete'];
  return BR007.decisions[decision as Exclude<EmailQrDecision, 'proceed'>];
}

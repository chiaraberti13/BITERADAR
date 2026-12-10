import { bi, type Localized } from '../types';

/** BR-001 · Smishing (SMS di consegna). Dati sintetici: dominio `.example`, nessun link navigabile. */
export type SimMode = 'citizen' | 'analyst';
export type Inspectable = 'sender' | 'link' | 'order' | 'tracking' | 'scanner';
export type Decision = 'open' | 'reply' | 'verify' | 'delete' | 'report';
export type Tone = 'appropriate' | 'incomplete' | 'risky';
export type Hypothesis = 'suspicious' | 'legitimate' | 'insufficient';
export type Confidence = 'low' | 'medium' | 'high';
/** The same SMS slot can hold a smishing attempt or the courier's genuine notification. */
export type Variant = 'fraud' | 'genuine';

export const BR001 = {
  id: 'BR-001',
  version: '1.0.0',
  domain: 'smishing',
  contact: bi('Servizio consegne', 'Delivery service'),
  contactSub: bi('Mittente sconosciuto', 'Unknown sender'),
  time: '10:41',
  message: bi(
    'È presente un problema con una consegna. Consulta i dettagli per verificare lo stato della spedizione.',
    'There is a problem with a delivery. Open the details to check the shipment status.'
  ),
  linkLabel: bi('Visualizza dettagli', 'View details'),
  linkHost: 'consegna-demo.example',
  inspect: {
    sender: {
      title: bi('Ispezione del mittente', 'Sender inspection'),
      observation: bi(
        'Il mittente non è nei tuoi contatti e il nome visualizzato è generico («Servizio consegne»).',
        'The sender is not in your contacts and the display name is generic (“Delivery service”).'
      ),
      limit: bi(
        'Un nome generico non dimostra che il messaggio sia falso: i corrieri reali usano anche nomi generici.',
        'A generic name does not prove the message is fake: real couriers also use generic names.'
      )
    },
    link: {
      title: bi('Ispezione del collegamento', 'Link inspection'),
      observation: bi(
        'Il testo mostrato è «Visualizza dettagli»; la destinazione dichiarata è consegna-demo[.]example. Non è navigabile e non viene aperta.',
        'The shown text is “View details”; the declared destination is consegna-demo[.]example. It is not navigable and is never opened.'
      ),
      limit: bi(
        'Il dominio non è quello di un corriere che conosci, ma da solo non prova una frode e il messaggio non cita nessun ordine tuo.',
        'The domain is not one of a courier you know, but alone it does not prove fraud, and the message cites no order of yours.'
      )
    },
    order: {
      title: bi('Conferma d’ordine in Posta', 'Order confirmation in Mail'),
      observation: bi(
        'La conferma d’ordine nomina il corriere NordExpress e un codice di tracciamento; il messaggio ricevuto non cita né il corriere né il codice.',
        'The order confirmation names the courier NordExpress and a tracking code; the received message cites neither the courier nor the code.'
      ),
      limit: bi(
        'Non prova che l’SMS sia falso: i corrieri possono contattare anche tramite altri nomi.',
        'It does not prove the SMS is fake: couriers can also reach out under other names.'
      )
    },
    tracking: {
      title: bi('Tracciamento sul sito ufficiale', 'Tracking on the official site'),
      observation: bi(
        'Sul sito del corriere, digitato a mano, il codice dell’ordine risulta regolare e senza costi aggiuntivi.',
        'On the courier’s site, typed by hand, the order code is regular with no extra fees.'
      ),
      limit: bi('Riguarda il tuo ordine, non l’origine dell’SMS.', 'It concerns your order, not the origin of the SMS.')
    },
    scanner: {
      title: bi('URL scanner (simulato)', 'URL scanner (simulated)'),
      observation: bi(
        'Il dominio del collegamento risulta registrato da 2 giorni e assente dallo snapshot locale.',
        'The link’s domain was registered 2 days ago and is absent from the local snapshot.'
      ),
      limit: bi(
        'Un dominio recente è un indizio, non una prova; l’assenza dallo snapshot non lo rende sicuro.',
        'A recent domain is a lead, not proof; absence from the snapshot does not make it safe.'
      )
    }
  },
  /** Real tools imitated (principle: simulations reproduce the role's actual tools). */
  tools: bi(
    'Messaggi (info contatto, anteprima destinazione, segnala e blocca), Posta, Browser; in modalità analista anche un URL scanner (simulato in locale).',
    'Messages (contact info, destination preview, report and block), Mail, Browser; in analyst mode also a URL scanner (simulated locally).'
  ),
  courier: { name: 'NordExpress', host: 'nordexpress.example', code: 'NX-482910' },
  order: {
    from: 'orders@shop.example',
    subject: bi('Il tuo ordine è in viaggio', 'Your order is on its way'),
    body: bi(
      'Il tuo ordine #5521 è stato affidato a NordExpress. Codice di tracciamento: NX-482910. Consegna prevista domani. Puoi seguirlo sul sito ufficiale del corriere.',
      'Your order #5521 was handed to NordExpress. Tracking code: NX-482910. Delivery expected tomorrow. You can follow it on the courier’s official site.'
    )
  },
  tracking: {
    result: bi(
      'Spedizione NX-482910: in transito, consegna prevista domani. Nessun problema e nessun costo aggiuntivo richiesto.',
      'Shipment NX-482910: in transit, delivery expected tomorrow. No problem and no extra fee requested.'
    ),
    none: bi('Nessuna spedizione trovata con questo codice.', 'No shipment found with this code.'),
    limit: bi(
      'Lo stato riguarda il tuo ordine: dice che quella spedizione è regolare, non chi abbia scritto l’SMS.',
      'The status concerns your order: it says that shipment is regular, not who wrote the SMS.'
    )
  },
  fakePage: bi(
    'Pagina simulata: chiederebbe di pagare 1,95 € per «sbloccare» la consegna inserendo i dati della carta. I campi qui non funzionano.',
    'Simulated page: it would ask to pay €1.95 to “unlock” the delivery by entering card details. The fields do not work here.'
  ),
  scanner: {
    registered: bi(
      'Dominio registrato 2 giorni fa; nessuna corrispondenza nello snapshot locale.',
      'Domain registered 2 days ago; no match in the local snapshot.'
    ),
    limit: bi(
      'Un dominio recente è un indizio, non una prova; lo scanner è simulato e non ha visitato nulla.',
      'A recent domain is a lead, not proof; the scanner is simulated and visited nothing.'
    )
  },
  /** Decisions with distinct simulated consequences and a retry path (nothing real happens). */
  decisions: {
    open: {
      tone: 'risky' as Tone,
      label: bi('Seguire il collegamento ricevuto', 'Follow the received link'),
      consequence: bi(
        'Simulazione: si aprirebbe una pagina che chiede di «confermare» indirizzo e carta per una piccola tassa. Qui non si apre nulla.',
        'Simulation: a page would open asking you to “confirm” your address and card for a small fee. Nothing is opened here.'
      ),
      debrief: bi(
        'Hai agito sul canale proposto dal mittente, senza averlo verificato. Meglio verificare la spedizione da un canale ufficiale che conosci già.',
        'You acted on the channel offered by the sender without verifying it. It is better to check the shipment through an official channel you already know.'
      )
    },
    reply: {
      tone: 'risky' as Tone,
      label: bi('Rispondere al mittente', 'Reply to the sender'),
      consequence: bi(
        'Simulazione: la risposta confermerebbe che il numero è attivo e potrebbero arrivare altri messaggi. Non viene inviato nulla.',
        'Simulation: replying would confirm the number is active and more messages could follow. Nothing is sent.'
      ),
      debrief: bi(
        'Rispondere dà al mittente un’informazione e non risolve il dubbio. La verifica va fatta altrove.',
        'Replying gives the sender information and does not settle the doubt. The check belongs elsewhere.'
      )
    },
    verify: {
      tone: 'appropriate' as Tone,
      label: bi(
        'Verificare la spedizione tramite un canale ufficiale indipendente',
        'Check the shipment through an independent official channel'
      ),
      consequence: bi(
        'Simulazione: dal sito o dall’app ufficiale del corriere che conosci non risulta alcuna spedizione in attesa a tuo nome.',
        'Simulation: the official site or app of a courier you know shows no pending shipment in your name.'
      ),
      debrief: bi(
        'Hai verificato la spedizione dal sito ufficiale, digitato a mano, e solo dopo hai chiuso la questione. Non serve stabilire con certezza che sia una truffa per comportarti in modo sicuro.',
        'You separated the received message from verifying its authenticity. You do not need to be certain it is a scam to behave safely.'
      )
    },
    report: {
      tone: 'incomplete' as Tone,
      label: bi('Segnalare come spam e bloccare il mittente', 'Report as spam and block the sender'),
      consequence: bi(
        'Simulazione: il mittente viene bloccato e segnalato, ma resta il dubbio su una possibile consegna reale.',
        'Simulation: the sender is blocked and reported, but the doubt about a possible real delivery remains.'
      ),
      debrief: bi(
        'Segnalare è un buon gesto, ma senza verificare la spedizione da un canale ufficiale non hai chiarito se esiste un problema vero.',
        'Reporting is a good move, but without checking the shipment on an official channel you have not settled whether a real problem exists.'
      )
    },
    delete: {
      tone: 'incomplete' as Tone,
      label: bi('Eliminare il messaggio senza ulteriori verifiche', 'Delete the message without further checks'),
      consequence: bi(
        'Simulazione: il messaggio sparisce e il rischio immediato si riduce, ma resta il dubbio su una possibile consegna reale.',
        'Simulation: the message disappears and the immediate risk drops, but the doubt about a possible real delivery remains.'
      ),
      debrief: bi(
        'Non interagire è prudente ma incompleto: potresti ignorare una comunicazione legittima. Una verifica indipendente chiarisce.',
        'Not interacting is prudent but incomplete: you could ignore a legitimate communication. An independent check settles it.'
      )
    }
  },
  concepts: bi(
    'smishing, social engineering, verifica fuori banda, dominio, gestione del rischio',
    'smishing, social engineering, out-of-band verification, domain, risk management'
  ),
  analystNote: bi(
    'Come un analista: raccogli le osservazioni, separa i fatti dalle ipotesi e dichiara la confidenza prima di decidere.',
    'As an analyst: collect observations, separate facts from hypotheses and state your confidence before deciding.'
  )
} satisfies {
  id: string;
  version: string;
  domain: string;
  contact: Localized;
  contactSub: Localized;
  time: string;
  message: Localized;
  linkLabel: Localized;
  linkHost: string;
  tools: Localized;
  courier: { name: string; host: string; code: string };
  order: { from: string; subject: Localized; body: Localized };
  tracking: { result: Localized; none: Localized; limit: Localized };
  fakePage: Localized;
  scanner: { registered: Localized; limit: Localized };
  inspect: Record<Inspectable, { title: Localized; observation: Localized; limit: Localized }>;
  decisions: Record<Decision, { tone: Tone; label: Localized; consequence: Localized; debrief: Localized }>;
  concepts: Localized;
  analystNote: Localized;
};

type Tx = { title: Localized; observation: Localized; limit: Localized };

/** Genuine twin: NordExpress really notifies the order the user placed; the link points to the courier's own domain. */
export const BR001_GENUINE = {
  contact: bi('NordExpress', 'NordExpress'),
  message: bi(
    'NordExpress: il tuo pacco NX-482910 sarà consegnato domani tra le 9 e le 13. Segui la spedizione dal link.',
    'NordExpress: your parcel NX-482910 will be delivered tomorrow between 9 and 13. Follow the shipment from the link.'
  ),
  linkHost: 'nordexpress.example',
  openedPage: bi(
    'Pagina simulata del corriere: mostra la spedizione NX-482910 in transito, senza costi aggiuntivi. Nulla viene aperto davvero.',
    'Simulated courier page: it shows shipment NX-482910 in transit, with no extra fees. Nothing is really opened.'
  ),
  scannerRegistered: bi(
    'Dominio registrato 9 anni fa; presente nello snapshot locale come dominio del corriere.',
    'Domain registered 9 years ago; present in the local snapshot as the courier’s domain.'
  ),
  inspect: {
    sender: {
      title: bi('Ispezione del mittente', 'Sender inspection'),
      observation: bi(
        'Il mittente non è nei tuoi contatti, ma il nome mostrato è «NordExpress», lo stesso corriere della conferma d’ordine.',
        'The sender is not in your contacts, but the displayed name is “NordExpress”, the same courier as in the order confirmation.'
      ),
      limit: bi(
        'Il nome di un SMS può essere falsificato: la coerenza con l’ordine è un buon indizio, non una prova.',
        'An SMS name can be spoofed: consistency with your order is a good lead, not proof.'
      )
    },
    link: {
      title: bi('Ispezione del collegamento', 'Link inspection'),
      observation: bi(
        'Il testo mostrato è «Visualizza dettagli»; la destinazione dichiarata è nordexpress[.]example, il sito ufficiale del corriere indicato nella conferma d’ordine.',
        'The shown text is “View details”; the declared destination is nordexpress[.]example, the courier’s official site named in the order confirmation.'
      ),
      limit: bi(
        'Il dominio coincide con quello atteso, ma un messaggio coerente non prova da solo l’origine: il codice si può controllare anche senza il link.',
        'The domain matches the expected one, but a consistent message does not prove its origin alone: the code can be checked without the link.'
      )
    },
    scanner: {
      title: bi('URL scanner (simulato)', 'URL scanner (simulated)'),
      observation: bi(
        'Il dominio del collegamento esiste da 9 anni ed è presente nello snapshot locale come dominio del corriere.',
        'The link’s domain has existed for 9 years and is in the local snapshot as the courier’s domain.'
      ),
      limit: bi(
        'Un dominio storico è un buon indizio; non esclude un messaggio contraffatto che lo cita.',
        'A long-standing domain is a good lead; it does not rule out a forged message that cites it.'
      )
    }
  } satisfies Partial<Record<Inspectable, Tx>>,
  decisions: {
    verify: {
      tone: 'appropriate' as Tone,
      consequence: bi(
        'Simulazione: dal sito ufficiale del corriere, digitato a mano, la spedizione NX-482910 risulta in transito e regolare.',
        'Simulation: on the courier’s official site, typed by hand, shipment NX-482910 shows as in transit and regular.'
      ),
      debrief: bi(
        'Questa volta il messaggio era autentico. Il metodo è lo stesso: controllare il codice dal canale che conosci già, qualunque fosse l’esito.',
        'This time the message was genuine. The method is the same: check the code through the channel you already know, whatever the outcome.'
      )
    },
    open: {
      tone: 'incomplete' as Tone,
      consequence: bi(
        'Simulazione: apri il collegamento, che mostra la pagina del corriere con la spedizione regolare. Va tutto bene.',
        'Simulation: you open the link, which shows the courier’s page with the shipment in order. All is well.'
      ),
      debrief: bi(
        'Esito buono, ma il collegamento ricevuto non era un canale verificato: il dominio coincideva con quello dell’ordine, e il codice si poteva controllare da soli. In un altro messaggio lo stesso gesto porta a un falso portale.',
        'Good outcome, but the received link was not a verified channel: the domain matched your order, and the code could be checked on your own. In another message the same gesture leads to a fake portal.'
      )
    },
    reply: {
      tone: 'incomplete' as Tone,
      consequence: bi(
        'Simulazione: rispondi all’SMS. Nessuna risposta: il mittente è un servizio automatico.',
        'Simulation: you reply to the SMS. No answer comes: the sender is an automated service.'
      ),
      debrief: bi(
        'Rispondere a un servizio automatico non serve e non verifica nulla; il controllo si fa dal sito del corriere.',
        'Replying to an automated service is useless and verifies nothing; the check is done on the courier’s site.'
      )
    },
    report: {
      tone: 'incomplete' as Tone,
      consequence: bi(
        'Simulazione: segnali e blocchi il corriere. Perdi gli avvisi sulla consegna di domani e il pacco torna in magazzino.',
        'Simulation: you report and block the courier. You lose the notices about tomorrow’s delivery and the parcel goes back to the depot.'
      ),
      debrief: bi(
        'Il messaggio citava il tuo codice e il corriere della tua conferma d’ordine: bastava confrontarli. Diffidare per sistema ha un costo.',
        'The message cited your code and the courier from your order confirmation: comparing them was enough. Distrusting by default has a cost.'
      )
    },
    delete: {
      tone: 'incomplete' as Tone,
      consequence: bi(
        'Simulazione: elimini il messaggio. Domani non sei in casa e il pacco non viene consegnato.',
        'Simulation: you delete the message. Tomorrow you are not home and the parcel is not delivered.'
      ),
      debrief: bi(
        'Ignorare un avviso che può essere autentico ha un costo: una verifica indipendente chiariva e permetteva di organizzarsi.',
        'Ignoring a notice that may be genuine has a cost: an independent check clarified it and allowed you to plan.'
      )
    }
  }
};

export type Scene001 = { contact: Localized; message: Localized; linkHost: string };
export const phoneScene = (variant: Variant): Scene001 =>
  variant === 'genuine' ? BR001_GENUINE : { contact: BR001.contact, message: BR001.message, linkHost: BR001.linkHost };
export const phoneInspect = (variant: Variant): Record<Inspectable, Tx> =>
  variant === 'genuine' ? { ...BR001.inspect, ...BR001_GENUINE.inspect } : BR001.inspect;
export const phoneDecisionText = (variant: Variant, decision: Decision) =>
  variant === 'genuine' ? BR001_GENUINE.decisions[decision as Exclude<Decision, never>] : BR001.decisions[decision];

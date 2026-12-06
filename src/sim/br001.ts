import { bi, type Localized } from '../types';

/** BR-001 · Smishing (SMS di consegna). Dati sintetici: dominio `.example`, nessun link navigabile. */
export type SimMode = 'citizen' | 'analyst';
export type Inspectable = 'sender' | 'link';
export type Decision = 'open' | 'reply' | 'verify' | 'delete';
export type Tone = 'appropriate' | 'incomplete' | 'risky';
export type Hypothesis = 'suspicious' | 'legitimate' | 'insufficient';
export type Confidence = 'low' | 'medium' | 'high';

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
    }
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
        'Hai separato il messaggio ricevuto dalla verifica della sua autenticità. Non serve stabilire con certezza che sia una truffa per comportarti in modo sicuro.',
        'You separated the received message from verifying its authenticity. You do not need to be certain it is a scam to behave safely.'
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
    'Modalità analista: raccogli le osservazioni, separa i fatti dalle ipotesi e dichiara la confidenza prima di decidere.',
    'Analyst mode: collect observations, separate facts from hypotheses and state your confidence before deciding.'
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
  inspect: Record<Inspectable, { title: Localized; observation: Localized; limit: Localized }>;
  decisions: Record<Decision, { tone: Tone; label: Localized; consequence: Localized; debrief: Localized }>;
  concepts: Localized;
  analystNote: Localized;
};

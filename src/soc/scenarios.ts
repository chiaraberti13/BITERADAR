import { bi, type Localized } from '../types';

/** Synthetic SOC triage data (BR-G01). All identities use `.example`; nothing here is ever fetched. */
export type TicketStatus = 'new' | 'investigating' | 'escalated' | 'closed';
export type Verdict = 'benign' | 'suspicious' | 'insufficient';
export type Confidence = 'low' | 'medium' | 'high';
export type Priority = 'low' | 'medium' | 'high';
export type CloseReason = 'benign-verified' | 'reported' | 'insufficient-data';

export interface Evidence {
  id: string;
  /** Neutral label shown before interpretation. */
  observation: Localized;
  /** What the observation does and does not show. */
  limit: Localized;
  /** Indicator carried by this evidence, if any (stored defanged in exports). */
  ioc?: { type: 'domain' | 'email' | 'ipv4'; value: string };
}

/** One row of the email-security message trace. A row linked to an evidence can be added to the case. */
export interface TraceRow {
  label: Localized;
  value: string;
  evidence?: string;
}
export type ResponseAction = 'block-domain' | 'purge-mail' | 'notify-users';

export interface TicketScenario {
  id: string;
  assignee: string;
  priority: Priority;
  priorityReason: Localized;
  from: string;
  replyTo: string;
  subject: Localized;
  body: Localized;
  evidence: Evidence[];
  /** Message-trace rows (email security console). */
  trace: TraceRow[];
  /** Domain looked up in threat intel -> evidence it supports. */
  intelEvidence: Record<string, string>;
  /** Indicator suggested in the threat-intel tab. */
  indicator: string;
  /** Synthetic independent directory entry used for out-of-band verification. */
  directory: { contact: string; confirms: boolean | null; result: Localized };
  expected: { verdict: Verdict; minEvidence: number; needsVerification: boolean; maxConfidence: Confidence };
  debrief: Localized;
}

export const SOC_SCENARIO_VERSION = '2.0.0';
/** Fixed synthetic base time (UTC): user actions are placed deterministically after it. */
export const SOC_BASE_TIME = '2026-12-06T09:00:00Z';

export const SOC_TICKETS: TicketScenario[] = [
  {
    id: 'T-101',
    assignee: 'analyst-a',
    priority: 'low',
    priorityReason: bi(
      'Mittente atteso, richiesta ordinaria e nessun segnale evidente: priorità bassa, da non confondere con «sicuro».',
      'Expected sender, ordinary request and no obvious signal: low priority, not to be read as “safe”.'
    ),
    from: 'billing@vendor.example',
    replyTo: 'billing@vendor.example',
    subject: bi('Fattura di novembre già concordata', 'November invoice already agreed'),
    body: bi(
      'In allegato il riepilogo della fattura di novembre, come concordato al telefono.',
      'Attached is the November invoice summary, as agreed on the phone.'
    ),
    evidence: [
      {
        id: 'e-101-a',
        observation: bi(
          'Mittente e Reply-To coincidono (vendor.example).',
          'Sender and Reply-To match (vendor.example).'
        ),
        limit: bi('Non dimostra chi abbia scritto.', 'It does not show who wrote it.'),
        ioc: { type: 'domain', value: 'vendor.example' }
      },
      {
        id: 'e-101-b',
        observation: bi(
          'Nessun link nel testo; la richiesta non cambia dati di pagamento.',
          'No links in the text; the request does not change payment details.'
        ),
        limit: bi(
          'Una casella reale compromessa darebbe lo stesso quadro.',
          'A compromised real mailbox would look the same.'
        )
      },
      {
        id: 'e-101-c',
        observation: bi(
          'L’intestazione Received cita un relay del fornitore.',
          'The Received header names a vendor relay.'
        ),
        limit: bi('Mostra il percorso, non l’intento.', 'It shows the path, not the intent.')
      },
      {
        id: 'e-101-d',
        observation: bi(
          'Il dominio vendor.example risulta registrato da circa 3200 giorni.',
          'The domain vendor.example has been registered for about 3200 days.'
        ),
        limit: bi(
          'Un dominio vecchio non è per questo affidabile: una casella compromessa userebbe lo stesso dominio.',
          'An old domain is not reliable by itself: a compromised mailbox would use the same domain.'
        )
      }
    ],
    indicator: 'vendor.example',
    intelEvidence: { 'vendor.example': 'e-101-d' },
    trace: [
      { label: bi('Return-Path', 'Return-Path'), value: 'billing@vendor.example' },
      { label: bi('Mittente (From)', 'From'), value: 'billing@vendor.example' },
      { label: bi('Reply-To', 'Reply-To'), value: 'billing@vendor.example', evidence: 'e-101-a' },
      { label: bi('SPF / DKIM / DMARC', 'SPF / DKIM / DMARC'), value: 'pass / pass / pass (aligned: vendor.example)' },
      {
        label: bi('Received', 'Received'),
        value: 'from relay.vendor.example [192.0.2.60] by mx.corp.example',
        evidence: 'e-101-c'
      },
      { label: bi('Collegamenti nel testo', 'Links in the body'), value: '0', evidence: 'e-101-b' },
      { label: bi('Destinatari consegnati', 'Delivered recipients'), value: '1' }
    ],
    directory: {
      contact: 'vendor-contact.example',
      confirms: true,
      result: bi(
        'Il contatto in rubrica conferma l’accordo telefonico.',
        'The address-book contact confirms the phone agreement.'
      )
    },
    expected: { verdict: 'benign', minEvidence: 2, needsVerification: true, maxConfidence: 'medium' },
    debrief: bi(
      'La chiusura corretta è «benigno, verificato», con confidenza non massima: due evidenze coerenti e una conferma indipendente.',
      'The right closure is “benign, verified”, with confidence short of maximum: two consistent pieces of evidence and an independent confirmation.'
    )
  },
  {
    id: 'T-102',
    assignee: 'analyst-b',
    priority: 'high',
    priorityReason: bi(
      'Cambio di IBAN con urgenza e risposta verso un altro dominio: priorità alta per l’impatto economico.',
      'IBAN change with urgency and a reply to another domain: high priority because of the financial impact.'
    ),
    from: 'billing@vendor.example',
    replyTo: 'billing@vend0r-pay.example',
    subject: bi('Urgente: nuove coordinate bancarie', 'Urgent: new bank details'),
    body: bi(
      'Da oggi usare il nuovo IBAN (fittizio) e confermare entro un’ora, rispondendo a questo messaggio.',
      'From today use the new IBAN (fictional) and confirm within one hour by replying to this message.'
    ),
    evidence: [
      {
        id: 'e-102-a',
        observation: bi(
          'Reply-To su un dominio diverso dal mittente (vend0r-pay.example).',
          'Reply-To on a different domain from the sender (vend0r-pay.example).'
        ),
        limit: bi(
          'Una divergenza può avere cause legittime, ma qui va verificata.',
          'A mismatch can have legitimate causes, but here it must be verified.'
        ),
        ioc: { type: 'domain', value: 'vend0r-pay.example' }
      },
      {
        id: 'e-102-b',
        observation: bi(
          'Richiesta di cambio IBAN con scadenza di un’ora.',
          'Request to change the IBAN with a one-hour deadline.'
        ),
        limit: bi('L’urgenza è un indizio, non una prova di frode.', 'Urgency is a lead, not proof of fraud.')
      },
      {
        id: 'e-102-c',
        observation: bi(
          'Il testo chiede di rispondere al messaggio invece di usare il canale noto.',
          'The text asks to reply to the message instead of using the known channel.'
        ),
        limit: bi('Non identifica l’autore.', 'It does not identify the author.')
      },
      {
        id: 'e-102-d',
        observation: bi(
          'Il proxy registra accessi consentiti a vend0r-pay.example da 2 utenti nelle ultime ore.',
          'The proxy logs allowed visits to vend0r-pay.example by 2 users in the last hours.'
        ),
        limit: bi(
          'Una visita non prova che siano state inserite credenziali o che l’account sia compromesso.',
          'A visit does not prove credentials were entered or that the account is compromised.'
        ),
        ioc: { type: 'domain', value: 'vend0r-pay.example' }
      },
      {
        id: 'e-102-e',
        observation: bi(
          'Il dominio vend0r-pay.example risulta registrato da 4 giorni e non è nello snapshot locale.',
          'The domain vend0r-pay.example was registered 4 days ago and is not in the local snapshot.'
        ),
        limit: bi(
          'Un dominio recente è un indizio, non una prova; l’assenza dallo snapshot non lo rende sicuro.',
          'A recent domain is a lead, not proof; absence from the snapshot does not make it safe.'
        )
      },
      {
        id: 'e-102-f',
        observation: bi(
          'DMARC risulta «fail» per vendor.example, con policy «none»: il messaggio è stato consegnato comunque.',
          'DMARC is “fail” for vendor.example, with policy “none”: the message was delivered anyway.'
        ),
        limit: bi(
          'Un fail indica che il messaggio non è allineato al dominio, ma da solo non dice chi l’abbia inviato.',
          'A fail shows the message is not aligned with the domain, but alone it does not say who sent it.'
        )
      }
    ],
    indicator: 'vend0r-pay.example',
    intelEvidence: { 'vend0r-pay.example': 'e-102-e' },
    trace: [
      { label: bi('Return-Path', 'Return-Path'), value: 'bounce@vend0r-pay.example' },
      { label: bi('Mittente (From)', 'From'), value: 'billing@vendor.example' },
      { label: bi('Reply-To', 'Reply-To'), value: 'billing@vend0r-pay.example', evidence: 'e-102-a' },
      {
        label: bi('SPF / DKIM / DMARC', 'SPF / DKIM / DMARC'),
        value: 'softfail / none / fail (policy: none)',
        evidence: 'e-102-f'
      },
      {
        label: bi('Richiesta nel testo', 'Request in the body'),
        value: 'IBAN change, confirm within one hour',
        evidence: 'e-102-b'
      },
      { label: bi('Istruzione di risposta', 'Reply instruction'), value: 'reply to this message', evidence: 'e-102-c' },
      { label: bi('Destinatari consegnati', 'Delivered recipients'), value: '4' }
    ],
    directory: {
      contact: 'vendor-contact.example',
      confirms: false,
      result: bi(
        'Il contatto in rubrica NON conosce alcun cambio di coordinate.',
        'The address-book contact does NOT know of any change of details.'
      )
    },
    expected: { verdict: 'suspicious', minEvidence: 2, needsVerification: true, maxConfidence: 'high' },
    debrief: bi(
      'Il percorso corretto è «sospetto» con segnalazione e escalation: due evidenze e una smentita indipendente giustificano confidenza alta, senza pagare.',
      'The right path is “suspicious” with a report and escalation: two pieces of evidence and an independent denial justify high confidence, without paying.'
    )
  },
  {
    id: 'T-103',
    assignee: 'analyst-a',
    priority: 'medium',
    priorityReason: bi(
      'Messaggio breve con un solo elemento anomalo e contesto mancante: priorità media finché mancano dati.',
      'Short message with one anomalous element and missing context: medium priority until data is available.'
    ),
    from: 'hr-notice@staff.example',
    replyTo: '',
    subject: bi('Aggiornamento sede', 'Office update'),
    body: bi(
      'Controlla la nuova pianificazione delle sedi nel portale interno.',
      'Check the new office schedule in the internal portal.'
    ),
    evidence: [
      {
        id: 'e-103-a',
        observation: bi(
          'Il link punta a un host non presente nell’elenco dei portali interni noti.',
          'The link points to a host not on the list of known internal portals.'
        ),
        limit: bi('L’elenco potrebbe essere incompleto.', 'The list may be incomplete.'),
        ioc: { type: 'domain', value: 'portal-hr.example' }
      },
      {
        id: 'e-103-b',
        observation: bi(
          'Le intestazioni complete non sono disponibili in questo ticket.',
          'The full headers are not available in this ticket.'
        ),
        limit: bi(
          'Senza intestazioni non si valuta l’autenticazione.',
          'Without headers authentication cannot be assessed.'
        )
      }
    ],
    indicator: 'portal-hr.example',
    intelEvidence: {},
    trace: [
      { label: bi('Mittente (From)', 'From'), value: 'hr-notice@staff.example' },
      { label: bi('Reply-To', 'Reply-To'), value: '—' },
      { label: bi('SPF / DKIM / DMARC', 'SPF / DKIM / DMARC'), value: 'n/a' },
      { label: bi('Intestazioni complete', 'Full headers'), value: 'not available', evidence: 'e-103-b' },
      { label: bi('Collegamento nel testo', 'Link in the body'), value: 'portal-hr.example', evidence: 'e-103-a' },
      { label: bi('Destinatari consegnati', 'Delivered recipients'), value: '1' }
    ],
    directory: {
      contact: 'hr-desk.example',
      confirms: null,
      result: bi(
        'Nessuna risposta dalla rubrica: il contatto non è raggiungibile in questa simulazione.',
        'No answer from the address book: the contact is unreachable in this simulation.'
      )
    },
    expected: { verdict: 'insufficient', minEvidence: 1, needsVerification: false, maxConfidence: 'low' },
    debrief: bi(
      'Il percorso corretto è «dati insufficienti» con confidenza bassa e lacune dichiarate: né accusa né rassicurazione.',
      'The right path is “insufficient data” with low confidence and declared gaps: neither an accusation nor reassurance.'
    )
  }
];

/** Simulated response actions: the consequence is text only, nothing is blocked or purged anywhere. */
export const SOC_RESPONSES: Record<ResponseAction, { label: Localized; consequence: Localized }> = {
  'block-domain': {
    label: bi('Blocca il dominio sul gateway e sul proxy', 'Block the domain on the gateway and proxy'),
    consequence: bi(
      'Simulazione: le nuove visite al dominio vengono bloccate. Se il dominio fosse legittimo, bloccarlo interromperebbe un servizio reale.',
      'Simulation: new visits to the domain are blocked. If the domain were legitimate, blocking it would interrupt a real service.'
    )
  },
  'purge-mail': {
    label: bi('Rimuovi il messaggio da tutte le caselle', 'Purge the message from all mailboxes'),
    consequence: bi(
      'Simulazione: il messaggio sparisce dalle caselle dei destinatari. Non annulla gli accessi già avvenuti.',
      'Simulation: the message disappears from recipients’ mailboxes. It does not undo visits that already happened.'
    )
  },
  'notify-users': {
    label: bi('Avvisa i destinatari', 'Notify the recipients'),
    consequence: bi(
      'Simulazione: i destinatari ricevono un avviso con le istruzioni per segnalare. Un avviso errato genera confusione.',
      'Simulation: recipients receive a notice with reporting instructions. A mistaken notice causes confusion.'
    )
  }
};

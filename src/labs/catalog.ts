import { bi as b, type Localized, type Language } from '../types';
import { getDomain } from 'tldts';
import { identifyTrustBoundary } from '../lib/trustModel';
import { analyze } from '../lib/scoring';
import { readContent } from '../worker/html';
import { reportText, DEFAULT_REDACTION } from '../report';
import { lookupIndicator, IOC_SNAPSHOT, STALE_AFTER_DAYS } from '../lib/iocSnapshot';

export type Lang = Language;
export type Text = Localized;
export interface LabCase {
  id: string;
  title: Text;
  kind: 'legitimate' | 'dangerous' | 'ambiguous';
  level: 'basic' | 'advanced';
  input: string;
  meaning: Text;
  limit: Text;
  action: Text;
}
export interface Lab {
  id: string;
  title: Text;
  parameter: Text;
  options: Text[];
  cases: LabCase[];
  guide: {
    goal: Text;
    basic: Text;
    mistakes: Text;
    advanced: Text;
    edge: Text;
    checklist: Text[];
    glossary: { term: Text; definition: Text }[];
  };
}

const ingress = 'Received: from sender.example by mx.team.example';
const auth = 'Authentication-Results: mx.team.example; dmarc=pass header.from=sender.example';
const queue = 'team@desk.example';
const address = (host: string) => 'https://' + host;
const anchor = (label: string, host: string) => '<a href="' + address(host) + '">' + label + '</a>';

/** Synthetic payment-request fields in a fixed, language-neutral layout (see `runLab`). */
function becInput(displayName: string, from: string, replyTo: string, subject: string, body: string) {
  return [
    'Display-Name: ' + displayName,
    'From: ' + from,
    'Reply-To: ' + replyTo,
    'Subject: ' + subject,
    'Body: ' + body
  ].join('\n');
}

export const labs: Lab[] = [
  {
    id: 'trust',
    title: b('Attribuire un risultato di autenticazione', 'Attribute an authentication result'),
    parameter: b('Ricevente di riferimento', 'Reference receiver'),
    options: [b('mx.team.example', 'mx.team.example'), b('relay.team.example', 'relay.team.example')],
    cases: [
      {
        id: 'ingress',
        title: b('Ingresso documentato', 'Documented ingress'),
        kind: 'legitimate',
        level: 'basic',
        input: auth + '\n' + ingress,
        meaning: b(
          'Con mx.team.example come riferimento, il servizio e la posizione della riga sono coerenti con il ricevente.',
          'With mx.team.example as the reference, the service and header position match the receiver.'
        ),
        limit: b(
          'Un pass riportato non identifica la persona che ha scritto il messaggio.',
          'A reported pass cannot identify the person who wrote the message.'
        ),
        action: b(
          'Confronta il dominio valutato con il dominio atteso per questa comunicazione.',
          'Compare the evaluated domain with the one expected for this exchange.'
        )
      },
      {
        id: 'copied',
        title: b('Risultato sotto il confine', 'Result below the boundary'),
        kind: 'dangerous',
        level: 'advanced',
        input: ingress + '\n' + auth,
        meaning: b(
          'Il risultato compare sotto il punto di ingresso. Anche se nomina il ricevente, la sua provenienza resta indimostrata.',
          'The result appears below the ingress point. Naming the receiver does not establish provenance.'
        ),
        limit: b(
          'Una riga non attribuita non dimostra né falsificazione né un fallimento DMARC.',
          'An unattributed field proves neither forgery nor DMARC failure.'
        ),
        action: b(
          'Richiedi la copia originale al destinatario e verifica il risultato con il suo amministratore.',
          'Request the original from the recipient and check the result with their administrator.'
        )
      },
      {
        id: 'partial',
        title: b('Traccia incompleta', 'Incomplete trace'),
        kind: 'ambiguous',
        level: 'advanced',
        input: auth,
        meaning: b(
          'Manca il campo Received necessario a delimitare l’ingresso.',
          'The Received field needed to locate ingress is missing.'
        ),
        limit: b(
          'L’assenza di prove attribuibili non stabilisce se la verifica sia mai avvenuta.',
          'Missing attributable evidence does not establish whether a check occurred.'
        ),
        action: b(
          'Recupera le intestazioni complete prima di usare questa osservazione per il triage.',
          'Obtain the complete headers before using this observation for triage.'
        )
      }
    ],
    guide: {
      goal: b(
        'Stabilire chi ha registrato un esito prima di interpretare pass o fail.',
        'Establish who recorded a result before interpreting pass or fail.'
      ),
      basic: b(
        'Serve una copia con le intestazioni originali e il nome del server ricevente noto al destinatario. Leggi dall’alto, seleziona quel server e confronta la posizione di Authentication-Results rispetto a Received. Cambia il riferimento e osserva cosa perde attribuzione.',
        'Start with the original headers and the receiving server known to the recipient. Read from the top, select that server and compare Authentication-Results with Received. Change the reference and see what loses attribution.'
      ),
      mistakes: b(
        'Scambiare un nome familiare o la parola pass per una prova di identità personale.',
        'Treating a familiar name or the word pass as proof of personal identity.'
      ),
      advanced: b(
        'identifyTrustBoundary parte dal primo Received, segue i passaggi contigui del ricevente e cerca il suo ingresso da un altro host. In modalità esplicita confronta il nome host esatto e attribuisce solo i risultati sovrastanti con authserv-id corrispondente. Non ricalcola firme. RFC 8601 descrive Authentication-Results e il suo ambito di fiducia.',
        'identifyTrustBoundary starts at the top Received, follows contiguous receiver hops and locates ingress from another host. Explicit selection uses exact host matching and attributes only records above ingress with a matching authserv-id. It does not recompute signatures. RFC 8601 describes Authentication-Results and its trust boundary.'
      ),
      edge: b(
        'Con una traccia troncata o un ricevente errato, anche un risultato genuino può restare senza attribuzione.',
        'A truncated trace or the wrong receiver can leave even a genuine result unattributed.'
      ),
      checklist: [
        b(
          'Prima: ottieni l’originale e conferma il ricevente.',
          'Before: obtain the original and confirm the receiver.'
        ),
        b(
          'Durante: confronta servizio, posizione e dominio valutato.',
          'During: compare service, position and evaluated domain.'
        ),
        b(
          'Dopo: annota le prove mancanti e verifica la richiesta per un altro canale.',
          'After: document missing evidence and verify the request through another channel.'
        )
      ],
      glossary: [
        {
          term: b('authserv-id', 'authserv-id'),
          definition: b(
            'Identificatore del servizio che dichiara di aver eseguito i controlli.',
            'Identifier of the service claiming to have performed the checks.'
          )
        },
        {
          term: b('Confine di fiducia', 'Trust boundary'),
          definition: b(
            'Punto di ingresso nel sistema ricevente usato per attribuire le osservazioni.',
            'Ingress into the receiving system used to attribute observations.'
          )
        }
      ]
    }
  },
  {
    id: 'links',
    title: b('Ispezionare un collegamento', 'Inspect a link'),
    parameter: b('Vista del collegamento', 'Link view'),
    options: [b('Etichetta e host', 'Label and host'), b('Destinazione e host annidato', 'Target and nested host')],
    cases: [
      {
        id: 'matching',
        title: b('Portale atteso', 'Expected portal'),
        kind: 'legitimate',
        level: 'basic',
        input: anchor('portal.team.example', 'portal.team.example'),
        meaning: b(
          'Il nome visibile coincide con il nome host analizzato.',
          'The displayed name matches the parsed hostname.'
        ),
        limit: b(
          'La concordanza non prova che il sito sia autorizzato o integro.',
          'A match does not establish that the site is authorized or uncompromised.'
        ),
        action: b(
          'Per accedere, usa il segnalibro aziendale già verificato.',
          'Use the previously verified company bookmark to sign in.'
        )
      },
      {
        id: 'different',
        title: b('Portale con un altro host', 'Portal pointing elsewhere'),
        kind: 'dangerous',
        level: 'basic',
        input: anchor('portal.team.example', 'collect.example'),
        meaning: b(
          'Il nome presentato all’utente e l’host della destinazione sono diversi.',
          'The name presented to the user differs from the target host.'
        ),
        limit: b(
          'Il solo confronto non identifica il proprietario o il contenuto della pagina.',
          'The comparison alone cannot establish page ownership or content.'
        ),
        action: b(
          'Conserva i due nomi come evidenza e verifica il portale tramite una fonte indipendente.',
          'Record both names as evidence and verify the portal through an independent source.'
        )
      },
      {
        id: 'relay',
        title: b('Servizio di inoltro', 'Forwarding service'),
        kind: 'ambiguous',
        level: 'advanced',
        input: anchor('relay.example', 'relay.example/?url=https%3A%2F%2Fportal.team.example'),
        meaning: b(
          'Il parametro contiene un secondo host. Potrebbe essere una destinazione di inoltro.',
          'The parameter contains a second host that could be a forwarding destination.'
        ),
        limit: b(
          'L’analisi statica non segue redirect e non stabilisce quale pagina verrebbe servita.',
          'Static inspection follows no redirects and cannot establish which page would be served.'
        ),
        action: b(
          'Controlla se il servizio è previsto e raggiungi il portale dal percorso noto.',
          'Check whether the forwarding service is expected and reach the portal via the known route.'
        )
      }
    ],
    guide: {
      goal: b(
        'Distinguere testo presentato, destinazione dichiarata e comportamento sconosciuto.',
        'Distinguish displayed text, declared destination and unknown behaviour.'
      ),
      basic: b(
        'Inizia dall’ancora HTML del caso. La prima vista affianca il testo fra i tag e l’host estratto da href; la seconda mostra la destinazione completa. Il parser legge la stringa senza visitarla.',
        'Start with the HTML anchor. The first view compares the text between the tags with the host extracted from href. The second shows the complete target. The parser reads the string without visiting it.'
      ),
      mistakes: b(
        'Fidarsi del testo del pulsante o scambiare HTTPS per un giudizio sul contenuto.',
        'Trusting button text or treating HTTPS as a verdict on content.'
      ),
      advanced: b(
        'readContent analizza gli attributi delle ancore. Quando l’etichetta è interpretabile come host o URL, confronta i nomi host e registra mismatch. L’estrazione può anche riconoscere una destinazione annidata nei parametri.',
        'readContent parses anchor attributes. When a label can be read as a host or URL, it compares hostnames and records mismatch. Extraction can also identify a nested destination in parameters.'
      ),
      edge: b(
        'Un’etichetta generica non offre un host da confrontare. Un redirect lato server può non lasciare alcuna traccia nella stringa.',
        'A generic label offers no hostname for comparison. A server-side redirect may leave no trace in the string.'
      ),
      checklist: [
        b('Prima: conserva la sorgente del collegamento.', 'Before: retain the link source.'),
        b('Durante: confronta etichetta, host e parametri.', 'During: compare label, hostname and parameters.'),
        b(
          'Dopo: separa gli host osservati dalle destinazioni ipotizzate.',
          'After: distinguish observed hosts from hypothetical destinations.'
        )
      ],
      glossary: [
        {
          term: b('Host', 'Host'),
          definition: b(
            'Nome della macchina indicata nella parte autorità di un URL.',
            'Machine name in the authority component of a URL.'
          )
        },
        {
          term: b('href', 'href'),
          definition: b(
            'Attributo HTML che specifica la destinazione dichiarata dell’ancora.',
            'HTML attribute specifying the declared anchor destination.'
          )
        }
      ]
    }
  },
  {
    id: 'dns',
    title: b('Consultare una fotografia DNS', 'Inspect a DNS snapshot'),
    parameter: b('Record da osservare', 'Record to inspect'),
    options: [b('SPF', 'SPF'), b('DMARC', 'DMARC')],
    cases: [
      {
        id: 'published',
        title: b('Policy pubblicata', 'Published policy'),
        kind: 'legitimate',
        level: 'basic',
        input: 'team.example',
        meaning: b(
          'La fotografia sintetica contiene una dichiarazione per il dominio interrogato.',
          'The synthetic snapshot contains a declaration for the queried domain.'
        ),
        limit: b(
          'Una policy pubblicata non prova che una singola email abbia superato il controllo.',
          'A published policy does not prove that an individual message passed the check.'
        ),
        action: b(
          'Per valutare una mail, confronta il dominio con i risultati attribuibili al ricevente.',
          'To assess a message, compare its domain with results attributable to the receiver.'
        )
      },
      {
        id: 'permissive',
        title: b('Configurazione permissiva', 'Permissive configuration'),
        kind: 'dangerous',
        level: 'advanced',
        input: 'pilot.example',
        meaning: b(
          'SPF termina con +all, che permette qualsiasi IP. DMARC p=none richiede monitoraggio, senza chiedere quarantena o rifiuto.',
          'SPF ends in +all, permitting every IP. DMARC p=none requests monitoring without requesting quarantine or rejection.'
        ),
        limit: b(
          'Questa configurazione non stabilisce che una mail specifica sia fraudolenta.',
          'This configuration does not establish that a specific message is fraudulent.'
        ),
        action: b(
          'Raccogli il contesto della configurazione e verifica l’eventuale eccezione con chi gestisce il dominio.',
          'Gather configuration context and verify any exception with the domain administrator.'
        )
      },
      {
        id: 'unavailable',
        title: b('Osservazione incompleta', 'Incomplete observation'),
        kind: 'ambiguous',
        level: 'advanced',
        input: 'branch.example',
        meaning: b(
          'Il campione distingue un errore di disponibilità da una risposta senza valori pertinenti.',
          'The sample distinguishes unavailability from a response without relevant values.'
        ),
        limit: b(
          'Un errore non dimostra l’assenza del record. Una risposta vuota non descrive tutta la zona.',
          'An error does not prove record absence. An empty response cannot describe the entire zone.'
        ),
        action: b(
          'Annota nome, tipo e stato. In un’indagine autorizzata chiedi una misura indipendente e datata.',
          'Record the name, type and status. In an authorized investigation request an independent, timestamped observation.'
        )
      }
    ],
    guide: {
      goal: b(
        'Leggere un record come osservazione circoscritta a un nome, a un tipo e a un momento.',
        'Read a record as an observation scoped to a name, type and time.'
      ),
      basic: b(
        'Seleziona un dominio del campione. SPF descrive i mittenti autorizzati per un’identità di invio, DMARC la policy per il dominio del mittente visibile. Alterna i due tipi e leggi prima lo stato, poi il valore. Il laboratorio usa solo risposte registrate nel catalogo.',
        'Select a fixture domain. SPF describes permitted senders for a sending identity, DMARC the policy for the visible sender domain. Switch between them and read the status before the value. The lab uses only responses stored in its catalogue.'
      ),
      mistakes: b(
        'Confondere la configurazione del dominio con il risultato di autenticazione di una mail.',
        'Confusing a domain configuration with the authentication result of one message.'
      ),
      advanced: b(
        'lookupDomain consulta TXT al dominio per SPF e al nome con prefisso _dmarc per DMARC. Filtra i valori pertinenti e distingue found, empty, nxdomain e unavailable. Il pannello riproduce questa struttura in memoria senza usare il resolver reale. RFC 7208 descrive il controllo SPF e i qualificatori come +all e -all.',
        'lookupDomain queries TXT at the domain for SPF and at the _dmarc-prefixed name for DMARC. It filters relevant values and distinguishes found, empty, nxdomain and unavailable. This panel models that structure in memory without using the real resolver. RFC 7208 describes the SPF check and qualifiers such as +all and -all.'
      ),
      edge: b(
        'La configurazione osservata dopo la consegna può essere successiva al messaggio. Neppure una risposta positiva ricostruisce la decisione storica del ricevente.',
        'A configuration observed after delivery may postdate the message. Even a positive response cannot reconstruct the receiver’s historical decision.'
      ),
      checklist: [
        b('Prima: individua il dominio rilevante.', 'Before: identify the relevant domain.'),
        b(
          'Durante: registra nome, tipo, stato e valore insieme.',
          'During: record name, type, status and value together.'
        ),
        b(
          'Dopo: separa la fotografia DNS dalle prove relative al messaggio.',
          'After: keep the DNS snapshot separate from message evidence.'
        )
      ],
      glossary: [
        {
          term: b('TXT', 'TXT'),
          definition: b(
            'Tipo di record DNS che contiene stringhe di testo.',
            'DNS record type containing text strings.'
          )
        },
        {
          term: b('DMARC', 'DMARC'),
          definition: b(
            'Meccanismo che lega l’autenticazione all’allineamento con il dominio From e pubblica una policy.',
            'Mechanism linking authentication to alignment with the From domain and publishing a policy.'
          )
        }
      ]
    }
  },
  {
    id: 'report',
    title: b('Preparare un estratto condivisibile', 'Prepare a shareable extract'),
    parameter: b('Profilo di anteprima', 'Preview profile'),
    options: [
      b('Indicatori con query oscurata', 'Indicators with query redaction'),
      b('Indicatori con query visibile', 'Indicators with query visible'),
      b('Identità con destinatario oscurato', 'Identity with recipient redaction')
    ],
    cases: [
      {
        id: 'minimal',
        title: b('Indicatore minimo', 'Minimal indicator'),
        kind: 'legitimate',
        level: 'basic',
        input: address('portal.example/help'),
        meaning: b(
          'Il percorso è utile per correlare segnalazioni e il campione non contiene parametri di query.',
          'The path helps correlate reports and the fixture contains no query parameters.'
        ),
        limit: b(
          'Un indicatore condivisibile non dimostra da solo che il sito sia dannoso.',
          'A shareable indicator alone does not establish that a site is malicious.'
        ),
        action: b(
          'Condividi solo i campi necessari alla domanda del destinatario.',
          'Share only the fields needed to answer the recipient’s question.'
        )
      },
      {
        id: 'token',
        title: b('Token nella query', 'Token in query'),
        kind: 'dangerous',
        level: 'basic',
        input: address('portal.example/review?token=sample'),
        meaning: b(
          'Disattivare l’oscuramento conserva il valore sintetico del token nell’estratto.',
          'Disabling redaction preserves the synthetic token value in the extract.'
        ),
        limit: b(
          'Rendere il collegamento inerte non rimuove il contenuto della query.',
          'Defanging the link does not remove its query contents.'
        ),
        action: b(
          'Ripristina l’oscuramento della query e controlla l’anteprima prima della condivisione.',
          'Restore query redaction and inspect the preview before sharing.'
        )
      },
      {
        id: 'path',
        title: b('Identificatore nel percorso', 'Identifier in the path'),
        kind: 'ambiguous',
        level: 'advanced',
        input: address('portal.example/ticket/SAMPLE-42?view=short'),
        meaning: b(
          'L’identificatore sintetico nel percorso sopravvive all’oscuramento della query.',
          'The synthetic identifier in the path survives query redaction.'
        ),
        limit: b(
          'La presenza di una maschera non garantisce anonimato per gli altri campi.',
          'A mask does not guarantee anonymity for the other fields.'
        ),
        action: b(
          'Verifica se il numero pratica serve al destinatario. In caso contrario ometti il campo dal materiale condiviso.',
          'Check whether the recipient needs the ticket number. Otherwise omit the field from the material shared.'
        )
      }
    ],
    guide: {
      goal: b(
        'Ridurre i dati condivisi mantenendo le evidenze necessarie alla verifica.',
        'Reduce shared data while retaining the evidence needed for verification.'
      ),
      basic: b(
        'Parti dallo scopo e dal destinatario del rapporto. Confronta la stessa fonte con query oscurata e visibile. Il terzo profilo mostra soltanto i campi identità dell’estratto. Tutte le anteprime restano nella pagina.',
        'Start with the purpose and audience of the report. Compare the same source with query redaction on and off. The third profile shows only the extract’s identity fields. All previews stay on the page.'
      ),
      mistakes: b(
        'Pensare che rendere un link non cliccabile elimini i dati contenuti nel suo testo.',
        'Assuming an inert link removes data contained in its text.'
      ),
      advanced: b(
        'reportText seleziona identità, traccia e indicatori, applica le opzioni di oscuramento e rende inerti gli URL. Il laboratorio mostra l’estratto dei campi selezionati. Nel progetto iocJson esporta anche dati strutturati, ma questi profili illustrano il formato testuale.',
        'reportText selects identity, trace and indicators, applies redaction options and defangs URLs. The lab shows an extract of the selected fields. The project also exports structured data with iocJson, while these profiles illustrate text output.'
      ),
      edge: b(
        'Un identificatore nel percorso o nell’oggetto può restare leggibile. L’oscuramento dei destinatari usa valori riconosciuti nelle intestazioni.',
        'An identifier in a path or subject may remain legible. Recipient redaction uses values recognized in the headers.'
      ),
      checklist: [
        b('Prima: stabilisci scopo e destinatario.', 'Before: establish purpose and audience.'),
        b(
          'Durante: ispeziona percorsi, query e identità residue.',
          'During: inspect paths, queries and remaining identities.'
        ),
        b(
          'Dopo: conserva l’originale separatamente e condividi il minimo necessario.',
          'After: keep the original separate and share the minimum necessary.'
        )
      ],
      glossary: [
        {
          term: b('Oscuramento', 'Redaction'),
          definition: b('Rimozione o mascheramento di valori selezionati.', 'Removal or masking of selected values.')
        },
        {
          term: b('Defanging', 'Defanging'),
          definition: b(
            'Trasformazione testuale di un indicatore per ridurre il rischio di apertura accidentale.',
            'Text transformation of an indicator to reduce accidental activation.'
          )
        }
      ]
    }
  },
  {
    id: 'bec',
    title: b('Verificare una richiesta di pagamento', 'Verify a payment request'),
    parameter: b('Vista di analisi', 'Analysis view'),
    options: [b('Identità del mittente', 'Sender identity'), b('Segnali del motore', 'Engine signals')],
    cases: [
      {
        id: 'settled-invoice',
        title: b('Conferma di incasso', 'Settlement confirmation'),
        kind: 'legitimate',
        level: 'basic',
        input: becInput(
          'Amministrazione Rossi Forniture',
          'amministrazione@supplier.example',
          'amministrazione@supplier.example',
          'Fattura 2026-014 saldata',
          'Confermiamo l’incasso della fattura 2026-014. Nessuna azione richiesta.'
        ),
        meaning: b(
          'Mittente, indirizzo di risposta e nome visualizzato sono coerenti e il testo non chiede di agire sul pagamento.',
          'Sender, reply address and display name are consistent and the text asks for no action on a payment.'
        ),
        limit: b(
          'Un messaggio coerente non dimostra che la casella non sia compromessa: l’identità reale non si legge dal testo.',
          'A consistent message does not prove the mailbox is uncompromised: the real identity cannot be read from the text.'
        ),
        action: b(
          'Nessuna azione sul pagamento. Registra la conferma come di consueto.',
          'No action on the payment. File the confirmation as usual.'
        )
      },
      {
        id: 'spoofed-iban-change',
        title: b('Cambio IBAN con risposta deviata', 'IBAN change with diverted reply'),
        kind: 'dangerous',
        level: 'basic',
        input: becInput(
          'amministrazione@supplier.example',
          'pagamenti@supplier-billing.example',
          'ufficio@billing-desk.example',
          'URGENTE: nuove coordinate bancarie',
          'Da oggi accredita le fatture sul conto IT00 X000 0000 0000 0000 0000 000 (IBAN fittizio). Conferma subito.'
        ),
        meaning: b(
          'Il nome visualizzato richiama un indirizzo di un altro dominio, la risposta va a un terzo dominio e il testo spinge a pagare subito su un nuovo conto.',
          'The display name quotes an address from another domain, the reply goes to a third domain and the text pushes an immediate payment to a new account.'
        ),
        limit: b(
          'I segnali indicano una richiesta da non eseguire senza verifica, non provano chi l’abbia scritta.',
          'The signals mean the request must not be acted on without verification; they do not prove who wrote it.'
        ),
        action: b(
          'Non rispondere e non pagare. Contatta il fornitore con un recapito già in tuo possesso e segnala il messaggio.',
          'Do not reply or pay. Contact the supplier on a contact you already hold and report the message.'
        )
      },
      {
        id: 'new-iban-no-signals',
        title: b('Cambio IBAN senza segnali evidenti', 'IBAN change without obvious signals'),
        kind: 'ambiguous',
        level: 'advanced',
        input: becInput(
          'Amministrazione Rossi Forniture',
          'amministrazione@supplier.example',
          'amministrazione@supplier.example',
          'Aggiornamento coordinate bancarie',
          'Dal prossimo trimestre il conto di accredito cambia: IT00 X000 0000 0000 0000 0000 000 (IBAN fittizio).'
        ),
        meaning: b(
          'Il motore non rileva segnali sull’identità, ma la richiesta modifica dove va il denaro: è il caso tipico in cui l’assenza di segnali non basta.',
          'The engine finds no identity signals, yet the request changes where money goes: the typical case where no signals is not enough.'
        ),
        limit: b(
          'Una casella legittima compromessa produrrebbe lo stesso quadro. Il testo non permette di distinguere.',
          'A compromised legitimate mailbox would give the same picture. The text cannot tell them apart.'
        ),
        action: b(
          'Verifica la variazione con un secondo canale già noto (telefono dal contratto) e applica la regola dei due approvatori prima di modificare l’anagrafica.',
          'Verify the change through a second, already-known channel (phone number from the contract) and apply the two-approver rule before editing the vendor record.'
        )
      }
    ],
    guide: {
      goal: b(
        'Decidere se una richiesta di pagamento o di cambio IBAN può essere eseguita, separando ciò che il messaggio mostra da ciò che va verificato fuori banda.',
        'Decide whether a payment or IBAN-change request can be acted on, separating what the message shows from what must be verified out of band.'
      ),
      basic: b(
        'Confronta nome visualizzato, indirizzo mittente e indirizzo di risposta: devono appartenere alla stessa organizzazione. Poi guarda cosa chiede il testo: un cambio di conto o un tono urgente richiedono sempre una verifica indipendente. Le due viste mostrano prima l’identità, poi i segnali del motore.',
        'Compare display name, sender address and reply address: they must belong to the same organisation. Then look at what the text asks: an account change or an urgent tone always calls for independent verification. The two views show the identity first, then the engine signals.'
      ),
      mistakes: b(
        'Considerare sicuro un messaggio senza segnali. Nelle frodi sui pagamenti la richiesta può arrivare da una casella reale compromessa.',
        'Treating a message with no signals as safe. In payment fraud the request can come from a real compromised mailbox.'
      ),
      advanced: b(
        'Il motore applica le regole di identità e di urgenza già presenti nell’analizzatore (risposta su dominio diverso, indirizzo citato nel nome visualizzato, linguaggio urgente). Non conosce il contesto dell’organizzazione: l’elenco dei fornitori e le coordinate bancarie note restano il riferimento.',
        'The engine applies the identity and urgency rules already in the analyzer (reply to another domain, address quoted in the display name, urgent language). It does not know the organisation’s context: the vendor list and known bank details remain the reference.'
      ),
      edge: b(
        'Un fornitore reale può chiedere di cambiare IBAN: il rischio sta nella procedura, non nel messaggio. Una risposta verso un dominio diverso può anche essere un servizio di fatturazione legittimo.',
        'A real supplier can ask to change an IBAN: the risk lies in the procedure, not the message. A reply to a different domain can also be a legitimate invoicing service.'
      ),
      checklist: [
        b(
          'Prima: tieni un elenco di recapiti e coordinate bancarie verificate.',
          'Before: keep a list of verified contacts and bank details.'
        ),
        b(
          'Durante: confronta identità e testo, e non usare i recapiti scritti nel messaggio.',
          'During: compare identity and text, and do not use the contact details written in the message.'
        ),
        b(
          'Dopo: richiedi una seconda approvazione e conferma con un canale già noto prima di modificare l’anagrafica.',
          'After: require a second approval and confirm over an already-known channel before editing the vendor record.'
        )
      ],
      glossary: [
        {
          term: b('BEC', 'BEC'),
          definition: b(
            'Business Email Compromise: frode che usa l’email per deviare pagamenti o dati aziendali.',
            'Business Email Compromise: fraud that uses email to divert payments or business data.'
          )
        },
        {
          term: b('Verifica fuori banda', 'Out-of-band verification'),
          definition: b(
            'Conferma tramite un canale diverso da quello della richiesta, con un recapito già noto.',
            'Confirmation through a channel other than the request, using an already-known contact.'
          )
        }
      ]
    }
  },
  {
    id: 'ioc',
    title: b('Confrontare un indicatore con uno snapshot locale', 'Compare an indicator with a local snapshot'),
    parameter: b('Vista dei risultati', 'Result view'),
    options: [b('Corrispondenza', 'Match'), b('Provenienza ed età', 'Provenance and age')],
    cases: [
      {
        id: 'listed-recent',
        title: b('Dominio segnalato di recente', 'Recently reported domain'),
        kind: 'dangerous',
        level: 'basic',
        input: 'login-secure.badhost.example',
        meaning: b(
          'Lo snapshot contiene una segnalazione recente e ad alta confidenza: è un indizio forte da affiancare agli altri elementi del messaggio.',
          'The snapshot holds a recent, high-confidence report: a strong lead to weigh next to the other elements of the message.'
        ),
        limit: b(
          'Un indicatore è un indizio, non la prova che questo messaggio sia fraudolento, e la reputazione non è un verdetto.',
          'An indicator is a lead, not proof that this message is fraudulent, and reputation is not a verdict.'
        ),
        action: b(
          'Non aprire il collegamento, segnala il messaggio e conserva l’indicatore nel ticket con fonte e data.',
          'Do not open the link, report the message and keep the indicator in the ticket with its source and date.'
        )
      },
      {
        id: 'allowlisted',
        title: b('Dominio in elenco di servizi noti', 'Domain on a known-services list'),
        kind: 'legitimate',
        level: 'basic',
        input: 'cdn.shared-host.example',
        meaning: b(
          'Lo snapshot lo classifica come servizio condiviso noto: ospitare contenuti non rende sospetto il messaggio.',
          'The snapshot lists it as a known shared service: hosting content does not make the message suspicious.'
        ),
        limit: b(
          'Un servizio noto può ospitare anche contenuti dannosi, quindi l’elenco non dimostra che il messaggio sia autentico.',
          'A known service can also host harmful content, so the list does not prove the message is genuine.'
        ),
        action: b(
          'Valuta gli altri elementi (mittente, richiesta, contesto) prima di concludere.',
          'Weigh the other elements (sender, request, context) before concluding.'
        )
      },
      {
        id: 'not-listed',
        title: b('Dominio assente dallo snapshot', 'Domain absent from the snapshot'),
        kind: 'ambiguous',
        level: 'advanced',
        input: 'invoice-update.newhost.example',
        meaning: b(
          'Nessuna corrispondenza: lo snapshot non conosce questo dominio, che potrebbe essere nuovo o semplicemente non coperto.',
          'No match: the snapshot does not know this domain, which may be new or simply not covered.'
        ),
        limit: b(
          'L’assenza dallo snapshot non prova che il dominio sia sicuro: dice solo che questa fonte non lo conosce.',
          'Absence from the snapshot does not prove the domain is safe: it only says this source does not know it.'
        ),
        action: b(
          'Procedi con le altre verifiche e con una conferma indipendente; registra la lacuna nel ticket.',
          'Proceed with the other checks and an independent confirmation; record the gap in the ticket.'
        )
      }
    ],
    guide: {
      goal: b(
        'Confrontare un indicatore con uno snapshot locale distinguendo indizio e prova, e leggendo fonte, età e confidenza.',
        'Compare an indicator with a local snapshot, separating lead from proof and reading source, age and confidence.'
      ),
      basic: b(
        'Scegli un caso e osserva prima se c’è una corrispondenza, poi da dove viene e quanto è vecchia. Nessuna ricerca parte: il confronto avviene sullo snapshot incluso nell’app.',
        'Pick a case and first see whether there is a match, then where it comes from and how old it is. No lookup is sent: the comparison runs against the snapshot bundled in the app.'
      ),
      mistakes: b(
        'Trattare una corrispondenza come verdetto, o l’assenza di corrispondenza come garanzia di sicurezza.',
        'Treating a match as a verdict, or no match as a guarantee of safety.'
      ),
      advanced: b(
        'Ogni voce porta fonte, ultima osservazione e confidenza; oltre ' +
          STALE_AFTER_DAYS +
          ' giorni è segnata come datata. Lo snapshot ha versione ' +
          IOC_SNAPSHOT.version +
          ' e copre solo domini e indirizzi IPv4.',
        'Each entry carries source, last observation and confidence; after ' +
          STALE_AFTER_DAYS +
          ' days it is flagged as stale. The snapshot is version ' +
          IOC_SNAPSHOT.version +
          ' and covers only domains and IPv4 addresses.'
      ),
      edge: b(
        'Un’osservazione vecchia o a bassa confidenza può riguardare un’infrastruttura già riassegnata: va pesata, non ignorata.',
        'An old or low-confidence observation can concern infrastructure that has since been reassigned: weigh it, do not ignore it.'
      ),
      checklist: [
        b(
          'Prima: individua l’indicatore e il tipo (dominio o IPv4).',
          'Before: identify the indicator and its type (domain or IPv4).'
        ),
        b(
          'Durante: leggi corrispondenza, fonte, età e confidenza, senza visitare nulla.',
          'During: read match, source, age and confidence, without visiting anything.'
        ),
        b(
          'Dopo: annota nel ticket indizio e lacune, e conferma con un canale indipendente.',
          'After: note the lead and the gaps in the ticket, and confirm through an independent channel.'
        )
      ],
      glossary: [
        {
          term: b('IOC', 'IOC'),
          definition: b(
            'Indicator of Compromise: dato osservabile (dominio, IP, hash) associato a un’attività sospetta.',
            'Indicator of Compromise: an observable (domain, IP, hash) associated with suspicious activity.'
          )
        },
        {
          term: b('Confidenza', 'Confidence'),
          definition: b(
            'Quanto una fonte ritiene affidabile la propria segnalazione, non una probabilità di frode.',
            'How reliable a source considers its own report, not a probability of fraud.'
          )
        }
      ]
    }
  }
];

export function runLab(lab: Lab, item: LabCase, option: number, lang: Lang) {
  if (!lab.cases.includes(item) || !lab.options[option]) throw Error('Invalid lab selection');
  const t = (it: string, en: string) => b(it, en)[lang];
  if (lab.id === 'trust') {
    const headers = item.input.split('\n').map((line) => {
      const i = line.indexOf(':');
      return { key: line.slice(0, i).toLowerCase(), value: line.slice(i + 1).trim() };
    });
    const result = identifyTrustBoundary({ headers }, lab.options[option].en);
    return {
      output: JSON.stringify(
        {
          selectedReceiver: lab.options[option].en,
          trustedAuthServId: result.trustedAuthServId,
          records: result.records.map(({ service, trusted, methods }) => ({ service, trusted, methods }))
        },
        null,
        2
      ),
      observation: result.hasRecipientAuthResults
        ? t(
            'Il motore attribuisce il risultato al ricevente selezionato.',
            'The engine attributes the result to the selected receiver.'
          )
        : t(
            'Nessun risultato è attribuito al ricevente selezionato.',
            'No result is attributed to the selected receiver.'
          )
    };
  }
  if (lab.id === 'links') {
    const [link] = readContent(item.input, '').links;
    return {
      output: JSON.stringify(
        option === 0
          ? { label: link.label, host: link.host, mismatch: link.mismatch }
          : { target: link.target, nestedHost: link.nestedHost ?? null },
        null,
        2
      ),
      observation:
        option === 0
          ? link.mismatch
            ? t('Gli host mostrati sono diversi.', 'The displayed hosts differ.')
            : t('Il confronto del parser non segnala una discordanza.', 'The parser comparison reports no mismatch.')
          : link.nestedHost
            ? t(
                'Il parser ha estratto anche un secondo host dalla query.',
                'The parser also extracted a second host from the query.'
              )
            : t('Il parser non ha estratto un host annidato.', 'The parser extracted no nested host.')
    };
  }
  if (lab.id === 'dns') {
    const kind = option === 0 ? 'SPF' : 'DMARC';
    const status = item.id === 'unavailable' ? (option === 0 ? 'unavailable' : 'empty') : 'found';
    const value =
      option === 0
        ? item.id === 'published'
          ? 'v=spf1 ip4:192.0.2.10 -all'
          : 'v=spf1 +all'
        : item.id === 'published'
          ? 'v=DMARC1; p=reject'
          : 'v=DMARC1; p=none';
    return {
      output: JSON.stringify(
        {
          name: (option === 0 ? '' : '_dmarc.') + item.input,
          kind,
          status,
          values: status === 'found' ? [value] : [],
          observedAt: '2026-01-15T10:00:00Z'
        },
        null,
        2
      ),
      observation:
        status === 'found'
          ? t(
              'La fotografia contiene un valore per il record selezionato.',
              'The snapshot contains a value for the selected record.'
            )
          : status === 'empty'
            ? t(
                'La risposta sintetica non contiene valori pertinenti.',
                'The synthetic response contains no relevant values.'
              )
            : t('La fotografia registra un errore di disponibilità.', 'The snapshot records an availability error.')
    };
  }
  if (lab.id === 'ioc') {
    const result = lookupIndicator(item.input);
    if (option === 0) {
      return {
        output: JSON.stringify(
          {
            indicator: result.indicator,
            type: result.type,
            snapshotMatch: result.matched,
            isVerdict: result.isVerdict
          },
          null,
          2
        ),
        observation: result.matched
          ? t(
              'C’è una corrispondenza nello snapshot: è un indizio, non un verdetto.',
              'There is a snapshot match: it is a lead, not a verdict.'
            )
          : t(
              'Nessuna corrispondenza: la fonte non conosce l’indicatore, e non è una prova di sicurezza.',
              'No match: the source does not know the indicator, which is not proof of safety.'
            )
      };
    }
    return {
      output: JSON.stringify(
        {
          snapshotVersion: result.snapshotVersion,
          entries: result.entries.map(({ disposition, source, confidence, ageDays, stale }) => ({
            disposition,
            source,
            confidence,
            ageDays,
            stale
          })),
          coverageGap: result.matched ? null : 'indicator not present in this snapshot'
        },
        null,
        2
      ),
      observation: result.matched
        ? result.entries.some((entry) => entry.stale)
          ? t('La segnalazione è datata: pesala con cautela.', 'The report is stale: weigh it with caution.')
          : t(
              'Fonte, età e confidenza sono mostrate accanto alla corrispondenza.',
              'Source, age and confidence are shown next to the match.'
            )
        : t(
            'Non ci sono dati di provenienza: lo snapshot ha una lacuna per questo indicatore.',
            'There is no provenance data: the snapshot has a gap for this indicator.'
          )
    };
  }
  if (lab.id === 'bec') {
    const field = (name: string) => item.input.match(new RegExp('^' + name + ': (.*)$', 'm'))?.[1] ?? '';
    const from = field('From');
    const replyTo = field('Reply-To');
    const displayName = field('Display-Name');
    const org = (address: string) => getDomain(address.split('@').pop() ?? '') ?? '';
    const quoted = displayName.match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i)?.[0] ?? null;
    const result = analyze({
      headers: [],
      from,
      fromDomain: from.split('@').pop() ?? '',
      displayName,
      subject: field('Subject'),
      replyTo,
      returnPath: '',
      sender: '',
      attachments: [],
      ...readContent('', field('Body'))
    });
    if (option === 0) {
      const sameReply = org(replyTo) === org(from);
      const sameQuoted = quoted ? org(quoted) === org(from) : null;
      return {
        output: JSON.stringify(
          { displayName, from, replyTo, replyToSameOrganization: sameReply, quotedAddressSameOrganization: sameQuoted },
          null,
          2
        ),
        observation:
          sameReply && sameQuoted !== false
            ? t(
                'Le identità visibili appartengono alla stessa organizzazione.',
                'The visible identities belong to the same organisation.'
              )
            : t(
                'Le identità visibili non appartengono alla stessa organizzazione.',
                'The visible identities do not belong to the same organisation.'
              )
      };
    }
    return {
      output: JSON.stringify(
        { outcome: result.outcome, signals: result.signals.map((signal) => signal.rule.id) },
        null,
        2
      ),
      observation: result.signals.length
        ? t('Il motore ha rilevato segnali da verificare.', 'The engine found signals to verify.')
        : t(
            'Il motore non ha rilevato segnali: la richiesta va comunque verificata fuori banda.',
            'The engine found no signals: the request still needs out-of-band verification.'
          )
    };
  }
  const email = {
    headers: [{ key: 'to', value: queue }],
    from: 'notice@sender.example',
    fromDomain: 'sender.example',
    displayName: '',
    subject: 'SAMPLE-42',
    replyTo: '',
    returnPath: '',
    sender: '',
    attachments: [],
    ...readContent('', item.input)
  };
  const identity = option === 2;
  const report = reportText(
    analyze(email),
    lang,
    { identity, trace: false, indicators: !identity },
    { ...DEFAULT_REDACTION, redactUrlQueryParams: option !== 1 }
  );
  return {
    output: report
      .split('\n')
      .slice(identity ? -3 : -1)
      .join('\n'),
    observation: identity
      ? t(
          'L’estratto contiene mittente, oggetto e destinatario oscurato.',
          'The extract contains sender, subject and masked recipient.'
        )
      : option === 1
        ? t(
            'Il collegamento è reso inerte e la query, se presente, resta visibile.',
            'The link is defanged and any query remains visible.'
          )
        : t(
            'Il collegamento è reso inerte e gli eventuali parametri sono oscurati.',
            'The link is defanged and any query parameters are masked.'
          )
  };
}

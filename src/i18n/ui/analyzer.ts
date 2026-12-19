import { bi } from '../../types';

export const ANALYZER_TEXT = {
  'from-and-received-present': bi('From e Received presenti.', 'From and Received present.'),
  'from-or-received-missing': bi('From o Received mancanti.', 'From or Received missing.'),
  'receiver-authentication-available': bi(
    'Autenticazione del ricevente disponibile.',
    'Receiver authentication available.'
  ),
  'receiver-authentication-unavailable': bi(
    'Autenticazione del ricevente non disponibile.',
    'Receiver authentication unavailable.'
  ),
  'analyze-an-email': bi('Analizza un’email', 'Analyze an email'),
  'key-properties': bi('Come funziona il progetto', 'Key properties'),
  '100-in-your-browser': bi('100% nel tuo browser', '100% in your browser'),
  'no-upload-no-backend': bi('Nessun upload, nessun backend', 'No upload, no backend'),
  'deterministic-result': bi('Esito deterministico', 'Deterministic result'),
  'no-green-light': bi('Nessun semaforo verde', 'No green light'),
  'how-it-works-in-three-steps': bi(
    'Come funziona in tre passi e legenda degli esiti',
    'How it works in three steps and outcome legend'
  ),
  'how-it-works-in-three-steps-2': bi('Come funziona, in tre passi', 'How it works, in three steps'),
  'open-or-paste': bi('Apri o incolla', 'Open or paste'),
  'load-an-eml-or-msg-file': bi(
    'Carica un file .eml o .msg, oppure incolla le intestazioni originali del messaggio.',
    'Load an .eml or .msg file, or paste the message’s original headers.'
  ),
  'read-the-evidence': bi('Leggi le evidenze', 'Read the evidence'),
  'each-clue-explains-what-it-means': bi(
    'Ogni indizio spiega cosa significa, quanto è affidabile e cosa non riesce a dimostrare.',
    'Each clue explains what it means, how reliable it is and what it cannot prove.'
  ),
  'verify-before-acting': bi('Verifica prima di agire', 'Verify before acting'),
  'when-in-doubt-reach-the-sender': bi(
    'Nel dubbio, contatta il mittente con un recapito che conosci già: non fidarti del messaggio stesso.',
    'When in doubt, reach the sender through a channel you already know — never trust the message itself.'
  ),
  'how-to-read-the-outcomes': bi('Come leggere gli esiti', 'How to read the outcomes'),
  'strong-risk-signals': bi('Segnali forti di rischio', 'Strong risk signals'),
  'several-clues-agree-treat-it-as': bi(
    'Più indizi concordano: trattalo come pericoloso.',
    'Several clues agree: treat it as dangerous.'
  ),
  'suspicious-elements': bi('Elementi sospetti', 'Suspicious elements'),
  'something-is-off-verify-before-trusting': bi(
    'Qualcosa non torna: verifica prima di fidarti.',
    'Something is off: verify before trusting.'
  ),
  'no-obvious-signal': bi('Nessun segnale evidente', 'No obvious signal'),
  'no-clear-clue-but-not-a': bi(
    'Nessun indizio chiaro, ma non è una garanzia di autenticità.',
    'No clear clue — but not a guarantee of authenticity.'
  ),
  'insufficient-data': bi('Dati insufficienti', 'Insufficient data'),
  'headers-are-missing-the-full-original': bi(
    'Mancano intestazioni: serve il messaggio originale completo.',
    'Headers are missing: the full original message is needed.'
  ),
  'message-to-inspect': bi('Messaggio da esaminare', 'Message to inspect'),
  file: bi('File', 'File'),
  text: bi('Testo', 'Text'),
  'drop-your-message-here': bi('Trascina qui il messaggio', 'Drop your message here'),
  'choose-file': bi('Scegli file', 'Choose file'),
  'email-file': bi('File email', 'Email file'),
  'raw-email-or-original-headers': bi('Email grezza o header originali', 'Raw email or original headers'),
  'receiving-service-and-header-guide': bi(
    'Servizio di ricezione e guida agli header',
    'Receiving service and header guide'
  ),
  'outlook-view-message-details-thunderbird-view': bi(
    'Outlook: Visualizza dettagli messaggio. Thunderbird: Visualizza sorgente. Copia le intestazioni nell’ordine originale.',
    'Outlook: View message details. Thunderbird: View source. Copy the headers in their original order.'
  ),
  'your-mail-service-hostname-optional': bi(
    'Server del tuo servizio di posta (facoltativo)',
    'Your mail service hostname (optional)'
  ),
  'use-a-hostname-supplied-by-your': bi(
    'Usa un nome fornito dal tuo amministratore.',
    'Use a hostname supplied by your mail administrator.'
  ),
  analyzing: bi('Analisi in corso…', 'Analyzing…'),
  'reading-file': bi('Lettura del file nella memoria del browser…', 'Reading the file into browser memory…'),
  'processing-locally': bi(
    'Elaborazione locale del messaggio e delle evidenze…',
    'Processing the message and evidence locally…'
  ),
  'cancel-analysis': bi('Annulla elaborazione', 'Cancel processing'),
  'analysis-cancelled': bi(
    'Elaborazione annullata. Il messaggio resta pronto per un nuovo tentativo.',
    'Processing cancelled. The message remains available for another attempt.'
  ),
  'analysis-complete': bi(
    'Analisi completata. Consulta le evidenze e i limiti.',
    'Analysis complete. Review the evidence and its limits.'
  ),
  'analyze-message': bi('Analizza messaggio', 'Analyze message'),
  'open-analysis-note': bi(
    'Analisi aperta solo in questa scheda: il messaggio non è stato inviato a nessuno. Chiudendo la scheda o cancellando, sparisce.',
    'Analysis open in this tab only: the message was not sent anywhere. Closing the tab or clearing removes it.'
  ),
  'clear-and-close': bi('Chiudi e cancella il messaggio', 'Close and delete the message'),
  'clear-analysis': bi('Cancella analisi', 'Clear analysis'),
  'try-a-sample': bi('Prova un esempio', 'Try a sample'),
  'open-a-synthetic-case-to-explore': bi(
    'Apri un caso sintetico per vedere come si leggono le evidenze.',
    'Open a synthetic case to explore its evidence.'
  )
} as const;

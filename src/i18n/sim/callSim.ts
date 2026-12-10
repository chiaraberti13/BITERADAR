import { bi } from '../../types';

export const CALL_SIM_TEXT = {
  'appropriate-decision': bi('Decisione appropriata', 'Appropriate decision'),
  'prudent-but-incomplete': bi('Decisione prudente, ma incompleta', 'Prudent, but incomplete'),
  'potentially-risky-decision': bi('Decisione potenzialmente rischiosa', 'Potentially risky decision'),
  'caller-info': bi('Info chiamante', 'Caller info'),
  simulation: bi('Simulazione', 'Simulation'),
  'virtual-phone-fraud-team-call': bi('Telefono virtuale · chiamata dell’antifrode', 'Virtual phone · fraud-team call'),
  'a-fake-phone-with-invented-numbers': bi(
    'Un telefono finto con numeri inventati: nessuna chiamata parte davvero.',
    'A fake phone with invented numbers: no call is ever placed.'
  ),
  perspective: bi('Prospettiva', 'Perspective'),
  'in-the-scene': bi('Nella scena', 'In the scene'),
  'look-like-an-analyst': bi('Guarda come un analista', 'Look like an analyst'),
  'in-the-scene-recognise-the-risk': bi(
    'Nella scena: riconosci il rischio e scegli come comportarti.',
    'In the scene: recognise the risk and choose how to behave.'
  ),
  'simulated-phone': bi('Telefono simulato', 'Simulated phone'),
  simulated: bi('simulato', 'simulated'),
  'incoming-call': bi('Chiamata in arrivo', 'Incoming call'),
  answer: bi('Rispondi', 'Answer'),
  decline: bi('Rifiuta', 'Decline'),
  'call-transcript': bi('Trascrizione della chiamata', 'Call transcript'),
  caller: bi('Chiamante', 'Caller'),
  you: bi('Tu', 'You'),
  noted: bi('Annotato', 'Noted'),
  note: bi('Annota', 'Note'),
  'what-do-you-say': bi('Cosa rispondi?', 'What do you say?'),
  'i-provide-what-the-caller-asks': bi('Fornisco ciò che il chiamante chiede', 'I provide what the caller asks for'),
  'hang-up': bi('Riattacca', 'Hang up'),
  'call-log': bi('Registro chiamate', 'Call log'),
  contacts: bi('Rubrica', 'Contacts'),
  'bank-app': bi('App della banca', 'Bank app'),
  'do-nothing-more': bi('Non faccio altro', 'Do nothing more'),
  info: bi('Info', 'Info'),
  'call-back': bi('Richiama', 'Call back'),
  'report-and-block': bi('Segnala e blocca', 'Report and block'),
  'number-on-the-back-of-the': bi('numero sul retro della carta', 'number on the back of the card'),
  call: bi('Chiama', 'Call'),
  'reject-the-transfer': bi('Rifiuta il bonifico', 'Reject the transfer'),
  'evidence-notebook': bi('Taccuino delle evidenze', 'Evidence notebook'),
  'note-the-calls-phrases-and-use': bi(
    'Annota le frasi della chiamata e usa le app del telefono.',
    'Note the call’s phrases and use the phone apps.'
  ),
  'what-cannot-be-inferred': bi('cosa non si può dedurre', 'what cannot be inferred'),
  hypothesis: bi('Ipotesi', 'Hypothesis'),
  'suspicious-to-verify': bi('Sospetto da verificare', 'Suspicious, to verify'),
  'probably-legitimate': bi('Probabilmente legittimo', 'Probably legitimate'),
  'insufficient-data': bi('Dati insufficienti', 'Insufficient data'),
  confidence: bi('Confidenza', 'Confidence'),
  low: bi('Bassa', 'Low'),
  medium: bi('Media', 'Medium'),
  high: bi('Alta', 'High'),
  'record-the-hypothesis': bi('Registra l’ipotesi', 'Record the hypothesis'),
  'hypothesis-recorded': bi('Ipotesi registrata', 'Hypothesis recorded'),
  'analyst-review': bi('Revisione dell’analista', 'Analyst review'),
  'calibrated-confidence': bi('Confidenza calibrata.', 'Calibrated confidence.'),
  'confidence-too-high-for-the-evidence': bi(
    'Confidenza troppo alta per le evidenze raccolte.',
    'Confidence too high for the evidence collected.'
  ),
  'the-hypothesis-stays-a-hypothesis-not': bi(
    'L’ipotesi resta un’ipotesi, non una prova.',
    'The hypothesis stays a hypothesis, not proof.'
  ),
  'a-legitimacy-hypothesis-is-not-supported': bi(
    'Un’ipotesi di legittimità non è sostenuta da queste evidenze.',
    'A legitimacy hypothesis is not supported by this evidence.'
  ),
  'you-verified-through-an-independent-channel': bi(
    'Hai verificato da un canale indipendente.',
    'You verified through an independent channel.'
  ),
  'an-independent-channel-check-is-missing': bi(
    'Manca una verifica da un canale indipendente.',
    'An independent-channel check is missing.'
  ),
  'related-concepts': bi('Concetti associati', 'Related concepts'),
  'repeat-simulation': bi('Ripeti simulazione', 'Repeat simulation')
} as const;

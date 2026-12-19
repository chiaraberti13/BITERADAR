import { bi } from '../../types';

export const LEARNING_TEXT = {
  'learning-map': bi('Percorso di lettura', 'Reading path'),
  'current-step': bi('Passo selezionato', 'Selected step'),
  'checklist-progress': bi('Controlli spuntati', 'Checks marked'),
  'reset-checklist': bi('Azzera spunte', 'Reset checks'),
  'compare-concepts': bi('Confronta i controlli di autenticazione', 'Compare authentication checks'),
  'compare-hint': bi(
    'SPF, DKIM e DMARC rispondono a domande diverse. Apri un termine per approfondirne i limiti.',
    'SPF, DKIM and DMARC answer different questions. Open a term to explore its limits.'
  ),
  'open-guide': bi('Guida al concetto', 'Concept guide'),
  'evidence-path': bi('Dai dati all’interpretazione', 'From data to interpretation'),
  'evidence-path-hint': bi(
    'Segui una regola effettivamente attivata: osservazione, interpretazione e limiti. Nessun segnale, da solo, dimostra l’intento.',
    'Follow a rule that actually triggered: observation, interpretation and limitations. No single signal proves intent.'
  ),
  'choose-signal': bi('Scegli un’evidenza', 'Choose a finding'),
  observation: bi('Osservazione', 'Observation'),
  interpretation: bi('Interpretazione', 'Interpretation'),
  limitations: bi('Limiti e spiegazioni alternative', 'Limitations and alternative explanations'),
  'no-path': bi(
    'Nessuna regola attivata: la mappa di copertura indica quali dati erano disponibili. Non equivale a un messaggio sicuro.',
    'No rule triggered: the coverage map shows the data available. This does not mean the message is safe.'
  )
} as const;

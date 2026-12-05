/**
 * Canonical Italian UI copy. Content datasets (rules, scenarios) keep their own
 * bilingual domain models; this catalog is for repeated application chrome.
 */
export const it = {
  app: {
    tagline: 'Capisci cosa un’email dimostra, cosa nasconde e cosa devi verificare — senza caricarla su un server.',
    skipToContent: 'Vai al contenuto',
    footer: 'Assistente all’analisi · © 2026 Chiara Berti'
  },
  nav: {
    labs: 'Laboratori',
    study: 'Guida allo studio',
    analyzer: 'Analizzatore',
    game: 'Spot the Phish',
    overview: 'Panoramica',
    guide: 'Guida',
    tools: 'Strumenti',
    simulations: 'Simulazioni',
    glossary: 'Glossario',
    assessment: 'Verifica',
    language: 'Lingua'
  },
  game: {
    authSummary: 'Riepilogo autenticazione',
    insufficient: 'Dati insufficienti',
    proceed: 'Prosegui dal canale ufficiale già verificato',
    report: 'Interrompi e segnala tramite il canale previsto',
    verify: 'Sospendi e verifica fuori banda',
    judgment: 'Giudizio',
    action: 'Azione',
    pre: 'Pre-test',
    practice: 'Allenamento',
    post: 'Post-test',
    scoreMeaning:
      'Il punteggio conta le risposte che coincidono con i criteri dei casi. I punteggi delle fasi descrivono questa sessione.',
    judgmentBreakdown: 'Giudizi per argomento',
    yourAction: 'La tua azione',
    expectedAction: 'Azione attesa',
    hideFields: 'Nascondi',
    showFields: 'Sorgente',
    judgmentQuestion: 'Quale giudizio è meglio sostenuto dai dati?',
    actionQuestion: 'Qual è il prossimo passo più sicuro?',
    actionAligned: 'Azione coerente con il caso.',
    actionDiffers: 'Hai scelto un’azione diversa.',
    retryMissed: 'Riprova i casi sbagliati',
    retryDescription:
      'Ripeti i casi che hai sbagliato nell’ultima sessione e confronta di nuovo le evidenze prima di rispondere.',
    beginnerGuide: 'Come orientarti',
    analystGuide: 'Traccia di analisi',
    beginnerChecks: [
      'Quale azione ti chiede il messaggio?',
      'Riconosci l’operazione dal tuo account o da un contatto che conosci già?',
      'Quale dettaglio puoi verificare prima di agire?'
    ],
    analystChecks: [
      'Distingui i campi dichiarati dal mittente dai risultati attribuiti al ricevente.',
      'Controlla se dominio, destinazione e richiesta sono coerenti con il contesto.',
      'Esplicita il limite dell’evidenza e scegli un controllo indipendente.'
    ],
    answerRecorded: 'Risposta registrata.'
  },
  samples: {
    title: 'Esempio dalla guida',
    description: 'Il messaggio è sintetico. Avvia l’analisi locale per confrontare le evidenze.',
    replaceWarning:
      'Hai già un messaggio o un’analisi aperti. Avvia l’esempio solo se vuoi sostituirli, comprese eventuali modifiche al report.',
    replace: 'Sostituisci il messaggio e analizza l’esempio',
    analyze: 'Analizza l’esempio',
    keep: 'Mantieni il mio messaggio',
    cancel: 'Annulla'
  },
  analysisErrors: {
    input: 'Usa testo non vuoto o un file entro il limite di 5 MiB.',
    unreadable: 'Impossibile leggere il messaggio. Prova a incollare solo le intestazioni.',
    unavailable: 'Impossibile avviare l’analisi locale. Riprova. Se il problema persiste, riapri l’app.',
    timeout: 'L’analisi ha superato il limite di tempo. Riprova con le sole intestazioni.'
  },
  dns: {
    idle: '',
    loading: 'Consultazione DNS in corso…',
    error: 'Servizio DNS non disponibile. Riprova.',
    timeout: 'La consultazione DNS ha superato il limite di tempo. Riprova.'
  },
  report: {
    previewIoc: 'Anteprima IOC JSON',
    hideIoc: 'Nascondi anteprima IOC JSON',
    iocReview:
      'L’anteprima JSON è separata dal report testuale. Controlla e oscura qui i dati prima del download, anche se hai già modificato il report testuale.',
    editableIoc: 'Anteprima IOC JSON modificabile',
    downloadIoc: 'Scarica IOC JSON',
    redactIocSelection: 'Oscura selezione JSON',
    resetIoc: 'Ripristina JSON e scarta modifiche manuali',
    jsonDraftProtected:
      'Le modifiche manuali al JSON sono conservate. Ripristina il JSON prima di cambiare i campi inclusi o l’oscuramento automatico.',
    invalidIoc: 'Il JSON deve essere un oggetto valido per poterlo scaricare.',
    draftProtected:
      'Le modifiche manuali sono conservate. Per cambiare i campi inclusi o l’oscuramento automatico, ripristina l’anteprima.',
    originalLanguage: 'Il report modificato conserva la lingua originale.',
    discardEdits: 'Ripristina anteprima e scarta modifiche manuali',
    redacted: '[OSCURATO]'
  },
  outcome: {
    strongRisk: 'Segnali forti di rischio',
    suspicious: 'Elementi sospetti da verificare',
    noSignal: 'Nessun segnale evidente rilevato',
    insufficientData: 'Dati insufficienti',
    notSafeDisclaimer: 'Questo non garantisce che l’email sia autentica.'
  },
  coverage: {
    title: 'Copertura dell’analisi'
  }
};

export type UiMessages = typeof it;

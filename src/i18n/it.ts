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
    analyzer: 'Analizzatore',
    game: 'Spot the Phish',
    language: 'Lingua',
    theme: 'Tema'
  },
  game: {
    answerRecorded: 'Risposta registrata.'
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

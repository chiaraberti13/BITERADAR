import { bi, type Language } from '../../types';

export const SIM_PARTS_TEXT = {
  'assisted-note': bi('ti aiutano all’inizio, apri', 'they help at the start, open them'),
  'in-the-glossary': bi('Nel glossario', 'In the glossary'),
  'useful-terms-in-this-scene': bi('Termini utili in questa scena', 'Useful terms in this scene'),
  perspective: bi('Prospettiva', 'Perspective'),
  'in-the-scene': bi('Nella scena', 'In the scene'),
  'look-like-an-analyst': bi('Guarda come un analista', 'Look like an analyst'),
  'evidence-notebook': bi('Taccuino delle evidenze', 'Evidence notebook'),
  'use-the-tools-to-collect-observations': bi(
    'Usa gli strumenti per raccogliere osservazioni.',
    'Use the tools to collect observations.'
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
  'why-write-two-lines-on-what': bi(
    'Perché? Scrivi in due righe che cosa hai osservato, che cosa non prova e come lo verificheresti (facoltativo: resta solo in questa pagina, non viene salvato né inviato).',
    'Why? Write two lines on what you observed, what it does not prove and how you would verify it (optional: it stays on this page only, it is neither saved nor sent).'
  ),
  'record-the-hypothesis': bi('Registra l’ipotesi', 'Record the hypothesis'),
  'hypothesis-recorded': bi('Ipotesi registrata', 'Hypothesis recorded'),
  'compare-your-reasoning': bi('Confronta il tuo ragionamento', 'Compare your reasoning'),
  'tick-the-observations-your-text-already': bi(
    'Spunta le osservazioni che il tuo testo già citava. Non c’è un punteggio: serve a vedere che cosa mancava.',
    'Tick the observations your text already mentioned. There is no score: it shows what was missing.'
  ),
  'does-not-prove': bi('non prova', 'does not prove'),
  'you-did-not-write-your-reasoning': bi(
    'Non hai scritto il ragionamento: la prossima volta provaci, anche con due righe. Scrivere obbliga a separare i fatti dalle supposizioni.',
    'You did not write your reasoning: next time try, even with two lines. Writing forces you to separate facts from assumptions.'
  ),
  'what-you-had-not-checked': bi('Che cosa non avevi controllato', 'What you had not checked'),
  'appropriate-decision': bi('Decisione appropriata', 'Appropriate decision'),
  'prudent-but-incomplete': bi('Decisione prudente, ma incompleta', 'Prudent, but incomplete'),
  'potentially-risky-decision': bi('Decisione potenzialmente rischiosa', 'Potentially risky decision'),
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
  'related-concepts': bi('Concetti associati', 'Related concepts'),
  'repeat-simulation': bi('Ripeti simulazione', 'Repeat simulation')
} as const;

/** Counted sentence of the analyst notebook: it carries numbers and plural forms, so it is a function, not a key. */
export const citedSummary = (lang: Language, cited: number, all: number): string =>
  lang === 'it'
    ? `Hai citato ${cited} ${cited === 1 ? 'osservazione' : 'osservazioni'} su ${all}. Un buon ragionamento contiene un fatto osservato, ciò che non prova e una verifica indipendente.`
    : `You cited ${cited} of ${all} ${all === 1 ? 'observation' : 'observations'}. A good reasoning has an observed fact, what it does not prove and an independent check.`;

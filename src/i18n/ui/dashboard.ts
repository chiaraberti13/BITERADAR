import { bi, type Localized } from '../../types';

/** Dashboard copy (first screen), kept here so the plain-language test can read it. */
export const DASHBOARD_TEXT = {
  eyebrow: bi('Consapevolezza digitale', 'Digital awareness'),
  title: bi('Riconosci le truffe digitali', 'Spot digital scams'),
  desc: bi(
    'Impara a riconoscere messaggi, chiamate e siti sospetti. Analizza i segnali e verifica prima di agire.',
    'Learn to recognise suspicious messages, calls and websites. Examine the clues and verify before acting.'
  ),
  start: bi('Prova una scena', 'Try a scene'),
  openGuide: bi('Leggi prima le basi', 'Read the basics first'),
  hint: bi(
    'Ambiente didattico · dati sintetici · collegamenti inerti',
    'Educational environment · synthetic data · inert links'
  ),
  previewTitle: bi('Anteprima pratica', 'Practice preview'),
  previewTag: bi('Scenario sintetico', 'Synthetic scenario'),
  previewScenario: bi('Scenario', 'Scenario'),
  previewChannel: bi('Canale', 'Channel'),
  previewLevel: bi('Livello', 'Level'),
  previewCap: bi(
    'Osserva il messaggio, verifica il mittente e scegli un comportamento sicuro.',
    'Observe the message, verify the sender and choose a safe action.'
  ),
  previewCta: bi('Prova lo scenario', 'Try the scenario'),
  choose: bi('Scegli cosa fare', 'Choose an activity'),
  chooseSub: bi('Osserva → verifica → decidi', 'Observe → verify → decide'),
  open: bi('Apri', 'Open'),
  recommended: bi('Attività consigliata', 'Recommended activity'),
  example: bi('Esempio', 'Sample'),
  pathTitle: bi('Il tuo percorso', 'Your learning path'),
  statScenarios: bi('Scenari', 'Scenarios'),
  statSims: bi('Simulazioni', 'Simulations'),
  statGuides: bi('Guide', 'Guides'),
  statTerms: bi('Termini', 'Terms'),
  tStudia: bi('Manuale', 'Manual'),
  tStudiaD: bi('Guide per livello, con un caso di pratica.', 'Guides by level, each with a practice case.'),
  tGlossary: bi('Glossario', 'Glossary'),
  tGlossaryD: bi('Consulta i termini e riconosci i segnali di rischio.', 'Look up terms and recognise risk signals.'),
  tSim: bi('Pratica', 'Practice'),
  tSimD: bi('Scene realistiche di SMS, chat e chiamate.', 'Realistic scenes of texts, chats and calls.'),
  tVerify: bi('Verifica', 'Assessment'),
  tVerifyD: bi('Esercizi su scenari, con spiegazione.', 'Scenario exercises, each explained.')
} satisfies Record<string, Localized>;

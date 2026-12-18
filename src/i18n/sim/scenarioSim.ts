import { bi } from '../../types';

export const SCENARIO_SIM_TEXT = {
  simulation: bi('Simulazione', 'Simulation'),
  'a-fake-scene-with-invented-people': bi(
    'Una scena finta con persone, aziende e indirizzi inventati: non si paga, non si invia e non si apre nulla.',
    'A fake scene with invented people, companies and addresses: nothing is paid, sent or opened.'
  ),
  'simulated-scene': bi('Scena simulata', 'Simulated scene'),
  tools: bi('Strumenti', 'Tools'),
  notebook: bi('Taccuino delle osservazioni', 'Observation notebook'),
  observations: bi('Osservazioni', 'Observations'),
  'empty-notebook': bi(
    'Usa gli strumenti della scena per raccogliere osservazioni.',
    'Use the tools in the scene to collect observations.'
  ),
  limit: bi('Limite della verifica', 'Limit of the check'),
  'what-you-do': bi('Cosa fai', 'What you do')
} as const;

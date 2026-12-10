import { bi } from '../../types';

export const SCENARIO_SIM_TEXT = {
  simulation: bi('Simulazione', 'Simulation'),
  'a-fake-scene-with-invented-people': bi(
    'Una scena finta con persone, aziende e indirizzi inventati: non si paga, non si invia e non si apre nulla.',
    'A fake scene with invented people, companies and addresses: nothing is paid, sent or opened.'
  ),
  'simulated-scene': bi('Scena simulata', 'Simulated scene'),
  tools: bi('Strumenti', 'Tools'),
  'what-you-do': bi('Cosa fai', 'What you do')
} as const;

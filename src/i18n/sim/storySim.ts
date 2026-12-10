import { bi } from '../../types';

export const STORY_SIM_TEXT = {
  'appropriate-decision': bi('Decisione appropriata', 'Appropriate decision'),
  'prudent-but-incomplete': bi('Decisione prudente, ma incompleta', 'Prudent, but incomplete'),
  'potentially-risky-decision': bi('Decisione potenzialmente rischiosa', 'Potentially risky decision'),
  simulation: bi('Simulazione', 'Simulation'),
  'a-fake-scene-with-an-invented': bi(
    'Una scena finta con corriere, negozio e numeri inventati. Una truffa raramente è un solo messaggio: qui SMS, telefonata ed email si rafforzano a vicenda.',
    'A fake scene with an invented courier, shop and numbers. A scam is rarely a single message: here a text, a call and an email reinforce each other.'
  ),
  'simulated-scene': bi('Scena simulata', 'Simulated scene'),
  'judge-the-whole-path-a-single': bi(
    'Valuta tutto il percorso: una sola scelta rischiosa lo rende rischioso, mentre un controllo con una fonte tua interrompe la campagna in qualsiasi punto.',
    'Judge the whole path: a single risky choice makes it risky, whereas a check with a source of your own breaks the campaign at any point.'
  ),
  'this-time-everything-was-genuine-and': bi(
    'Questa volta tutto era vero e coerente su ogni canale. Il metodo (controllare con una fonte tua) vale anche quando l’esito è buono.',
    'This time everything was genuine and consistent across every channel. The method (checking with a source of your own) holds even when the outcome is good.'
  ),
  'related-concepts': bi('Concetti associati', 'Related concepts'),
  'multichannel-campaign-one-time-codes-attachment': bi(
    'campagna multicanale, codici monouso, allegato con tipo falso, verifica fuori banda',
    'multichannel campaign, one-time codes, attachment with a fake type, out-of-band verification'
  ),
  'repeat-simulation': bi('Ripeti simulazione', 'Repeat simulation')
} as const;

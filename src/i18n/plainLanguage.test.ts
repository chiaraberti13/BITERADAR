import { expect, it } from 'vitest';
import { DASHBOARD_TEXT } from './ui/dashboard';
import { SIMHUB_TEXT } from './ui/simHub';
import { GAME_TEXT } from './ui/game';

/** First-screen vocabulary: words a person with no security background should not meet before the scene starts. */
const JARGON_IT = /telemetri|evidenz|cittadino|scorciatoie tasti|triage|forens|\bIOC\b|header|payload/i;
const JARGON_EN = /telemetry|evidence|citizen|triage|forensic|\bIOC\b|payload/i;

it('keeps the first screens free of analyst jargon in both languages', () => {
  const firstScreens = { ...DASHBOARD_TEXT, ...SIMHUB_TEXT } as Record<string, { it: string; en: string }>;
  for (const k of [
    'practise-spotting-a-scam-in-email',
    'level-based-practice-1-beginner-3',
    'interactive-simulations-sms-calls-qr-chat'
  ] as const)
    firstScreens['game.' + k] = GAME_TEXT[k];
  for (const [key, v] of Object.entries(firstScreens)) {
    expect(v.it, key + ' (it)').not.toMatch(JARGON_IT);
    // The Analyzer door is allowed to say "headers": it is the technical door and says so.
    if (!key.startsWith('door-tech')) expect(v.en, key + ' (en)').not.toMatch(JARGON_EN);
  }
});

it('says “prove”, not “evidenze”, in the lay-facing simulation notebooks', async () => {
  const mods = import.meta.glob('./sim/*.ts', { eager: true }) as Record<string, Record<string, unknown>>;
  for (const [file, mod] of Object.entries(mods))
    for (const v of Object.values(mod))
      if (typeof v === 'object' && v)
        for (const [k, t] of Object.entries(v as Record<string, { it?: string }>))
          if (k === 'evidence-notebook') expect(t.it, file).not.toMatch(/evidenz/i);
});

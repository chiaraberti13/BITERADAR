import type { Language } from '../types';
import { PRACTICE_INFO, type PracticeId } from '../content/practice';
import { SIM_ORDER } from '../content/simOrder';

/** Navigation shared by the interactive simulations: back to the hub, previous and next scene. */
export function SimNav({ current, lang }: { current: PracticeId; lang: Language }) {
  const it = lang === 'it';
  const index = SIM_ORDER.indexOf(current);
  const prev = index > 0 ? SIM_ORDER[index - 1] : undefined;
  const next = index >= 0 && index < SIM_ORDER.length - 1 ? SIM_ORDER[index + 1] : undefined;
  return (
    <nav className="sim-nav" aria-label={it ? 'Simulazioni interattive' : 'Interactive simulations'}>
      <a href="#hub">{it ? '← Tutte le simulazioni' : '← All simulations'}</a>
      {prev && (
        <a href={PRACTICE_INFO[prev].href} rel="prev">
          {it ? 'Precedente' : 'Previous'}: {PRACTICE_INFO[prev].title[lang]}
        </a>
      )}
      {next && (
        <a href={PRACTICE_INFO[next].href} rel="next">
          {it ? 'Successiva' : 'Next'}: {PRACTICE_INFO[next].title[lang]} →
        </a>
      )}
    </nav>
  );
}

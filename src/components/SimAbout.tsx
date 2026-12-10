import type { Language } from '../types';

/** Closing block of a simulation: which real tools the scene imitates (builder detail, kept out of the way). */
export function SimAbout({ lang, tools }: { lang: Language; tools: string }) {
  const it = lang === 'it';
  return (
    <details className="sim-about">
      <summary>{it ? 'Come è fatta questa simulazione' : 'How this simulation is built'}</summary>
      <p>
        {it ? 'Strumenti reali che imita: ' : 'Real tools it imitates: '}
        {tools}
      </p>
    </details>
  );
}

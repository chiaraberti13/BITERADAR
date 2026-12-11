import type { Language } from '../types';

/** Always-reachable entry for people who already acted ("I clicked / I paid"): calm, no numbers, one link. */
export function HelpNow({ lang }: { lang: Language }) {
  const it = lang === 'it';
  return (
    <aside className="card help-now" aria-label={it ? 'Aiuto subito' : 'Help right now'}>
      <p>
        <strong>{it ? 'Hai già cliccato, risposto o pagato?' : 'Already clicked, replied or paid?'}</strong>{' '}
        {it
          ? 'Capita a tutti e si può ancora limitare il danno: i primi passi dipendono da cosa hai fatto.'
          : 'It happens to everyone and the damage can still be limited: the first steps depend on what you did.'}{' '}
        <a href="#guide/i-clicked-what-now">{it ? 'Ho già cliccato: che fare' : 'I already clicked: what now'}</a>
      </p>
      <p>
        {it ? 'Prima di cliccare: ' : 'Before clicking: '}
        <a href="#card">{it ? 'la scheda delle cinque domande, da stampare' : 'the five-question card, to print'}</a>
      </p>
    </aside>
  );
}

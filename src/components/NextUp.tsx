import type { Language } from '../types';
import { PRACTICE_INFO } from '../content/practice';
import { SKILLS } from '../content/skills';
import { suggest } from '../sim/suggest';
import { useStore } from '../store';

/** "What next": a spaced review of scenes you have not yet recognised on your own and one new scene to try. */
export function NextUp({ lang }: { lang: Language }) {
  const it = lang === 'it';
  const practice = useStore((s) => s.practice);
  const { review, next } = suggest(practice, new Date().toISOString().slice(0, 10));
  if (review.length === 0 && !next) return null;
  return (
    <section className="card" aria-labelledby="overview-next">
      <h2 id="overview-next">{it ? 'Cosa fare dopo' : 'What to do next'}</h2>
      <ul className="skill-cards">
        {review.slice(0, 2).map((r) => (
          <li key={r.id} className="card skill-card next-card">
            <span className={'status-badge ' + (r.reason === 'retry' ? 'is-retry' : 'is-later')}>
              {r.reason === 'retry' ? (it ? 'Da riprovare' : 'To retry') : it ? 'Ripasso' : 'Review'}
            </span>
            <a className="next-card-title" href={PRACTICE_INFO[r.id].href}>
              {PRACTICE_INFO[r.id].title[lang]}
            </a>
            <p className="skill-about">
              {r.reason === 'retry'
                ? it
                  ? 'Il rischio non è ancora stato riconosciuto da solo: riprovala.'
                  : 'The risk has not yet been recognised on your own: try it again.'
                : it
                  ? `L’hai provata ${r.days} giorni fa: riprovala per vedere se il metodo regge ancora (la scena alterna la variante).`
                  : `You tried it ${r.days} days ago: try it again to see if the method still holds (the scene alternates its variant).`}
            </p>
          </li>
        ))}
        {next && (
          <li className="card skill-card next-card">
            <span className="status-badge is-solo">{it ? 'Nuova scena' : 'New scene'}</span>
            <a className="next-card-title" href={PRACTICE_INFO[next.id].href}>
              {PRACTICE_INFO[next.id].title[lang]}
            </a>
            <p className="skill-about">
              {it
                ? `Allena «${SKILLS[next.skill].name.it}», dove hai meno esperienza.`
                : `Trains “${SKILLS[next.skill].name.en}”, where you have less experience.`}
            </p>
          </li>
        )}
      </ul>
    </section>
  );
}

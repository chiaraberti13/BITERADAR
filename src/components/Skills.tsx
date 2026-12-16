import type { Language } from '../types';
import { EXERCISES } from '../assessment/catalog';
import { PRACTICE_IDS, PRACTICE_INFO, type PracticeId } from '../content/practice';
import { EXERCISE_SKILLS, GUIDE_SKILLS, SIM_SKILLS, SKILLS, SKILL_IDS, type SkillId } from '../content/skills';
import { useStore } from '../store';

/** "Your skills": per competence, how many scenes and exercises train it and how many were recognised on your own. */
export function Skills({ lang }: { lang: Language }) {
  const it = lang === 'it';
  const practice = useStore((s) => s.practice);
  const assessment = useStore((s) => s.assessment);
  return (
    <section className="card" aria-labelledby="overview-skills">
      <h2 id="overview-skills">{it ? 'Le tue competenze' : 'Your skills'}</h2>
      <p>
        {it
          ? 'Ogni scena e ogni esercizio allena una o più competenze. Qui vedi dove hai già deciso da solo e dove una scena in più può aiutare: non sono voti e restano su questo dispositivo.'
          : 'Each scene and exercise trains one or more skills. Here you see where you already decided on your own and where one more scene could help: they are not grades and stay on this device.'}
      </p>
      <ul className="skill-cards">
        {SKILL_IDS.map((id: SkillId) => {
          const scenes = PRACTICE_IDS.filter((p) => SIM_SKILLS[p].includes(id));
          const tried = scenes.filter((p) => practice[p]);
          const alone = tried.filter((p) => practice[p]?.first === 'appropriate');
          const exercises = EXERCISES.filter((e) => EXERCISE_SKILLS[e.id].includes(id));
          const answered = exercises.filter((e) => assessment[e.id]);
          const aloneAnswers = answered.filter((e) => assessment[e.id]?.first);
          const next: PracticeId | undefined =
            scenes.find((p) => !practice[p]) ?? scenes.find((p) => practice[p]?.first !== 'appropriate');
          const guide = Object.entries(GUIDE_SKILLS).find(([, s]) => s.includes(id))?.[0];
          return (
            <li key={id} className="card skill-card">
              <h3 className="skill-card-title">{SKILLS[id].name[lang]}</h3>
              <p className="skill-about">{SKILLS[id].about[lang]}</p>
              <div className="skill-meta">
                <span className="skill-stat">
                  {it ? 'Scene' : 'Scenes'}:{' '}
                  <strong>
                    {alone.length}/{tried.length}
                  </strong>{' '}
                  {it ? 'da solo' : 'on your own'} · {scenes.length} {it ? 'disponibili' : 'available'}
                </span>
                <span className="skill-stat">
                  {it ? 'Esercizi' : 'Exercises'}:{' '}
                  <strong>
                    {aloneAnswers.length}/{answered.length}
                  </strong>{' '}
                  · {exercises.length} {it ? 'totali' : 'total'}
                </span>
              </div>
              <div className="skill-actions">
                {next && (
                  <a href={PRACTICE_INFO[next].href}>
                    {practice[next]
                      ? it
                        ? `Riprova: ${PRACTICE_INFO[next].title[lang]}`
                        : `Try again: ${PRACTICE_INFO[next].title[lang]}`
                      : it
                        ? `Allenala con: ${PRACTICE_INFO[next].title[lang]}`
                        : `Practise it with: ${PRACTICE_INFO[next].title[lang]}`}
                  </a>
                )}
                {guide && <a href={'#guide/' + guide}>{it ? 'Leggi la guida' : 'Read the guide'}</a>}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

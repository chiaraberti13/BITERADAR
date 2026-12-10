import type { Language } from '../types';
import { GUIDE_TITLES } from '../content/guideTitles';
import { GLOSSARY_TERMS } from '../content/glossaryTerms';
import { LEARNING_PATHS, PATH_IDS, STAGE_NAME } from '../content/paths';
import { pathProgress } from '../sim/pathProgress';
import { PRACTICE_INFO } from '../content/practice';
import { useStore } from '../store';

const termName = new Map(GLOSSARY_TERMS.map((t) => [t.id, t.name ? `${t.term} — ${t.name}` : t.term]));

/** "Paths for you": four curated sequences; progress counts only scenes tried on this device. */
export function Paths({ lang }: { lang: Language }) {
  const it = lang === 'it';
  const practice = useStore((s) => s.practice);
  const assessment = useStore((s) => s.assessment);
  return (
    <section className="card" aria-labelledby="overview-paths">
      <h2 id="overview-paths">{it ? 'Percorsi per te' : 'Paths for you'}</h2>
      <p>
        {it
          ? 'Scegli il percorso più vicino a come usi telefono e computer: scene da provare, guide da leggere e parole da conoscere, in un ordine sensato. L’avanzamento resta su questo dispositivo.'
          : 'Pick the path closest to how you use your phone and computer: scenes to try, guides to read and words to know, in a sensible order. Progress stays on this device.'}
      </p>
      {PATH_IDS.map((id) => {
        const path = LEARNING_PATHS[id];
        const tried = path.scenes.filter((s) => practice[s]).length;
        const alone = path.scenes.filter((s) => practice[s]?.first === 'appropriate').length;
        const next = path.scenes.find((s) => !practice[s]);
        const prog = pathProgress(path, practice, assessment);
        return (
          <details key={id} className="path" data-path={id}>
            <summary>
              <strong>{path.title[lang]}</strong>
              {' · '}
              {it
                ? `${tried} di ${path.scenes.length} scene provate`
                : `${tried} of ${path.scenes.length} scenes tried`}
              {' · '}
              {prog.reached === undefined
                ? it
                  ? 'livello non ancora raggiunto'
                  : 'no level reached yet'
                : it
                  ? `livello ${prog.reached} raggiunto`
                  : `level ${prog.reached} reached`}
            </summary>
            <p>{path.forWhom[lang]}</p>
            <h3>{it ? 'I livelli del percorso' : 'The levels of the path'}</h3>
            <ul>
              {prog.stages.map((st) => (
                <li key={st.stage}>
                  {it ? 'Livello' : 'Level'} {st.stage} · {STAGE_NAME[st.stage][lang]}:{' '}
                  {it ? `${st.tried} di ${st.total} scene` : `${st.tried} of ${st.total} scenes`}
                </li>
              ))}
            </ul>
            <h3>{it ? 'Scene, in ordine' : 'Scenes, in order'}</h3>
            <ol>
              {path.scenes.map((s) => (
                <li key={s}>
                  <a href={PRACTICE_INFO[s].href}>{PRACTICE_INFO[s].title[lang]}</a>
                  {practice[s] && (
                    <span>
                      {' — '}
                      {practice[s]?.first === 'appropriate'
                        ? it
                          ? 'riconosciuta al primo tentativo'
                          : 'recognised on the first attempt'
                        : it
                          ? 'provata, da riprovare'
                          : 'tried, worth another go'}
                    </span>
                  )}
                </li>
              ))}
            </ol>
            <p>
              {next
                ? it
                  ? `Prossima scena: ${PRACTICE_INFO[next].title.it}.`
                  : `Next scene: ${PRACTICE_INFO[next].title.en}.`
                : it
                  ? `Hai provato tutte le scene del percorso (${alone} riconosciute subito). Riprovarle mostra l’altra variante: una scena legittima, per non diffidare di tutto.`
                  : `You tried every scene on the path (${alone} recognised straight away). Retrying shows the other variant: a genuine message, so you do not distrust everything.`}
            </p>
            <h3>{it ? 'Verifica di sintesi' : 'Closing check'}</h3>
            <p>
              {it
                ? `${prog.synthesisTotal} casi scritti, diversi dalle scene: ne hai svolti ${prog.synthesisAnswered}, ${prog.synthesisAlone} giusti al primo tentativo. `
                : `${prog.synthesisTotal} written cases, different from the scenes: you did ${prog.synthesisAnswered}, ${prog.synthesisAlone} right at the first attempt. `}
              <a href={`#assessment/path-${id}`}>{it ? 'Apri la verifica di sintesi' : 'Open the closing check'}</a>
            </p>
            <h3>{it ? 'Da leggere' : 'To read'}</h3>
            <ul>
              {path.guides.map((slug) => (
                <li key={slug}>
                  <a href={`#guide/${slug}`}>{GUIDE_TITLES[slug]?.[lang] ?? slug}</a>
                </li>
              ))}
            </ul>
            <h3>{it ? 'Parole da conoscere' : 'Words to know'}</h3>
            <ul>
              {path.terms.map((term) => (
                <li key={term}>
                  <a href={`#glossary/${term}`}>{termName.get(term) ?? term}</a>
                </li>
              ))}
            </ul>
          </details>
        );
      })}
    </section>
  );
}

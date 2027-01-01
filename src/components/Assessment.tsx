import { EcosystemQuestionNav } from './EcosystemQuestionNav';
import { useEffect, useRef, useState } from 'react';
import type { Language } from '../types';
import { EXERCISES, type Exercise } from '../assessment/catalog';
import { isDeepDive, DEEP_DIVE_LABEL, DEEP_DIVE_NOTE } from '../content/deepDive';
import { DOMAINS } from '../content/coverage';
import { LEARNING_PATHS, PATH_IDS, type PathId } from '../content/paths';
import guides from '../content/guides.json';
import { useStore } from '../store';

const titles = new Map((guides as { slug: string; title: Record<Language, string> }[]).map((g) => [g.slug, g.title]));
const domainName = new Map(DOMAINS.map((d) => [d.id, d.name]));

function ExerciseCard({ exercise, lang }: { exercise: Exercise; lang: Language }) {
  const it = lang === 'it';
  const recordAnswer = useStore((s) => s.recordAnswer);
  const [choice, setChoice] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const name = 'exercise-' + exercise.id;
  const deepDive = isDeepDive(exercise.guide);
  return (
    <article id={name} tabIndex={-1} className="eco-question-card" aria-labelledby={name + '-q'}>
      <p>
        <small>{domainName.get(exercise.domain)?.[lang]}</small>
        {deepDive ? (
          <>
            {' '}
            <span className="ds-badge" data-kind="violet">
              {DEEP_DIVE_LABEL[lang]}
            </span>
          </>
        ) : null}
      </p>
      {deepDive ? (
        <p>
          <small>{DEEP_DIVE_NOTE[lang]}</small>
        </p>
      ) : null}
      <p>{exercise.scenario[lang]}</p>
      <fieldset className="eco-assessment-options" disabled={done}>
        <legend id={name + '-q'}>{exercise.question[lang]}</legend>
        {exercise.options.map((option, index) => (
          <label key={index} className="eco-assessment-option">
            <input type="radio" name={name} checked={choice === index} onChange={() => setChoice(index)} />{' '}
            <span>{option.text[lang]}</span>
          </label>
        ))}
      </fieldset>
      {!done ? (
        <div className="eco-actions">
          <button
            type="button"
            className="ds-btn ds-btn-primary"
            disabled={choice === null}
            onClick={() => {
              if (choice === null) return;
              setDone(true);
              recordAnswer(exercise.id, choice === exercise.answer);
            }}
          >
            {it ? 'Rispondi' : 'Answer'}
          </button>
        </div>
      ) : (
        <div aria-live="polite">
          <div className="eco-assessment-feedback" data-correct={choice === exercise.answer}>
            <span aria-hidden="true">{choice === exercise.answer ? '✓' : '✗'}</span>
            <p role="status">
              <strong>
                {choice === exercise.answer
                  ? it
                    ? 'Risposta corretta.'
                    : 'Correct answer.'
                  : it
                    ? 'Risposta non corretta.'
                    : 'Incorrect answer.'}
              </strong>
            </p>
          </div>
          <h3>{it ? 'Spiegazione di ogni opzione' : 'Explanation of every option'}</h3>
          <ul>
            {exercise.options.map((option, index) => (
              <li key={index} className="eco-assessment-feedback" data-correct={index === exercise.answer}>
                <strong>
                  {index === exercise.answer ? '✓ ' : '✗ '}
                  {index === choice ? (it ? 'La tua scelta: ' : 'Your choice: ') : ''}
                </strong>
                {option.text[lang]} — {option.why[lang]}
              </li>
            ))}
          </ul>
          <p>
            <a href={'#guide/' + exercise.guide}>
              {it ? 'Guida' : 'Guide'}: {titles.get(exercise.guide)?.[lang] ?? exercise.guide}
            </a>
          </p>
        </div>
      )}
    </article>
  );
}

export function Assessment({ lang, focus }: { lang: Language; focus?: string | undefined }) {
  const it = lang === 'it';
  // `#assessment/path-<id>`: the closing check of a learning path, only its cases.
  const pathId = PATH_IDS.find((id) => 'path-' + id === focus) as PathId | undefined;
  const path = pathId ? LEARNING_PATHS[pathId] : undefined;
  const shown = path ? EXERCISES.filter((e) => path.synthesis.includes(e.id)) : EXERCISES;
  const progress = useStore((s) => s.assessment);
  const resetAssessment = useStore((s) => s.resetAssessment);
  const resetAssessmentFor = useStore((s) => s.resetAssessmentFor);
  // Changing the key remounts the cards, clearing their local choices after a reset.
  const [round, setRound] = useState(0);
  const [index, setIndex] = useState(0);
  const [all, setAll] = useState(false);
  const current = Math.min(index, Math.max(0, shown.length - 1));
  const pendingFocus = useRef(false);
  // Move focus to the exercise the learner navigated to, so keyboard and screen-reader
  // users land on the new question. Only on explicit navigation (prev/next/select),
  // never on first render or when switching view mode, so it does not fight their place.
  useEffect(() => {
    if (!pendingFocus.current || all) {
      pendingFocus.current = false;
      return;
    }
    pendingFocus.current = false;
    const target = shown[current];
    if (target) document.getElementById('exercise-' + target.id)?.focus();
  }, [current, all, shown]);
  // Scope the counters and the review to the cases on screen: on a path's closing
  // check they cover only that path, so one path never shows or clears another's results.
  const answered = shown.filter((e) => progress[e.id]);
  const correct = answered.filter((e) => progress[e.id]?.correct).length;
  const wrong = answered.filter((e) => progress[e.id] && !progress[e.id]?.correct);
  return (
    <div className="eco-assessment-shell">
      <header className="eco-assessment-head">
        <p className="ds-eyebrow">BiteRadar</p>
        <h1 className="ds-h1">
          {path
            ? (it ? 'Verifica di sintesi: ' : 'Closing check: ') + path.title[lang]
            : it
              ? 'Verifica'
              : 'Assessment'}
        </h1>
        {path && (
          <p>
            <a href="#overview">{it ? '← Torna ai percorsi' : '← Back to the paths'}</a>
            {' · '}
            <a href="#assessment">{it ? 'Tutta la Verifica' : 'Whole assessment'}</a>
          </p>
        )}
        <p className="ds-lead">
          {it
            ? 'Esercizi basati su scenari con dati sintetici. Scegli una risposta: ogni opzione ha una spiegazione e gli errori finiscono nel ripasso.'
            : 'Scenario-based exercises on synthetic data. Pick an answer: every option is explained and mistakes land in the review list.'}
        </p>
      </header>
      <section className="eco-controls" aria-label={it ? 'Progressi' : 'Progress'}>
        <p role="status">
          {it
            ? `${answered.length} di ${shown.length} svolti · ${correct} corretti`
            : `${answered.length} of ${shown.length} done · ${correct} correct`}
        </p>
        <p>
          <small>
            {it
              ? 'In locale si salvano solo l’id dell’esercizio, l’esito e il giorno. Nessun testo libero, nessuna email.'
              : 'Only the exercise id, the outcome and the day are stored locally. No free text, no email.'}
          </small>
        </p>
        <button
          type="button"
          className="ds-btn ds-btn--sm"
          onClick={() => {
            const message = path
              ? it
                ? `Azzerare le risposte di «${path.title[lang]}»? Gli altri percorsi restano.`
                : `Reset the answers for “${path.title[lang]}”? The other paths are kept.`
              : it
                ? 'Azzerare TUTTE le risposte della Verifica?'
                : 'Reset ALL assessment answers?';
            if (!window.confirm(message)) return;
            if (path) {
              resetAssessmentFor(shown.map((e) => e.id));
            } else {
              resetAssessment();
            }
            setRound((value) => value + 1);
            setIndex(0);
          }}
        >
          {path ? (it ? 'Azzera questo percorso' : 'Reset this path') : it ? 'Azzera tutto' : 'Reset all'}
        </button>
      </section>
      <EcosystemQuestionNav
        lang={lang}
        count={shown.length}
        index={current}
        onChange={(i) => {
          pendingFocus.current = true;
          setIndex(i);
        }}
        all={all}
        onAllChange={setAll}
        answered={shown.filter((e) => progress[e.id]).length}
        labels={shown.map((e) => domainName.get(e.domain)?.[lang] ?? '')}
      />
      {shown.map((exercise, n) => (
        <div key={exercise.id + round} hidden={!all && n !== current}>
          <ExerciseCard exercise={exercise} lang={lang} />
        </div>
      ))}
      <section className="eco-assessment-review" aria-label={it ? 'Ripasso' : 'Review'}>
        <h2>{it ? 'Ripasso' : 'Review'}</h2>
        {wrong.length === 0 ? (
          <p>
            {it
              ? 'Nessun esercizio da ripassare: le risposte sbagliate compaiono qui.'
              : 'Nothing to review: wrong answers appear here.'}
          </p>
        ) : (
          <>
            <p>{it ? 'Esercizi con risposta errata più recente:' : 'Exercises most recently answered wrongly:'}</p>
            <ul>
              {wrong.map((e) => (
                <li key={e.id}>
                  {e.question[lang]}{' '}
                  <a href={'#guide/' + e.guide}>
                    {it ? 'Apri la guida' : 'Open the guide'}: {titles.get(e.guide)?.[lang] ?? e.guide}
                  </a>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </div>
  );
}

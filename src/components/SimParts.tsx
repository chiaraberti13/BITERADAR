import { useState } from 'react';
import type { Language } from '../types';
import type { Confidence, Hypothesis, SimMode, Tone } from '../sim/br001';

/** Parts shared by the interactive simulations: perspective switch, analyst notebook, outcome card. */
const hypotheses: Hypothesis[] = ['suspicious', 'legitimate', 'insufficient'];
const confidences: Confidence[] = ['low', 'medium', 'high'];
import { NextSteps } from './NextSteps';
import { Continuation } from './Continuation';
import type { PracticeId } from '../content/practice';
import type { SceneVariant } from '../sim/variant';
import { GLOSSARY_TERMS } from '../content/glossaryTerms';

/** Contextual glossary: links from a simulation to the terms it exercises. */
export function GlossaryLinks({ lang, ids }: { lang: Language; ids: string[] }) {
  const label = lang === 'it' ? 'Nel glossario' : 'In the glossary';
  return (
    <p>
      <small>
        {label}:{' '}
        {ids.map((id, i) => (
          <span key={id}>
            {i > 0 ? ', ' : ''}
            <a href={'#glossary/' + id}>{GLOSSARY_TERMS.find((t) => t.id === id)?.term ?? id}</a>
          </span>
        ))}
      </small>
    </p>
  );
}

/** Terms for use while playing: what each is, never what to decide. Opens on demand so it does not steer the answer. */
export function TermHelp({ lang, ids }: { lang: Language; ids: string[] }) {
  const terms = ids.map((id) => GLOSSARY_TERMS.find((t) => t.id === id)).filter((t) => t !== undefined);
  return (
    <details className="term-help">
      <summary>{lang === 'it' ? 'Termini utili in questa scena' : 'Useful terms in this scene'}</summary>
      <dl>
        {terms.map((t) => (
          <div key={t.id}>
            <dt>
              <a href={'#glossary/' + t.id}>{t.term}</a>
              {t.name ? <small> · {t.name}</small> : null}
            </dt>
            <dd>{t.definition[lang]}</dd>
          </div>
        ))}
      </dl>
    </details>
  );
}

const tx = (lang: Language) => (it: string, en: string) => (lang === 'it' ? it : en);

export function PerspectiveSwitch({
  lang,
  mode,
  onChange
}: {
  lang: Language;
  mode: SimMode;
  onChange: (m: SimMode) => void;
}) {
  const x = tx(lang);
  return (
    <div role="group" aria-label={x('Prospettiva', 'Perspective')} className="lab-tracks">
      {(['citizen', 'analyst'] as const).map((m) => (
        <button
          key={m}
          type="button"
          className="ds-btn ds-btn--sm"
          aria-pressed={mode === m}
          onClick={() => onChange(m)}
        >
          {m === 'citizen' ? x('Nella scena', 'In the scene') : x('Guarda come un analista', 'Look like an analyst')}
        </button>
      ))}
    </div>
  );
}

interface Inspect {
  title: Record<Language, string>;
  observation: Record<Language, string>;
  limit: Record<Language, string>;
}

export function AnalystNotebook<E extends string>({
  lang,
  evidence,
  inspect,
  hypothesis,
  confidence,
  ended,
  onHypothesis
}: {
  lang: Language;
  evidence: E[];
  inspect: Record<E, Inspect>;
  hypothesis?: Hypothesis;
  confidence?: Confidence;
  ended: boolean;
  onHypothesis: (h: Hypothesis, c: Confidence) => void;
}) {
  const x = tx(lang);
  const [draft, setDraft] = useState<{ h: Hypothesis; c: Confidence }>({ h: 'suspicious', c: 'medium' });
  // Written reasoning: kept only in this component's memory, never stored or sent.
  const [note, setNote] = useState('');
  const [cited, setCited] = useState<string[]>([]);
  // A retry empties the evidence: reset the note while rendering (no effect needed).
  const [hadEvidence, setHadEvidence] = useState(false);
  if (hadEvidence !== evidence.length > 0) {
    setHadEvidence(evidence.length > 0);
    if (evidence.length === 0) {
      setNote('');
      setCited([]);
    }
  }
  const all = Object.keys(inspect) as E[];
  const missed = all.filter((e) => !evidence.includes(e));
  return (
    <div className="card">
      <h2>{x('Taccuino delle evidenze', 'Evidence notebook')}</h2>
      {evidence.length === 0 ? (
        <p>{x('Usa gli strumenti per raccogliere osservazioni.', 'Use the tools to collect observations.')}</p>
      ) : (
        <ul>
          {evidence.map((e) => (
            <li key={e}>
              <strong>{inspect[e].title[lang]}:</strong> {inspect[e].observation[lang]}{' '}
              <small>
                ({x('cosa non si può dedurre', 'what cannot be inferred')}: {inspect[e].limit[lang]})
              </small>
            </li>
          ))}
        </ul>
      )}
      {evidence.length > 0 && !ended && (
        <fieldset>
          <legend>{x('Ipotesi', 'Hypothesis')}</legend>
          {hypotheses.map((h) => (
            <label key={h} className="assess-option">
              <input type="radio" name="hyp" checked={draft.h === h} onChange={() => setDraft({ ...draft, h })} />{' '}
              {h === 'suspicious'
                ? x('Sospetto da verificare', 'Suspicious, to verify')
                : h === 'legitimate'
                  ? x('Probabilmente legittimo', 'Probably legitimate')
                  : x('Dati insufficienti', 'Insufficient data')}
            </label>
          ))}
          <label>
            {x('Confidenza', 'Confidence')}{' '}
            <select value={draft.c} onChange={(e) => setDraft({ ...draft, c: e.target.value as Confidence })}>
              {confidences.map((c) => (
                <option key={c} value={c}>
                  {c === 'low' ? x('Bassa', 'Low') : c === 'medium' ? x('Media', 'Medium') : x('Alta', 'High')}
                </option>
              ))}
            </select>
          </label>{' '}
          <p>
            <label htmlFor="analyst-note">
              {x(
                'Perché? Scrivi in due righe che cosa hai osservato, che cosa non prova e come lo verificheresti (facoltativo: resta solo in questa pagina, non viene salvato né inviato).',
                'Why? Write two lines on what you observed, what it does not prove and how you would verify it (optional: it stays on this page only, it is neither saved nor sent).'
              )}
            </label>
            <textarea
              id="analyst-note"
              className="ds-textarea analyst-note"
              rows={3}
              maxLength={400}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </p>
          <button type="button" className="ds-btn ds-btn--sm" onClick={() => onHypothesis(draft.h, draft.c)}>
            {x('Registra l’ipotesi', 'Record the hypothesis')}
          </button>
          {hypothesis && (
            <p role="status">
              {x('Ipotesi registrata', 'Hypothesis recorded')}: <strong>{hypothesis}</strong> ({confidence})
            </p>
          )}
        </fieldset>
      )}
      {ended && evidence.length > 0 && (
        <section aria-labelledby="analyst-compare">
          <h3 id="analyst-compare">{x('Confronta il tuo ragionamento', 'Compare your reasoning')}</h3>
          {note.trim() ? (
            <>
              <blockquote>{note}</blockquote>
              <p>
                {x(
                  'Spunta le osservazioni che il tuo testo già citava. Non c’è un punteggio: serve a vedere che cosa mancava.',
                  'Tick the observations your text already mentioned. There is no score: it shows what was missing.'
                )}
              </p>
              <ul className="compare-list">
                {all.map((e) => (
                  <li key={e}>
                    <label>
                      <input
                        type="checkbox"
                        checked={cited.includes(e)}
                        onChange={() => setCited(cited.includes(e) ? cited.filter((c) => c !== e) : [...cited, e])}
                      />{' '}
                      <strong>{inspect[e].title[lang]}:</strong> {inspect[e].observation[lang]}{' '}
                      <small>
                        ({x('non prova', 'does not prove')}: {inspect[e].limit[lang]})
                      </small>
                    </label>
                  </li>
                ))}
              </ul>
              <p role="status">
                {x(
                  `Hai citato ${cited.length} ${cited.length === 1 ? 'osservazione' : 'osservazioni'} su ${all.length}. Un buon ragionamento contiene un fatto osservato, ciò che non prova e una verifica indipendente.`,
                  `You cited ${cited.length} of ${all.length} ${all.length === 1 ? 'observation' : 'observations'}. A good reasoning has an observed fact, what it does not prove and an independent check.`
                )}
              </p>
            </>
          ) : (
            <p>
              {x(
                'Non hai scritto il ragionamento: la prossima volta provaci, anche con due righe. Scrivere obbliga a separare i fatti dalle supposizioni.',
                'You did not write your reasoning: next time try, even with two lines. Writing forces you to separate facts from assumptions.'
              )}
            </p>
          )}
          {missed.length > 0 && (
            <>
              <h4>{x('Che cosa non avevi controllato', 'What you had not checked')}</h4>
              <ul>
                {missed.map((e) => (
                  <li key={e}>
                    <strong>{inspect[e].title[lang]}:</strong> {inspect[e].observation[lang]}
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      )}
    </div>
  );
}

export function OutcomeCard({
  lang,
  simId,
  variant,
  decisionKey,
  decision,
  concepts,
  terms,
  review,
  independentLabel,
  onRetry
}: {
  lang: Language;
  simId: PracticeId;
  variant: SceneVariant;
  /** The first decision, so a scam scene can continue with its chain of consequences. */
  decisionKey?: string | null;
  decision: { tone: Tone; consequence: Record<Language, string>; debrief: Record<Language, string> };
  concepts: Record<Language, string>;
  terms: string[];
  review: { calibrated: boolean; hypothesisOk: boolean; independent: boolean } | null;
  independentLabel: { yes: [string, string]; no: [string, string] };
  onRetry: () => void;
}) {
  const x = tx(lang);
  const outcome = {
    appropriate: x('Decisione appropriata', 'Appropriate decision'),
    incomplete: x('Decisione prudente, ma incompleta', 'Prudent, but incomplete'),
    risky: x('Decisione potenzialmente rischiosa', 'Potentially risky decision')
  };
  const ind = review?.independent ? independentLabel.yes : independentLabel.no;
  return (
    <div className="card" role="status">
      <h2>{outcome[decision.tone]}</h2>
      <p>{decision.consequence[lang]}</p>
      <p>{decision.debrief[lang]}</p>
      <Continuation id={simId} decision={decisionKey} variant={variant} lang={lang} />
      <NextSteps id={simId} tone={decision.tone} variant={variant} lang={lang} />
      {review && (
        <>
          <h3>{x('Revisione dell’analista', 'Analyst review')}</h3>
          <ul>
            <li>
              {review.calibrated
                ? x('Confidenza calibrata.', 'Calibrated confidence.')
                : x(
                    'Confidenza troppo alta per le evidenze raccolte.',
                    'Confidence too high for the evidence collected.'
                  )}
            </li>
            <li>
              {review.hypothesisOk
                ? x('L’ipotesi resta un’ipotesi, non una prova.', 'The hypothesis stays a hypothesis, not proof.')
                : x(
                    'Un’ipotesi di legittimità non è sostenuta da queste evidenze.',
                    'A legitimacy hypothesis is not supported by this evidence.'
                  )}
            </li>
            <li>{x(ind[0], ind[1])}</li>
          </ul>
        </>
      )}
      <small>
        {x('Concetti associati', 'Related concepts')}: {concepts[lang]}.
      </small>
      <GlossaryLinks lang={lang} ids={terms} />
      <p>
        <button type="button" className="ds-btn" onClick={onRetry}>
          {x('Ripeti simulazione', 'Repeat simulation')}
        </button>
      </p>
    </div>
  );
}

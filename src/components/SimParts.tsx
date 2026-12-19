import { useState } from 'react';
import type { Language } from '../types';
import type { Confidence, Hypothesis, SimMode, Tone } from '../sim/br001';

/** Parts shared by the interactive simulations: perspective switch, analyst notebook, outcome card. */
const hypotheses: Hypothesis[] = ['suspicious', 'legitimate', 'insufficient'];
const confidences: Confidence[] = ['low', 'medium', 'high'];
import { InlineTerms } from './InlineTerms';
import { NextSteps } from './NextSteps';
import { Continuation } from './Continuation';
import type { PracticeId } from '../content/practice';
import type { SceneVariant } from '../sim/variant';
import { GLOSSARY_TERMS } from '../content/glossaryTerms';
import { useStore } from '../store';
import { simText } from '../i18n/simText';
import { LEARNING_TEXT } from '../i18n/ui/learning';
import { SIM_PARTS_TEXT, citedSummary } from '../i18n/sim/simParts';

/** Contextual glossary: links from a simulation to the terms it exercises. */
export function GlossaryLinks({ lang, ids }: { lang: Language; ids: string[] }) {
  const label = simText(SIM_PARTS_TEXT, lang)('in-the-glossary');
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

/** Number of simulations tried after which the assisted mode (terms opened by default) switches itself off. */
export const ASSISTED_UNTIL = 3;

/** Terms for use while playing: what each is, never what to decide. Opens on demand so it does not steer the answer. */
export function TermHelp({ lang, ids }: { lang: Language; ids: string[] }) {
  const terms = ids.map((id) => GLOSSARY_TERMS.find((t) => t.id === id)).filter((t) => t !== undefined);
  const t = simText(SIM_PARTS_TEXT, lang);
  // Assisted mode (AN-19): during the very first simulations the help announces itself (the scene stays above
  // the fold, so it is not forced open); the cue disappears once a few simulations have been tried.
  const assisted = useStore((s) => Object.keys(s.practice).length < ASSISTED_UNTIL);
  return (
    <details className={assisted ? 'term-help term-help--assisted' : 'term-help'}>
      <summary>
        {t('useful-terms-in-this-scene')}
        {assisted ? ` · ${t('assisted-note')}` : ''}
      </summary>
      <dl>
        {terms.map((term) => (
          <div key={term.id}>
            <dt>
              <a href={'#glossary/' + term.id}>{term.term}</a>
              {term.name ? <small> · {term.name}</small> : null}
            </dt>
            <dd>
              {(term.plain ?? term.definition)[lang]}{' '}
              <a className="term-guide-link" href={'#guide/' + term.guide}>
                {simText(LEARNING_TEXT, lang)('open-guide')}: {term.term}
              </a>
            </dd>
          </div>
        ))}
      </dl>
    </details>
  );
}

export function PerspectiveSwitch({
  lang,
  mode,
  onChange
}: {
  lang: Language;
  mode: SimMode;
  onChange: (m: SimMode) => void;
}) {
  const t = simText(SIM_PARTS_TEXT, lang);
  return (
    <div role="group" aria-label={t('perspective')} className="lab-tracks">
      {(['citizen', 'analyst'] as const).map((m) => (
        <button
          key={m}
          type="button"
          className="ds-btn ds-btn--sm"
          aria-pressed={mode === m}
          onClick={() => onChange(m)}
        >
          {m === 'citizen' ? t('in-the-scene') : t('look-like-an-analyst')}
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
  onHypothesis,
  analyst = true
}: {
  lang: Language;
  analyst?: boolean;
  evidence: E[];
  inspect: Record<E, Inspect>;
  hypothesis?: Hypothesis;
  confidence?: Confidence;
  ended: boolean;
  onHypothesis: (h: Hypothesis, c: Confidence) => void;
}) {
  const t = simText(SIM_PARTS_TEXT, lang);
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
    <div className="card evidence-notebook">
      <h2>{t('evidence-notebook')}</h2>
      {evidence.length === 0 ? (
        <p>{t('use-the-tools-to-collect-observations')}</p>
      ) : (
        <ul>
          {evidence.map((e) => (
            <li key={e}>
              <strong>{inspect[e].title[lang]}:</strong> {inspect[e].observation[lang]}{' '}
              <small>
                ({t('what-cannot-be-inferred')}: {inspect[e].limit[lang]})
              </small>
            </li>
          ))}
        </ul>
      )}
      {analyst && evidence.length > 0 && !ended && (
        <fieldset>
          <legend>{t('hypothesis')}</legend>
          {hypotheses.map((h) => (
            <label key={h} className="assess-option">
              <input type="radio" name="hyp" checked={draft.h === h} onChange={() => setDraft({ ...draft, h })} />{' '}
              {h === 'suspicious'
                ? t('suspicious-to-verify')
                : h === 'legitimate'
                  ? t('probably-legitimate')
                  : t('insufficient-data')}
            </label>
          ))}
          <label>
            {t('confidence')}{' '}
            <select value={draft.c} onChange={(e) => setDraft({ ...draft, c: e.target.value as Confidence })}>
              {confidences.map((c) => (
                <option key={c} value={c}>
                  {c === 'low' ? t('low') : c === 'medium' ? t('medium') : t('high')}
                </option>
              ))}
            </select>
          </label>{' '}
          <p>
            <label htmlFor="analyst-note">{t('why-write-two-lines-on-what')}</label>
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
            {t('record-the-hypothesis')}
          </button>
          {hypothesis && (
            <p role="status">
              {t('hypothesis-recorded')}: <strong>{hypothesis}</strong> ({confidence})
            </p>
          )}
        </fieldset>
      )}
      {analyst && ended && evidence.length > 0 && (
        <section aria-labelledby="analyst-compare">
          <h3 id="analyst-compare">{t('compare-your-reasoning')}</h3>
          {note.trim() ? (
            <>
              <blockquote>{note}</blockquote>
              <p>{t('tick-the-observations-your-text-already')}</p>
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
                        ({t('does-not-prove')}: {inspect[e].limit[lang]})
                      </small>
                    </label>
                  </li>
                ))}
              </ul>
              <p role="status">{citedSummary(lang, cited.length, all.length)}</p>
            </>
          ) : (
            <p>{t('you-did-not-write-your-reasoning')}</p>
          )}
          {missed.length > 0 && (
            <>
              <h4>{t('what-you-had-not-checked')}</h4>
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
  const t = simText(SIM_PARTS_TEXT, lang);
  const outcome = {
    appropriate: t('appropriate-decision'),
    incomplete: t('prudent-but-incomplete'),
    risky: t('potentially-risky-decision')
  };
  const ind = review?.independent ? independentLabel.yes : independentLabel.no;
  return (
    <div className="card" role="status">
      <h2>{outcome[decision.tone]}</h2>
      <p>
        <InlineTerms lang={lang} text={decision.consequence[lang]} />
      </p>
      <p>
        <InlineTerms lang={lang} text={decision.debrief[lang]} />
      </p>
      <Continuation id={simId} decision={decisionKey} variant={variant} lang={lang} />
      <NextSteps id={simId} tone={decision.tone} variant={variant} lang={lang} />
      {review && (
        <>
          <h3>{t('analyst-review')}</h3>
          <ul>
            <li>{review.calibrated ? t('calibrated-confidence') : t('confidence-too-high-for-the-evidence')}</li>
            <li>
              {review.hypothesisOk
                ? t('the-hypothesis-stays-a-hypothesis-not')
                : t('a-legitimacy-hypothesis-is-not-supported')}
            </li>
            <li>{ind[lang === 'it' ? 0 : 1]}</li>
          </ul>
        </>
      )}
      <small>
        {t('related-concepts')}: {concepts[lang]}.
      </small>
      <GlossaryLinks lang={lang} ids={terms} />
      <p>
        <button type="button" className="ds-btn" onClick={onRetry}>
          {t('repeat-simulation')}
        </button>
      </p>
    </div>
  );
}

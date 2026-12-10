import { useReducer, useMemo } from 'react';
import type { Language } from '../types';
import {
  canCloseScenario,
  decisionOfScenario,
  initialScenario,
  reduceScenario,
  reviewScenario,
  type EndingId,
  type ScenarioDef
} from '../sim/scenario';
import { AnalystNotebook, OutcomeCard, PerspectiveSwitch, TermHelp } from './SimParts';
import { SimAbout } from './SimAbout';
import { SimNav } from './SimNav';
import { startVariant } from '../sim/variant';
import { useRecordPractice } from './useRecordPractice';
import './BrowserSim.css';

const ORDER: EndingId[] = ['comply', 'engage', 'hold', 'report', 'ignore'];

/** Generic player for a data-driven scenario: tools as views, evidence per tool, decisions, twin scenes. */
export default function ScenarioSim({ lang, def }: { lang: Language; def: ScenarioDef }) {
  const x = (it: string, en: string) => (lang === 'it' ? it : en);
  const reducer = useMemo(() => reduceScenario(def), [def]);
  const [s, dispatch] = useReducer(reducer, undefined, () => initialScenario(def, 'citizen', startVariant(def.id)));
  const analyst = s.mode === 'analyst';
  const locked = !!s.ending;
  const closable = canCloseScenario(s);
  const key = decisionOfScenario(def, s);
  const scene = def.scenes[s.variant];
  const text = key ? scene.decisions[key] : undefined;
  useRecordPractice(def.id, text?.tone, key, s.variant);
  const evidenceIds = Object.keys(def.evidence);
  const inspect = Object.fromEntries(
    evidenceIds.map((id) => [
      id,
      { title: def.evidence[id].title, observation: scene.evidence[id].observation, limit: scene.evidence[id].limit }
    ])
  );
  const here = evidenceIds.filter(
    (id) => def.evidence[id].view === s.view && (!def.evidence[id].analystOnly || analyst)
  );
  const heading = def.views.find((v) => v.id === s.view)?.heading;
  return (
    <section className="mailmock phonesim" aria-labelledby="scn-title">
      <p className="mm-ribbon" aria-hidden="true">
        {x('Simulazione', 'Simulation')} · {def.code}
      </p>
      <h1 id="scn-title">{def.title[lang]}</h1>
      <p>
        {x(
          'Una scena finta con persone, aziende e indirizzi inventati: non si paga, non si invia e non si apre nulla.',
          'A fake scene with invented people, companies and addresses: nothing is paid, sent or opened.'
        )}
      </p>
      <TermHelp lang={lang} ids={def.helpTerms} />
      <PerspectiveSwitch lang={lang} mode={s.mode} onChange={(mode) => dispatch({ type: 'mode', mode })} />
      <p>{analyst ? def.analystNote[lang] : def.intro[lang]}</p>

      <div className="bw ds-theme-day" role="group" aria-label={x('Scena simulata', 'Simulated scene')}>
        <div className="bw-bar" role="group" aria-label={x('Strumenti', 'Tools')}>
          <strong>{def.frame}</strong>
          {def.views.map((v) => (
            <button
              key={v.id}
              type="button"
              className="ds-btn ds-btn--sm"
              aria-pressed={s.view === v.id}
              disabled={locked}
              onClick={() => dispatch({ type: 'go', view: v.id })}
            >
              {v.label[lang]}
            </button>
          ))}
        </div>
        <div className="bw-page">
          {heading && <h2>{heading[lang]}</h2>}
          {scene.views[s.view].map((l, i) => (
            <p key={i}>
              {l.from ? <strong>{l.from[lang]}: </strong> : null}
              {l.text[lang]}
            </p>
          ))}
          {here.length > 0 && (
            <p>
              {here.map((id) => (
                <span key={id}>
                  <button
                    type="button"
                    className="ds-btn ds-btn--sm"
                    disabled={locked}
                    onClick={() => dispatch({ type: 'inspect', id })}
                  >
                    {def.evidence[id].label[lang]}
                  </button>{' '}
                </span>
              ))}
            </p>
          )}
          {here
            .filter((id) => s.evidence.includes(id))
            .map((id) => (
              <p key={id} role="status">
                {scene.evidence[id].observation[lang]}
              </p>
            ))}
        </div>
        <div className="bw-bar" role="group" aria-label={x('Cosa fai', 'What you do')}>
          {ORDER.map((id) => (
            <button
              key={id}
              type="button"
              className="ds-btn ds-btn--sm"
              disabled={!closable}
              onClick={() => dispatch({ type: 'close', ending: id })}
            >
              {def.endings[id][lang]}
            </button>
          ))}
        </div>
      </div>

      {analyst && (
        <AnalystNotebook
          lang={lang}
          evidence={s.evidence}
          inspect={inspect}
          hypothesis={s.hypothesis}
          confidence={s.confidence}
          ended={locked}
          onHypothesis={(hypothesis, confidence) => dispatch({ type: 'hypothesize', hypothesis, confidence })}
        />
      )}
      {text && (
        <OutcomeCard
          lang={lang}
          simId={def.id}
          variant={s.variant}
          decision={text}
          concepts={def.concepts}
          terms={def.terms}
          review={reviewScenario(def, s)}
          independentLabel={def.independentLabel}
          onRetry={() => dispatch({ type: 'retry' })}
        />
      )}
      <SimAbout lang={lang} tools={def.tools[lang]} />
      <SimNav current={def.id} lang={lang} />
    </section>
  );
}

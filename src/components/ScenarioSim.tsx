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
import { InlineTerms } from './InlineTerms';
import { simText } from '../i18n/simText';
import { SCENARIO_SIM_TEXT } from '../i18n/sim/scenarioSim';

const ORDER: EndingId[] = ['comply', 'engage', 'hold', 'report', 'ignore'];

/** Generic player for a data-driven scenario: tools as views, evidence per tool, decisions, twin scenes. */
export default function ScenarioSim({ lang, def }: { lang: Language; def: ScenarioDef }) {
  const t = simText(SCENARIO_SIM_TEXT, lang);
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
        {t('simulation')} · {def.code}
      </p>
      <h1 id="scn-title">{def.title[lang]}</h1>
      <p>{t('a-fake-scene-with-invented-people')}</p>
      <TermHelp lang={lang} ids={def.helpTerms} />
      <PerspectiveSwitch lang={lang} mode={s.mode} onChange={(mode) => dispatch({ type: 'mode', mode })} />
      <p>{analyst ? def.analystNote[lang] : def.intro[lang]}</p>

      <div className="scenario-session">
        <div className="bw ds-theme-day scenario-window" role="group" aria-label={t('simulated-scene')}>
          <div className="bw-bar" role="group" aria-label={t('tools')}>
            <strong className="scenario-frame">{def.frame}</strong>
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
          <div className="bw-page scenario-view" key={s.view}>
            {heading && <h2>{heading[lang]}</h2>}
            {scene.views[s.view].map((l, i) => (
              <p key={i} className={l.from ? 'scenario-message' : 'scenario-line'}>
                {l.from ? <strong>{l.from[lang]}: </strong> : null}
                <InlineTerms lang={lang} text={l.text[lang]} />
              </p>
            ))}
            {here.length > 0 && (
              <div className="scenario-inspect">
                {here.map((id) => (
                  <span key={id}>
                    <button
                      type="button"
                      className="ds-btn ds-btn--sm"
                      aria-pressed={s.evidence.includes(id)}
                      disabled={locked}
                      onClick={() => dispatch({ type: 'inspect', id })}
                    >
                      {def.evidence[id].label[lang]}
                    </button>{' '}
                  </span>
                ))}
              </div>
            )}
            {here
              .filter((id) => s.evidence.includes(id))
              .map((id) => (
                <p key={id} className="scenario-observation" role="status">
                  {scene.evidence[id].observation[lang]}
                </p>
              ))}
          </div>
          <div className="bw-bar" role="group" aria-label={t('what-you-do')}>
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

        {analyst ? (
          <AnalystNotebook
            lang={lang}
            evidence={s.evidence}
            inspect={inspect}
            hypothesis={s.hypothesis}
            confidence={s.confidence}
            ended={locked}
            onHypothesis={(hypothesis, confidence) => dispatch({ type: 'hypothesize', hypothesis, confidence })}
          />
        ) : (
          <aside className="card scenario-notebook" aria-label={t('notebook')}>
            <h2>{t('notebook')}</h2>
            <p role="status">
              {t('observations')}: {s.evidence.length}
            </p>
            {s.evidence.length === 0 ? (
              <p>{t('empty-notebook')}</p>
            ) : (
              <ul>
                {s.evidence.map((id) => (
                  <li key={id} className="scenario-observation">
                    <strong>{inspect[id].title[lang]}</strong>
                    <p>{inspect[id].observation[lang]}</p>
                    <small>
                      {t('limit')}: {inspect[id].limit[lang]}
                    </small>
                  </li>
                ))}
              </ul>
            )}
          </aside>
        )}
      </div>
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

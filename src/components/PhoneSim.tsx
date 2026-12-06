import { useReducer, useState } from 'react';
import type { Language } from '../types';
import { BR001, type Confidence, type Decision, type Hypothesis } from '../sim/br001';
import { canDecide, initialSim, reduceSim, reviewAnalyst } from '../sim/engine';

const text = {
  it: {
    title: 'Telefono virtuale · SMS di consegna',
    badge: 'Simulazione',
    intro:
      'Un telefono finto con dati inventati: tocca il contatto o il collegamento per ispezionarli, poi decidi. Nulla viene aperto, inviato o salvato.',
    mode: 'Prospettiva',
    citizen: 'Cittadino',
    analyst: 'Analista',
    citizenNote: 'Modalità cittadino: riconosci il rischio e scegli come comportarti.',
    phone: 'Telefono simulato',
    today: 'Oggi',
    infoBtn: 'Info contatto',
    notebook: 'Taccuino delle evidenze',
    empty: 'Ispeziona il contatto o il collegamento per raccogliere osservazioni.',
    fact: 'Osservazione (fatto)',
    limit: 'Cosa non si può dedurre',
    hypothesis: 'Ipotesi',
    hyp: {
      suspicious: 'Sospetto da verificare',
      legitimate: 'Probabilmente legittimo',
      insufficient: 'Dati insufficienti'
    },
    confidence: 'Confidenza',
    conf: { low: 'Bassa', medium: 'Media', high: 'Alta' },
    record: 'Registra l’ipotesi',
    decide: 'Come decidi di comportarti?',
    outcome: {
      appropriate: 'Decisione appropriata',
      incomplete: 'Decisione prudente, ma incompleta',
      risky: 'Decisione potenzialmente rischiosa'
    },
    concepts: 'Concetti associati',
    review: 'Revisione dell’analista',
    rev: {
      calibrated: [
        'Confidenza calibrata: due osservazioni non bastano per «alta».',
        'Confidenza troppo alta: due osservazioni non bastano per «alta».'
      ],
      hypothesisOk: [
        'L’ipotesi resta un’ipotesi, non una prova.',
        'Un’ipotesi di legittimità non è sostenuta da queste evidenze.'
      ],
      inspectedBoth: [
        'Hai ispezionato sia il contatto sia il collegamento.',
        'Non hai ispezionato tutte le evidenze disponibili.'
      ]
    },
    retry: 'Ripeti simulazione',
    hint: 'La scelta migliore non dipende dal sapere con certezza che sia una truffa.'
  },
  en: {
    title: 'Virtual phone · delivery SMS',
    badge: 'Simulation',
    intro:
      'A fake phone with invented data: tap the contact or the link to inspect them, then decide. Nothing is opened, sent or saved.',
    mode: 'Perspective',
    citizen: 'Citizen',
    analyst: 'Analyst',
    citizenNote: 'Citizen mode: recognise the risk and choose how to behave.',
    phone: 'Simulated phone',
    today: 'Today',
    infoBtn: 'Contact info',
    notebook: 'Evidence notebook',
    empty: 'Inspect the contact or the link to collect observations.',
    fact: 'Observation (fact)',
    limit: 'What cannot be inferred',
    hypothesis: 'Hypothesis',
    hyp: { suspicious: 'Suspicious, to verify', legitimate: 'Probably legitimate', insufficient: 'Insufficient data' },
    confidence: 'Confidence',
    conf: { low: 'Low', medium: 'Medium', high: 'High' },
    record: 'Record the hypothesis',
    decide: 'How do you decide to behave?',
    outcome: {
      appropriate: 'Appropriate decision',
      incomplete: 'Prudent, but incomplete',
      risky: 'Potentially risky decision'
    },
    concepts: 'Related concepts',
    review: 'Analyst review',
    rev: {
      calibrated: [
        'Calibrated confidence: two observations are not enough for “high”.',
        'Confidence too high: two observations are not enough for “high”.'
      ],
      hypothesisOk: [
        'The hypothesis stays a hypothesis, not proof.',
        'A legitimacy hypothesis is not supported by this evidence.'
      ],
      inspectedBoth: ['You inspected both the contact and the link.', 'You did not inspect all the available evidence.']
    },
    retry: 'Repeat simulation',
    hint: 'The best choice does not depend on knowing for sure that it is a scam.'
  }
} as const;

const decisions: Decision[] = ['open', 'reply', 'verify', 'delete'];
const hypotheses: Hypothesis[] = ['suspicious', 'legitimate', 'insufficient'];
const confidences: Confidence[] = ['low', 'medium', 'high'];

export default function PhoneSim({ lang }: { lang: Language }) {
  const t = text[lang];
  const [state, dispatch] = useReducer(reduceSim, undefined, () => initialSim());
  const [draft, setDraft] = useState<{ h: Hypothesis; c: Confidence }>({ h: 'suspicious', c: 'medium' });
  const sender = state.inspected.includes('sender');
  const link = state.inspected.includes('link');
  const picked = state.decision ? BR001.decisions[state.decision] : null;
  const review = reviewAnalyst(state);
  return (
    <section className="mailmock phonesim" aria-labelledby="phonesim-title">
      <p className="mm-ribbon" aria-hidden="true">
        {t.badge}
      </p>
      <h1 id="phonesim-title">
        {t.title} · {BR001.id}
      </h1>
      <p>{t.intro}</p>
      <div role="group" aria-label={t.mode} className="lab-tracks">
        {(['citizen', 'analyst'] as const).map((m) => (
          <button
            key={m}
            type="button"
            className="ds-btn ds-btn--sm"
            aria-pressed={state.mode === m}
            onClick={() => dispatch({ type: 'mode', mode: m })}
          >
            {t[m]}
          </button>
        ))}
      </div>
      <p>{state.mode === 'citizen' ? t.citizenNote : BR001.analystNote[lang]}</p>
      <div className="phone ds-theme-day phone-sms" role="group" aria-label={t.phone}>
        <div className="ph-status" aria-hidden="true">
          <span>{BR001.time}</span>
          <span>SMS · {lang === 'it' ? 'simulato' : 'simulated'}</span>
        </div>
        <div className="ph-head">
          <span className="ph-back" aria-hidden="true">
            ‹
          </span>
          <span className="ph-avatar" aria-hidden="true">
            S
          </span>
          <button
            type="button"
            className="ph-who"
            aria-expanded={sender}
            disabled={!!state.decision}
            onClick={() => dispatch({ type: 'inspect', what: 'sender' })}
          >
            <b>{BR001.contact[lang]}</b>
            <small>{BR001.contactSub[lang]}</small>
            <span className="mm-sr"> — {t.infoBtn}</span>
          </button>
        </div>
        {sender && (
          <div className="ph-info">
            <p>
              <strong>{BR001.inspect.sender.title[lang]}</strong>
            </p>
            <p>{BR001.inspect.sender.observation[lang]}</p>
          </div>
        )}
        <div className="ph-body">
          <p className="ph-day">
            {t.today}, {BR001.time}
          </p>
          <div className="ph-msg ph-them">
            <span>{BR001.message[lang]} </span>
            <button
              type="button"
              className="ph-link"
              aria-expanded={link}
              disabled={!!state.decision}
              onClick={() => dispatch({ type: 'inspect', what: 'link' })}
            >
              {BR001.linkLabel[lang]}
            </button>
          </div>
          {link && (
            <div className="ph-info">
              <p>
                <strong>{BR001.inspect.link.title[lang]}</strong>
              </p>
              <p>
                <code>{BR001.linkHost.replace(/\./g, '[.]')}</code>
              </p>
              <p>{BR001.inspect.link.observation[lang]}</p>
            </div>
          )}
        </div>
      </div>
      {state.mode === 'analyst' && (
        <div className="card">
          <h2>{t.notebook}</h2>
          {state.inspected.length === 0 ? (
            <p>{t.empty}</p>
          ) : (
            <ul>
              {state.inspected.map((what) => (
                <li key={what}>
                  <strong>{t.fact}:</strong> {BR001.inspect[what].observation[lang]}{' '}
                  <small>
                    ({t.limit}: {BR001.inspect[what].limit[lang]})
                  </small>
                </li>
              ))}
            </ul>
          )}
          {state.inspected.length > 0 && !state.decision && (
            <fieldset>
              <legend>{t.hypothesis}</legend>
              {hypotheses.map((h) => (
                <label key={h} className="assess-option">
                  <input type="radio" name="hyp" checked={draft.h === h} onChange={() => setDraft({ ...draft, h })} />{' '}
                  {t.hyp[h]}
                </label>
              ))}
              <label>
                {t.confidence}{' '}
                <select value={draft.c} onChange={(e) => setDraft({ ...draft, c: e.target.value as Confidence })}>
                  {confidences.map((c) => (
                    <option key={c} value={c}>
                      {t.conf[c]}
                    </option>
                  ))}
                </select>
              </label>{' '}
              <button
                type="button"
                className="ds-btn ds-btn--sm"
                onClick={() => dispatch({ type: 'hypothesize', hypothesis: draft.h, confidence: draft.c })}
              >
                {t.record}
              </button>
              {state.hypothesis && (
                <p role="status">
                  {t.hypothesis}: <strong>{t.hyp[state.hypothesis]}</strong> ({t.conf[state.confidence!]})
                </p>
              )}
            </fieldset>
          )}
        </div>
      )}
      <fieldset disabled={!!state.decision}>
        <legend>{t.decide}</legend>
        {decisions.map((d) => (
          <label key={d} className="assess-option">
            <input
              type="radio"
              name="decision"
              checked={state.decision === d}
              disabled={!canDecide(state) && !state.decision}
              onChange={() => dispatch({ type: 'decide', decision: d })}
            />{' '}
            {BR001.decisions[d].label[lang]}
          </label>
        ))}
      </fieldset>
      {picked && (
        <div className="card" role="status">
          <h2>{t.outcome[picked.tone]}</h2>
          <p>{picked.consequence[lang]}</p>
          <p>{picked.debrief[lang]}</p>
          {review && (
            <>
              <h3>{t.review}</h3>
              <ul>
                <li>{t.rev.calibrated[review.calibrated ? 0 : 1]}</li>
                <li>{t.rev.hypothesisOk[review.hypothesisOk ? 0 : 1]}</li>
                <li>{t.rev.inspectedBoth[review.inspectedBoth ? 0 : 1]}</li>
              </ul>
            </>
          )}
          <small>
            {t.concepts}: {BR001.concepts[lang]}. {t.hint}
          </small>
          <p>
            <button type="button" className="ds-btn" onClick={() => dispatch({ type: 'retry' })}>
              {t.retry}
            </button>
          </p>
        </div>
      )}
    </section>
  );
}

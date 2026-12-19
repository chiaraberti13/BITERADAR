import { useReducer } from 'react';
import type { Language } from '../types';
import { BR006, qrDecisionText, qrInspect, qrScene } from '../sim/br006';
import { canClose, decisionOfQr, initialQr, reduceQr, reviewQr, type QrView } from '../sim/qrsim';
import { AnalystNotebook, OutcomeCard, PerspectiveSwitch, TermHelp } from './SimParts';
import { SimAbout } from './SimAbout';
import { SimNav } from './SimNav';
import { startVariant } from '../sim/variant';
import { useRecordPractice } from './useRecordPractice';
import './BrowserSim.css';
import { simText } from '../i18n/simText';
import { QR_SIM_TEXT } from '../i18n/sim/qrSim';

export default function QrSim({ lang }: { lang: Language }) {
  const t = simText(QR_SIM_TEXT, lang);
  const [s, dispatch] = useReducer(reduceQr, undefined, () => initialQr('citizen', startVariant('br-006')));
  const analyst = s.mode === 'analyst';
  const locked = !!s.ending;
  const closable = canClose(s);
  const decision = decisionOfQr(s);
  const scene = qrScene(s.variant);
  useRecordPractice('br-006', decision ? qrDecisionText(s.variant, decision).tone : undefined, decision, s.variant);
  const views: { id: QrView; label: string }[] = [
    { id: 'meter', label: t('parking-meter') },
    { id: 'scanner', label: t('qr-reader') },
    { id: 'official', label: t('official-app') }
  ];
  return (
    <section className="mailmock phonesim" aria-labelledby="qr-title">
      <p className="mm-ribbon" aria-hidden="true">
        {t('simulation')} · {BR006.id}
      </p>
      <h1 id="qr-title">{t('a-qr-code-on-the-parking')}</h1>
      <p>{t('a-fake-scene-with-an-invented')}</p>
      <TermHelp lang={lang} ids={['quishing', 'lookalike-domain']} />
      <PerspectiveSwitch lang={lang} mode={s.mode} onChange={(mode) => dispatch({ type: 'mode', mode })} />
      <p>{analyst ? BR006.analystNote[lang] : t('in-the-scene-you-must-pay')}</p>

      <div className="bw ds-theme-day" role="group" aria-label={t('simulated-scene')}>
        <div className="bw-bar" role="group" aria-label={t('tools')}>
          <strong>{BR006.city}</strong>
          {views.map((v) => (
            <button
              key={v.id}
              type="button"
              className="ds-btn ds-btn--sm"
              aria-pressed={s.view === v.id}
              disabled={locked}
              onClick={() => dispatch({ type: 'go', view: v.id })}
            >
              {v.label}
            </button>
          ))}
        </div>
        <div className="bw-page">
          {s.view === 'meter' && (
            <>
              <h2>{t('parking-meter')}</h2>
              <p>{t('on-the-meter-pay-here-with')}</p>
              <p>
                <button
                  type="button"
                  className="ds-btn ds-btn--sm"
                  disabled={locked}
                  onClick={() => dispatch({ type: 'touch-sticker' })}
                >
                  {t('touch-the-qr')}
                </button>{' '}
                <button
                  type="button"
                  className="ds-btn ds-btn--sm"
                  disabled={locked}
                  onClick={() => dispatch({ type: 'read-sign' })}
                >
                  {t('read-the-sign')}
                </button>
              </p>
              {s.evidence.includes('sticker') && <p role="status">{scene.sticker[lang]}</p>}
              {s.evidence.includes('sign') && <p role="status">{scene.sign[lang]}</p>}
            </>
          )}
          {s.view === 'scanner' && (
            <>
              <h2>{t('camera-qr-reader')}</h2>
              {!s.scanned && (
                <button
                  type="button"
                  className="ds-btn ds-btn--sm"
                  disabled={locked}
                  onClick={() => dispatch({ type: 'scan' })}
                >
                  {t('point-at-the-meters-qr')}
                </button>
              )}
              {s.scanned && (
                <div role="dialog" aria-label={t('address-preview')} className="bw-pop">
                  <p>{scene.preview[lang]}</p>
                  {analyst && (
                    <p>
                      <button type="button" className="ds-btn ds-btn--sm" onClick={() => dispatch({ type: 'lookup' })}>
                        {t('domain-age')}
                      </button>
                      {s.evidence.includes('age') && <span role="status"> {scene.age[lang]}</span>}
                    </p>
                  )}
                  <button type="button" className="ds-btn ds-btn--sm" onClick={() => dispatch({ type: 'open-link' })}>
                    {t('open-the-link')}
                  </button>{' '}
                  <button type="button" className="ds-btn ds-btn--sm" onClick={() => dispatch({ type: 'cancel' })}>
                    {t('cancel')}
                  </button>
                </div>
              )}
            </>
          )}
          {s.view === 'official' && (
            <>
              <h2>
                {BR006.app} <small>({BR006.officialHost})</small>
              </h2>
              <p>{t('the-citys-official-app-already-installed')}</p>
              <button
                type="button"
                className="ds-btn ds-btn-primary"
                disabled={!closable}
                onClick={() => dispatch({ type: 'pay-official' })}
              >
                {t('pay-for-parking')}
              </button>
            </>
          )}
          <p>
            <button
              type="button"
              className="ds-btn ds-btn--sm"
              disabled={!closable}
              onClick={() => dispatch({ type: 'report' })}
            >
              {t('report-to-the-city')}
            </button>{' '}
            <button
              type="button"
              className="ds-btn ds-btn--sm"
              disabled={!closable}
              onClick={() => dispatch({ type: 'leave' })}
            >
              {t('leave-the-qr-alone')}
            </button>
          </p>
        </div>
      </div>

      {(analyst || s.evidence.length > 0) && (
        <AnalystNotebook
          key={s.mode}
          analyst={analyst}
          lang={lang}
          evidence={s.evidence}
          inspect={qrInspect(s.variant)}
          hypothesis={s.hypothesis}
          confidence={s.confidence}
          ended={locked}
          onHypothesis={(hypothesis, confidence) => dispatch({ type: 'hypothesize', hypothesis, confidence })}
        />
      )}
      {decision && (
        <OutcomeCard
          lang={lang}
          simId="br-006"
          variant={s.variant}
          decision={qrDecisionText(s.variant, decision)}
          concepts={BR006.concepts}
          terms={['quishing', 'phishing', 'lookalike-domain']}
          review={reviewQr(s)}
          independentLabel={{
            yes: [
              'Hai confrontato il QR con la regola ufficiale del Comune.',
              'You compared the QR with the city’s official rule.'
            ],
            no: [
              'Manca il confronto con la regola ufficiale del Comune.',
              'The comparison with the city’s official rule is missing.'
            ]
          }}
          onRetry={() => dispatch({ type: 'retry' })}
        />
      )}
      <SimAbout lang={lang} tools={BR006.tools[lang]} />
      <SimNav current="br-006" lang={lang} />
    </section>
  );
}

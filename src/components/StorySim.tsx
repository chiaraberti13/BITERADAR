import { useState } from 'react';
import type { Language } from '../types';
import { BR017_FRAUD, BR017_GENUINE } from '../content/stories/br017';
import { bi } from '../types';
import { startVariant, type SceneVariant } from '../sim/variant';
import type { Tone } from '../sim/br001';
import { StoryPlayer } from './StoryPlayer';
import { NextSteps } from './NextSteps';
import { SimAbout } from './SimAbout';
import { SimNav } from './SimNav';
import { TermHelp, GlossaryLinks } from './SimParts';
import { useRecordPractice } from './useRecordPractice';
import { simText } from '../i18n/simText';
import { STORY_SIM_TEXT } from '../i18n/sim/storySim';

const TITLE = bi('Una campagna su più canali: SMS, telefonata, email', 'A campaign across channels: text, call, email');
const TOOLS = bi(
  'SMS con il mittente, telefonata con il numero chiamante, email con l’allegato, i tuoi ordini nell’account del negozio e l’app del corriere. Nessun messaggio, chiamata o pagamento è reale.',
  'Text with its sender, call with the caller’s number, email with the attachment, your orders in the shop account and the courier’s app. No message, call or payment is real.'
);

/** BR-017: the same story told through three channels; the choices at each step shape what comes next. */
export default function StorySim({ lang }: { lang: Language }) {
  const t = simText(STORY_SIM_TEXT, lang);
  const [variant, setVariant] = useState<SceneVariant>(() => startVariant('br-017'));
  const [round, setRound] = useState(0);
  const [ended, setEnded] = useState<Tone | null>(null);
  useRecordPractice('br-017', ended ?? undefined, ended ? 'end' + round : null, variant);
  const outcome = {
    appropriate: t('appropriate-decision'),
    incomplete: t('prudent-but-incomplete'),
    risky: t('potentially-risky-decision')
  };
  return (
    <section className="mailmock phonesim" aria-labelledby="story-title">
      <p className="mm-ribbon" aria-hidden="true">
        {t('simulation')} · BR-017
      </p>
      <h1 id="story-title">{TITLE[lang]}</h1>
      <p>{t('a-fake-scene-with-an-invented')}</p>
      <TermHelp lang={lang} ids={['social-engineering', 'out-of-band']} />
      <div className="bw ds-theme-day" role="group" aria-label={t('simulated-scene')}>
        <div className="bw-page">
          <StoryPlayer
            key={variant + round}
            story={variant === 'fraud' ? BR017_FRAUD : BR017_GENUINE}
            lang={lang}
            onEnd={setEnded}
          />
        </div>
      </div>
      {ended && (
        <div className="card" role="status">
          <h2>{outcome[ended]}</h2>
          <p>{variant === 'fraud' ? t('judge-the-whole-path-a-single') : t('this-time-everything-was-genuine-and')}</p>
          <NextSteps id="br-017" tone={ended} variant={variant} lang={lang} />
          <small>
            {t('related-concepts')}: {t('multichannel-campaign-one-time-codes-attachment')}.
          </small>
          <GlossaryLinks lang={lang} ids={['social-engineering', 'out-of-band', 'phishing']} />
          <p>
            <button
              type="button"
              className="ds-btn"
              onClick={() => {
                setEnded(null);
                setVariant((v) => (v === 'fraud' ? 'genuine' : 'fraud'));
                setRound((r) => r + 1);
              }}
            >
              {t('repeat-simulation')}
            </button>
          </p>
        </div>
      )}
      <SimAbout lang={lang} tools={TOOLS[lang]} />
      <SimNav current="br-017" lang={lang} />
    </section>
  );
}

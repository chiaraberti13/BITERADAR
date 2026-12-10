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

const TITLE = bi('Una campagna su più canali: SMS, telefonata, email', 'A campaign across channels: text, call, email');
const TOOLS = bi(
  'SMS con il mittente, telefonata con il numero chiamante, email con l’allegato, i tuoi ordini nell’account del negozio e l’app del corriere. Nessun messaggio, chiamata o pagamento è reale.',
  'Text with its sender, call with the caller’s number, email with the attachment, your orders in the shop account and the courier’s app. No message, call or payment is real.'
);

/** BR-017: the same story told through three channels; the choices at each step shape what comes next. */
export default function StorySim({ lang }: { lang: Language }) {
  const x = (it: string, en: string) => (lang === 'it' ? it : en);
  const [variant, setVariant] = useState<SceneVariant>(() => startVariant('br-017'));
  const [round, setRound] = useState(0);
  const [ended, setEnded] = useState<Tone | null>(null);
  useRecordPractice('br-017', ended ?? undefined, ended ? 'end' + round : null, variant);
  const outcome = {
    appropriate: x('Decisione appropriata', 'Appropriate decision'),
    incomplete: x('Decisione prudente, ma incompleta', 'Prudent, but incomplete'),
    risky: x('Decisione potenzialmente rischiosa', 'Potentially risky decision')
  };
  return (
    <section className="mailmock phonesim" aria-labelledby="story-title">
      <p className="mm-ribbon" aria-hidden="true">
        {x('Simulazione', 'Simulation')} · BR-017
      </p>
      <h1 id="story-title">{TITLE[lang]}</h1>
      <p>
        {x(
          'Una scena finta con corriere, negozio e numeri inventati. Una truffa raramente è un solo messaggio: qui SMS, telefonata ed email si rafforzano a vicenda.',
          'A fake scene with an invented courier, shop and numbers. A scam is rarely a single message: here a text, a call and an email reinforce each other.'
        )}
      </p>
      <TermHelp lang={lang} ids={['social-engineering', 'out-of-band']} />
      <div className="bw ds-theme-day" role="group" aria-label={x('Scena simulata', 'Simulated scene')}>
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
          <p>
            {variant === 'fraud'
              ? x(
                  'Valuta tutto il percorso: una sola scelta rischiosa lo rende rischioso, mentre un controllo con una fonte tua interrompe la campagna in qualsiasi punto.',
                  'Judge the whole path: a single risky choice makes it risky, whereas a check with a source of your own breaks the campaign at any point.'
                )
              : x(
                  'Questa volta tutto era vero e coerente su ogni canale. Il metodo (controllare con una fonte tua) vale anche quando l’esito è buono.',
                  'This time everything was genuine and consistent across every channel. The method (checking with a source of your own) holds even when the outcome is good.'
                )}
          </p>
          <NextSteps id="br-017" tone={ended} variant={variant} lang={lang} />
          <small>
            {x('Concetti associati', 'Related concepts')}:{' '}
            {x(
              'campagna multicanale, codici monouso, allegato con tipo falso, verifica fuori banda',
              'multichannel campaign, one-time codes, attachment with a fake type, out-of-band verification'
            )}
            .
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
              {x('Ripeti simulazione', 'Repeat simulation')}
            </button>
          </p>
        </div>
      )}
      <SimAbout lang={lang} tools={TOOLS[lang]} />
      <SimNav current="br-017" lang={lang} />
    </section>
  );
}

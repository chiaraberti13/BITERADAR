import type { Language } from '../types';
import type { PracticeId } from '../content/practice';
import { NEXT_STEPS } from '../content/nextSteps';
import type { Tone } from '../sim/br001';
import type { SceneVariant } from '../sim/variant';

/** Shown after a risky outcome in a fraud scene: an operational plan tied to the channel, with a link to the guide. */
export function NextSteps({
  id,
  tone,
  variant,
  lang
}: {
  id: PracticeId;
  tone: Tone;
  variant: SceneVariant;
  lang: Language;
}) {
  if (tone !== 'risky' || variant !== 'fraud') return null;
  const it = lang === 'it';
  const content = NEXT_STEPS[id];
  return (
    <section className="next-steps" aria-labelledby={'next-' + id}>
      <h3 id={'next-' + id}>{it ? 'Cosa fare adesso' : 'What to do now'}</h3>
      <p>
        {content.situation[lang]}{' '}
        {it
          ? 'Succede anche a chi lavora nel settore: conta cosa fai nei prossimi minuti, non l’imbarazzo.'
          : 'It happens to people working in the field too: what you do in the next minutes counts, not the embarrassment.'}
      </p>
      <ol>
        {content.steps.map((step, i) => (
          <li key={i}>{step[lang]}</li>
        ))}
      </ol>
      <p>
        <a href="#guide/i-clicked-what-now">
          {it ? 'Guida completa: «Ho cliccato, e adesso?»' : 'Full guide: “I clicked: what now?”'}
        </a>
      </p>
    </section>
  );
}

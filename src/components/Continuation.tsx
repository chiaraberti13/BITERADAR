import type { Language } from '../types';
import type { PracticeId } from '../content/practice';
import { CHAINS } from '../content/stories/chains';
import type { SceneVariant } from '../sim/variant';
import { StoryPlayer } from './StoryPlayer';

/** "The scene goes on": after a risky first decision in a scam scene, the next moments and what you can still do. */
export function Continuation({
  id,
  decision,
  variant,
  lang
}: {
  id: PracticeId;
  decision: string | null | undefined;
  variant: SceneVariant;
  lang: Language;
}) {
  const story = decision ? CHAINS[id]?.[decision] : undefined;
  if (!story || variant !== 'fraud') return null;
  const it = lang === 'it';
  return (
    <section className="continuation" aria-labelledby={'cont-' + id}>
      <h3 id={'cont-' + id}>{it ? 'La scena continua' : 'The scene goes on'}</h3>
      <p>
        {it
          ? 'Una truffa raramente finisce con un solo gesto: puoi ancora fermarla. Cosa fai adesso?'
          : 'A scam rarely ends with a single move: you can still stop it. What do you do now?'}
      </p>
      <StoryPlayer story={story} lang={lang} />
    </section>
  );
}

import { useEffect } from 'react';
import { useStore } from '../store';
import type { PracticeId } from '../content/practice';
import type { Tone } from '../sim/br001';
import type { SceneVariant } from '../sim/variant';

/** Records the outcome tone of a finished simulation (id, tone, day only) for the autonomy overview. */
export function useRecordPractice(
  id: PracticeId,
  tone: Tone | undefined,
  key: string | null,
  variant: SceneVariant = 'fraud'
) {
  const record = useStore((s) => s.recordPractice);
  useEffect(() => {
    if (key && tone) record(id, tone, variant, key);
    // Only a new ending counts: `key` is null again after "Repeat simulation".
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
}

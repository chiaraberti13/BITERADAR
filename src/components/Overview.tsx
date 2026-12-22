import type { Language } from '../types';
import { HelpNow } from './HelpNow';
import { StudioDashboard } from './StudioDashboard';

/**
 * Home rebuilt to the ecosystem "impostazione" (shared composition): the Studio
 * dashboard (hero + learning flow, stats, "choose an activity" tiles, recommended
 * + learning path), followed by the "I got a suspicious message" helper that is
 * BiteRadar's safety signature. Content and routes stay BiteRadar's.
 */
export function Overview({ lang }: { lang: Language }) {
  return (
    <>
      <StudioDashboard lang={lang} />
      <HelpNow lang={lang} />
    </>
  );
}

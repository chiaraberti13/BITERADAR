import { useEffect, useState } from 'react';
import { ArrowUp, ArrowDown } from 'lucide-react';
import type { Language } from '../types';
import { simText } from '../i18n/simText';
import { SHELL_TEXT } from '../i18n/ui/shell';

/**
 * Floating scroll dock: jump to the top or the bottom of the page. Each button
 * appears only when it would do something — "top" once the reader has scrolled a
 * screen or so, "bottom" while there is still a screenful below — so a short page
 * shows neither. Smooth scroll honours prefers-reduced-motion. 44px targets and a
 * safe-area offset keep it usable on phones; hidden when printing.
 */
export function BackToTop({ lang, onTop }: { lang: Language; onTop: () => void }) {
  const [canUp, setCanUp] = useState(false);
  const [canDown, setCanDown] = useState(false);
  useEffect(() => {
    const update = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      setCanUp(window.scrollY > 600);
      // A real screenful must remain below, so the control never sits on content
      // that is already fully in view.
      setCanDown(max - window.scrollY > 600);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    // The page grows when a route or its async content changes without any
    // scroll, so recompute whenever the document's height does — otherwise the
    // "jump to bottom" button is missing at the top of a freshly opened page.
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : null;
    ro?.observe(document.documentElement);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      ro?.disconnect();
    };
  }, []);
  if (!canUp && !canDown) return null;
  const t = simText(SHELL_TEXT, lang);
  const topLabel = t('back-to-top');
  const bottomLabel = t('back-to-bottom');
  const behavior: ScrollBehavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  return (
    <div className="scroll-dock">
      {canUp && (
        <button
          type="button"
          className="ds-btn ds-btn-primary scroll-dock-btn"
          aria-label={topLabel}
          title={topLabel}
          onClick={() => {
            window.scrollTo({ top: 0, behavior });
            onTop();
          }}
        >
          <ArrowUp aria-hidden="true" size={20} />
        </button>
      )}
      {canDown && (
        <button
          type="button"
          className="ds-btn ds-btn-primary scroll-dock-btn"
          aria-label={bottomLabel}
          title={bottomLabel}
          onClick={() => {
            window.scrollTo({ top: document.documentElement.scrollHeight, behavior });
          }}
        >
          <ArrowDown aria-hidden="true" size={20} />
        </button>
      )}
    </div>
  );
}

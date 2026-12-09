import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import type { Language } from '../types';

/** Floating "back to top" button, shown after the reader has scrolled a screen or so. */
export function BackToTop({ lang, onTop }: { lang: Language; onTop: () => void }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const update = () => setVisible(window.scrollY > 600);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);
  if (!visible) return null;
  const label = lang === 'it' ? 'Torna su' : 'Back to top';
  return (
    <button
      type="button"
      className="ds-btn ds-btn-primary back-top"
      aria-label={label}
      title={label}
      onClick={() => {
        const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
        onTop();
      }}
    >
      <ArrowUp aria-hidden="true" size={20} />
    </button>
  );
}

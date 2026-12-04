import { useEffect, useState } from 'react';
import { useStore, type Theme } from '../store';

const QUERY = '(prefers-color-scheme: dark)';

const systemTheme = (): Theme => (typeof matchMedia === 'function' && matchMedia(QUERY).matches ? 'dark' : 'light');

/** Sets `data-theme` on <html> and keeps the browser UI colour in step. Returns nothing to clean up. */
export function applyTheme(theme: Theme): void {
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.style.colorScheme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#020617' : '#f8fafc');
}

/** The theme in force: the explicit choice, or the operating-system setting (followed live). */
export function useEffectiveTheme(): Theme {
  const chosen = useStore((s) => s.theme);
  const [system, setSystem] = useState<Theme>(systemTheme);
  useEffect(() => {
    if (typeof matchMedia !== 'function') return;
    const mq = matchMedia(QUERY);
    const on = () => setSystem(mq.matches ? 'dark' : 'light');
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return chosen ?? system;
}

/** Applied before the first render so a returning visitor never sees the wrong theme flash. */
export function applyInitialTheme(): void {
  applyTheme(useStore.getState().theme ?? systemTheme());
}

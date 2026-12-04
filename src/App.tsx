import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { useStore } from './store';
import { applyTheme, useEffectiveTheme } from './lib/theme';
import { MoonIcon, RadarIcon, SunIcon } from './components/icons';
import { uiMessages } from './i18n';
import { Analyzer } from './components/Analyzer';
const Game = lazy(() => import('./components/Game').then((m) => ({ default: m.Game })));
const Guide = lazy(() => import('./components/Guide').then((m) => ({ default: m.Guide })));

const LabWorkspace = lazy(() => import('./components/LabWorkspace'));

export default function App() {
  const { language: lang, setLanguage, setTheme } = useStore();
  const theme = useEffectiveTheme();
  const [route, setRoute] = useState(() => location.hash.slice(1) || 'analyzer');
  const [analyzerVisited, setAnalyzerVisited] = useState(() => !/^(game|guide|privacy|labs|study)(\/|$)/.test(route));
  const [menuOpen, setMenuOpen] = useState(false);
  const menuToggle = useRef<HTMLButtonElement>(null);
  const content = useRef<HTMLElement>(null);
  useEffect(() => {
    const onHash = () => {
      const next = location.hash.slice(1) || 'analyzer';
      setRoute(next);
      if (!/^(game|guide|privacy|labs|study)(\/|$)/.test(next)) setAnalyzerVisited(true);
      setMenuOpen(false);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setMenuOpen(false);
      menuToggle.current?.focus();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [menuOpen]);
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  useEffect(() => applyTheme(theme), [theme]);
  const it = lang === 'it',
    t = uiMessages(lang);
  const routes = [
    ['analyzer', t.nav.analyzer],
    ['game', 'Spot the Phish'],
    ['guide', it ? 'Guida' : 'Guide'],
    ['labs', t.nav.labs],
    ['study', t.nav.study]
  ];
  const baseRoute = route.split('/')[0];
  const current = routes.some(([r]) => r === baseRoute) || baseRoute === 'privacy' ? baseRoute : 'analyzer';
  return (
    <>
      <a
        className="skip"
        href="#content"
        onClick={(e) => {
          e.preventDefault();
          content.current?.focus();
        }}
      >
        {t.app.skipToContent}
      </a>
      <header className="mast">
        <div className="bar">
          <a className="ds-brand" href="#analyzer" onClick={() => setMenuOpen(false)}>
            <span className="ds-brand-mark" aria-hidden="true">
              <RadarIcon />
            </span>
            <span className="ds-brand-text">
              <span className="ds-brand-title block">BiteRadar</span>
              <span className="ds-brand-sub">{it ? 'Forense email nel browser' : 'In-browser email forensics'}</span>
            </span>
          </a>
          <button
            ref={menuToggle}
            type="button"
            className="menu-toggle"
            aria-expanded={menuOpen}
            aria-controls="primary-nav"
            aria-label={menuOpen ? (it ? 'Chiudi il menu' : 'Close menu') : it ? 'Apri il menu' : 'Open menu'}
            onClick={() => setMenuOpen((o) => !o)}
          >
            <span aria-hidden="true">{menuOpen ? '✕' : '☰'}</span>
          </button>
          <nav
            id="primary-nav"
            className={'primary-nav' + (menuOpen ? ' open' : '')}
            aria-label={it ? 'Navigazione principale' : 'Main navigation'}
          >
            {routes.map(([r, label]) => (
              <a
                key={r}
                href={'#' + r}
                aria-current={current === r ? 'page' : undefined}
                onClick={(event) => {
                  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                  setMenuOpen(false);
                  content.current?.focus();
                }}
              >
                {label}
              </a>
            ))}
          </nav>
          <div className="prefs">
            <div className="ds-seg" role="group" aria-label={it ? 'Lingua' : 'Language'}>
              <button
                type="button"
                lang="it"
                aria-pressed={it}
                aria-label="IT · Passa all’italiano"
                onClick={() => setLanguage('it')}
              >
                IT
              </button>
              <button
                type="button"
                lang="en"
                aria-pressed={!it}
                aria-label="EN · Switch to English"
                onClick={() => setLanguage('en')}
              >
                EN
              </button>
            </div>
            <div className="ds-seg" role="group" aria-label={it ? 'Tema' : 'Theme'}>
              <button
                type="button"
                aria-pressed={theme === 'light'}
                aria-label={it ? 'Modalità chiara' : 'Light mode'}
                title={it ? 'Modalità chiara' : 'Light mode'}
                onClick={() => setTheme('light')}
              >
                <SunIcon />
              </button>
              <button
                type="button"
                aria-pressed={theme === 'dark'}
                aria-label={it ? 'Modalità notte' : 'Night mode'}
                title={it ? 'Modalità notte' : 'Night mode'}
                onClick={() => setTheme('dark')}
              >
                <MoonIcon />
              </button>
            </div>
          </div>
        </div>
      </header>
      <main id="content" tabIndex={-1} ref={content}>
        <Suspense fallback={<p role="status">{it ? 'Caricamento…' : 'Loading…'}</p>}>
          {(current === 'analyzer' || analyzerVisited) && (
            <div hidden={current !== 'analyzer'} inert={current !== 'analyzer'}>
              <Analyzer lang={lang} sampleId={route.startsWith('analyzer/sample/') ? route.slice(16) : undefined} />
            </div>
          )}
          {current === 'analyzer' ? null : current === 'game' ? (
            <Game lang={lang} />
          ) : current === 'labs' || current === 'study' ? (
            <LabWorkspace lang={lang} section={current} id={route.split('/')[1]} />
          ) : (
            <Guide lang={lang} privacy={current === 'privacy'} path={route} />
          )}
        </Suspense>
      </main>
      <footer>
        <span>{t.app.footer}</span>
        <a href="#privacy">Privacy</a>
      </footer>
    </>
  );
}

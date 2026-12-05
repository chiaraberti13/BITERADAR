import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { useStore } from './store';
import { BookOpen, FlaskConical, Fish, GraduationCap, ScanSearch, type LucideIcon } from 'lucide-react';
import { AppHeader } from './ds';
import { RadarIcon } from './components/icons';
import { uiMessages } from './i18n';
import { Analyzer } from './components/Analyzer';
const Game = lazy(() => import('./components/Game').then((m) => ({ default: m.Game })));
const Guide = lazy(() => import('./components/Guide').then((m) => ({ default: m.Guide })));

const LabWorkspace = lazy(() => import('./components/LabWorkspace'));

const ROUTE_ICONS: Record<string, LucideIcon> = {
  analyzer: ScanSearch,
  game: Fish,
  guide: BookOpen,
  labs: FlaskConical,
  study: GraduationCap
};

export default function App() {
  const { language: lang, setLanguage } = useStore();
  const [route, setRoute] = useState(() => location.hash.slice(1) || 'analyzer');
  const [analyzerVisited, setAnalyzerVisited] = useState(() => !/^(game|guide|privacy|labs|study)(\/|$)/.test(route));
  const content = useRef<HTMLElement>(null);
  useEffect(() => {
    const onHash = () => {
      const next = location.hash.slice(1) || 'analyzer';
      setRoute(next);
      if (!/^(game|guide|privacy|labs|study)(\/|$)/.test(next)) setAnalyzerVisited(true);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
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
      <AppHeader
        lang={lang}
        onLangChange={setLanguage}
        brand={{
          mark: <RadarIcon />,
          title: 'BiteRadar',
          subtitle: it ? 'Forense email nel browser' : 'In-browser email forensics',
          href: '#analyzer'
        }}
        items={routes.map(([r, label]) => ({
          id: r,
          label,
          icon: ROUTE_ICONS[r],
          href: '#' + r,
          current: current === r
        }))}
        navLabel={it ? 'Navigazione principale' : 'Main navigation'}
        onNavigate={() => content.current?.focus()}
      />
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

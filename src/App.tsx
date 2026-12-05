import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { useStore } from './store';
import {
  BookOpen,
  ClipboardCheck,
  FlaskConical,
  Fish,
  LayoutDashboard,
  Library,
  ScanSearch,
  type LucideIcon
} from 'lucide-react';
import { AppHeader } from './ds';
import { RadarIcon } from './components/icons';
import { uiMessages } from './i18n';
import { Analyzer } from './components/Analyzer';
import { SECTIONS, SECTION_HASH, parseRoute, type Section } from './navigation';
const Game = lazy(() => import('./components/Game').then((m) => ({ default: m.Game })));
const Guide = lazy(() => import('./components/Guide').then((m) => ({ default: m.Guide })));

const LabWorkspace = lazy(() => import('./components/LabWorkspace'));
const Overview = lazy(() => import('./components/Overview').then((m) => ({ default: m.Overview })));
const GlossaryPage = lazy(() => import('./components/GlossaryPage').then((m) => ({ default: m.GlossaryPage })));
const Assessment = lazy(() => import('./components/Assessment').then((m) => ({ default: m.Assessment })));

const SECTION_ICONS: Record<Section, LucideIcon> = {
  overview: LayoutDashboard,
  guide: BookOpen,
  tools: ScanSearch,
  labs: FlaskConical,
  simulations: Fish,
  glossary: Library,
  assessment: ClipboardCheck
};

export default function App() {
  const { language: lang, setLanguage } = useStore();
  const [route, setRoute] = useState(() => location.hash.slice(1) || 'analyzer');
  const [analyzerVisited, setAnalyzerVisited] = useState(() => parseRoute(route).section === 'tools');
  const content = useRef<HTMLElement>(null);
  useEffect(() => {
    const onHash = () => {
      const next = location.hash.slice(1) || 'analyzer';
      setRoute(next);
      if (parseRoute(next).section === 'tools') setAnalyzerVisited(true);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  const it = lang === 'it',
    t = uiMessages(lang);
  const parsed = parseRoute(route);
  const current = parsed.section;
  const sectionLabels: Record<Section, string> = {
    overview: t.nav.overview,
    guide: t.nav.guide,
    tools: t.nav.tools,
    labs: t.nav.labs,
    simulations: t.nav.simulations,
    glossary: t.nav.glossary,
    assessment: t.nav.assessment
  };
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
        items={SECTIONS.map((id) => ({
          id,
          label: sectionLabels[id],
          icon: SECTION_ICONS[id],
          href: SECTION_HASH[id],
          current: current === id
        }))}
        navLabel={it ? 'Navigazione principale' : 'Main navigation'}
        onNavigate={() => content.current?.focus()}
      />
      <main id="content" tabIndex={-1} ref={content}>
        <Suspense fallback={<p role="status">{it ? 'Caricamento…' : 'Loading…'}</p>}>
          {(current === 'tools' || analyzerVisited) && (
            <div hidden={current !== 'tools'} inert={current !== 'tools'}>
              <Analyzer lang={lang} sampleId={parsed.kind === 'analyzer' ? parsed.item : undefined} />
            </div>
          )}
          {current === 'tools' ? null : current === 'overview' ? (
            <Overview lang={lang} />
          ) : current === 'simulations' ? (
            <Game lang={lang} />
          ) : current === 'labs' || parsed.kind === 'study' ? (
            <LabWorkspace lang={lang} section={parsed.kind === 'study' ? 'study' : 'labs'} id={parsed.item} />
          ) : current === 'glossary' ? (
            <GlossaryPage lang={lang} />
          ) : current === 'assessment' ? (
            <Assessment lang={lang} />
          ) : (
            <Guide lang={lang} privacy={parsed.kind === 'privacy'} path={route} />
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

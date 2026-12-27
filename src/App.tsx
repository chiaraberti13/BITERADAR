import { scenarioById } from './content/scenarios';
import { Overview } from './components/Overview';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { useStore } from './store';
import Onboarding from './components/Onboarding';
import { BackToTop } from './components/BackToTop';
import {
  BookOpen,
  ClipboardCheck,
  FlaskConical,
  HelpCircle,
  LayoutGrid,
  Library,
  ScanSearch,
  type LucideIcon
} from 'lucide-react';
import { AppHeader } from './ds';
import { uiMessages } from './i18n';
import { Analyzer } from './components/Analyzer';
import { NAV_SECTIONS, SECTION_HASH, parseRoute, type Section } from './navigation';
const Game = lazy(() => import('./components/Game').then((m) => ({ default: m.Game })));
const ReasonSteps = lazy(() => import('./components/ReasonSteps').then((m) => ({ default: m.ReasonSteps })));
const SearchPage = lazy(() => import('./components/SearchPage').then((m) => ({ default: m.SearchPage })));
const PrintCard = lazy(() => import('./components/PrintCard').then((m) => ({ default: m.PrintCard })));
const GroupsPage = lazy(() => import('./components/GroupsPage').then((m) => ({ default: m.GroupsPage })));
const Guide = lazy(() => import('./components/Guide').then((m) => ({ default: m.Guide })));

const BrowserSim = lazy(() => import('./components/BrowserSim'));
const MarketSim = lazy(() => import('./components/MarketSim'));
const ChatSim = lazy(() => import('./components/ChatSim'));
const QrSim = lazy(() => import('./components/QrSim'));
const EmailQrSim = lazy(() => import('./components/EmailQrSim'));
const SimHub = lazy(() => import('./components/SimHub').then((m) => ({ default: m.SimHub })));
const ScenarioSim = lazy(() => import('./components/ScenarioSim'));
const StorySim = lazy(() => import('./components/StorySim'));
const MailSim = lazy(() => import('./components/MailSim'));
const RomanceSim = lazy(() => import('./components/RomanceSim'));
const SupportSim = lazy(() => import('./components/SupportSim'));
const VoiceSim = lazy(() => import('./components/VoiceSim'));
const GroupSim = lazy(() => import('./components/GroupSim'));
const CallSim = lazy(() => import('./components/CallSim'));
const PhoneSim = lazy(() => import('./components/PhoneSim'));
const GlossaryPage = lazy(() => import('./components/GlossaryPage').then((m) => ({ default: m.GlossaryPage })));
const Assessment = lazy(() => import('./components/Assessment').then((m) => ({ default: m.Assessment })));

// The five canonical menu items share their icons across the ecosystem:
// Panoramica → LayoutGrid, Manuale → BookOpen, Laboratori → FlaskConical,
// Verifica → ClipboardCheck, Glossario → Library. `tools` (the analyzer) keeps
// its own mark; it lives inside the Laboratori hub, not the top nav.
const SECTION_ICONS: Record<Section, LucideIcon> = {
  overview: LayoutGrid,
  guide: BookOpen,
  tools: ScanSearch,
  simulations: FlaskConical,
  glossary: Library,
  assessment: ClipboardCheck
};

export default function App() {
  const { language: lang, setLanguage } = useStore();
  const [showOnboarding, setShowOnboarding] = useState(() => {
    try {
      return !localStorage.getItem('biteradar-onboarded');
    } catch {
      return false;
    }
  });
  const dismissOnboarding = () => {
    try {
      localStorage.setItem('biteradar-onboarded', '1');
    } catch {
      /* ignore */
    }
    setShowOnboarding(false);
  };
  const [route, setRoute] = useState(() => location.hash.slice(1) || 'overview');
  const [analyzerVisited, setAnalyzerVisited] = useState(() => parseRoute(route).section === 'tools');
  const content = useRef<HTMLElement>(null);
  useEffect(() => {
    const onHash = () => {
      const next = location.hash.slice(1) || 'overview';
      setRoute(next);
      const p = parseRoute(next);
      // Any route change (in-page link, deep link, back/forward) moves focus to the
      // content region so keyboard and screen-reader users land on the new view
      // instead of being stranded on the old one. preventScroll keeps the scroll
      // position; only a scene resets to the top (it opens its own fresh context).
      content.current?.focus({ preventScroll: true });
      if (p.kind === 'sim') window.scrollTo(0, 0);
      if (p.section === 'tools') setAnalyzerVisited(true);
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
          mark: (
            <svg viewBox="0 0 640 512" aria-hidden="true" focusable="false">
              <path
                d="M64 112c0-26.5 21.5-48 48-48l416 0c26.5 0 48 21.5 48 48l0 81.4c-24.4-11.2-51.4-17.4-80-17.4-87.7 0-161.7 58.8-184.7 139.2-7.1-1.3-14.1-4.2-20.1-8.8l-208-156C71.1 141.3 64 127.1 64 112zM304 368c0 28.6 6.2 55.6 17.4 80L128 448c-35.3 0-64-28.7-64-64l0-188 198.4 148.8c12.6 9.4 26.9 15.4 41.7 17.9 0 1.8-.1 3.5-.1 5.3zm48 0a144 144 0 1 1 288 0 144 144 0 1 1 -288 0zm201.4-60.9c-7.1-5.2-17.2-3.6-22.4 3.5l-53 72.9-26.8-26.8c-6.2-6.2-16.4-6.2-22.6 0s-6.2 16.4 0 22.6l40 40c3.3 3.3 7.9 5 12.6 4.6s8.9-2.8 11.7-6.5l64-88c5.2-7.1 3.6-17.2-3.5-22.3z"
                fill="currentColor"
              />
            </svg>
          ),
          title: 'BiteRadar',
          href: '#overview'
        }}
        items={NAV_SECTIONS.map((id) => ({
          id,
          label: sectionLabels[id],
          icon: SECTION_ICONS[id],
          href: SECTION_HASH[id],
          // The analyzer (tools) lives inside the Laboratori hub, so Laboratori stays current there.
          current: current === id || (id === 'simulations' && current === 'tools')
        }))}
        navLabel={it ? 'Navigazione principale' : 'Main navigation'}
        onNavigate={() => content.current?.focus()}
        actions={
          <button
            type="button"
            className="ds-btn"
            onClick={() => setShowOnboarding(true)}
            aria-label={it ? 'Aiuto' : 'Help'}
            title={it ? 'Aiuto' : 'Help'}
          >
            <HelpCircle size={16} aria-hidden="true" />
            <span className="ds-btn-label">{it ? 'Aiuto' : 'Help'}</span>
          </button>
        }
      />
      <main id="content" tabIndex={-1} ref={content}>
        {parsed.kind === 'sim' && (
          <a className="ds-btn ds-btn-ghost sim-return" href="#hub">
            {it ? '← Torna ai Laboratori' : '← Return to Labs'}
          </a>
        )}
        <Suspense fallback={<p role="status">{it ? 'Caricamento…' : 'Loading…'}</p>}>
          {(current === 'tools' || analyzerVisited) && (
            <div hidden={current !== 'tools'} inert={current !== 'tools'}>
              <Analyzer lang={lang} sampleId={parsed.kind === 'analyzer' ? parsed.item : undefined} />
            </div>
          )}
          {current === 'tools' ? null : current === 'overview' ? (
            <Overview lang={lang} />
          ) : parsed.kind === 'sim' ? (
            parsed.item === 'br-017' ? (
              <StorySim lang={lang} />
            ) : scenarioById(parsed.item) ? (
              <ScenarioSim key={parsed.item} lang={lang} def={scenarioById(parsed.item)!} />
            ) : parsed.item === 'br-012' ? (
              <MailSim lang={lang} />
            ) : parsed.item === 'br-011' ? (
              <GroupSim lang={lang} />
            ) : parsed.item === 'br-010' ? (
              <VoiceSim lang={lang} />
            ) : parsed.item === 'br-009' ? (
              <SupportSim lang={lang} />
            ) : parsed.item === 'br-008' ? (
              <RomanceSim lang={lang} />
            ) : parsed.item === 'br-007' ? (
              <EmailQrSim lang={lang} />
            ) : parsed.item === 'br-006' ? (
              <QrSim lang={lang} />
            ) : parsed.item === 'br-005' ? (
              <ChatSim lang={lang} />
            ) : parsed.item === 'br-004' ? (
              <MarketSim lang={lang} />
            ) : parsed.item === 'br-003' ? (
              <BrowserSim lang={lang} />
            ) : parsed.item === 'br-002' ? (
              <CallSim lang={lang} />
            ) : (
              <PhoneSim lang={lang} />
            )
          ) : parsed.kind === 'reason' ? (
            <ReasonSteps lang={lang} />
          ) : parsed.kind === 'hub' ? (
            <SimHub lang={lang} />
          ) : current === 'simulations' ? (
            <Game lang={lang} />
          ) : current === 'glossary' ? (
            <GlossaryPage lang={lang} term={parsed.kind === 'glossary' ? parsed.item : undefined} />
          ) : current === 'assessment' ? (
            <Assessment lang={lang} focus={parsed.kind === 'assessment' ? parsed.item : undefined} />
          ) : parsed.kind === 'groups' ? (
            <GroupsPage lang={lang} />
          ) : parsed.kind === 'search' ? (
            <SearchPage key={parsed.item ?? ''} lang={lang} initial={parsed.item} />
          ) : parsed.kind === 'card' ? (
            <PrintCard lang={lang} />
          ) : (
            <Guide lang={lang} privacy={parsed.kind === 'privacy'} path={route} />
          )}
        </Suspense>
      </main>
      <BackToTop lang={lang} onTop={() => content.current?.focus({ preventScroll: true })} />
      <footer className="eco-footer">
        <p className="eco-footer-note">
          {it
            ? 'Strumento didattico · Dati sintetici · Nessuna azione reale o di rete · I progressi restano in questo browser · Non è una certificazione.'
            : 'Educational tool · Synthetic data · No real or network actions · Progress stays in this browser · Not a certification.'}
        </p>
        <div className="eco-footer-meta">
          <span>
            {it ? 'Costruito da Chiara Berti © 2026' : 'Built by Chiara Berti © 2026'} ·{' '}
            <a href="https://github.com/chiaraberti13/BITERADAR" target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
          </span>
          <span>
            <a
              href="https://github.com/chiaraberti13/BITERADAR/blob/main/PRIVACY.md"
              target="_blank"
              rel="noopener noreferrer"
            >
              Privacy
            </a>{' '}
            · {it ? 'Progressi salvati nel browser' : 'Progress stays in this browser'}
          </span>
        </div>
      </footer>
      {showOnboarding && <Onboarding language={lang} onDone={dismissOnboarding} />}
    </>
  );
}

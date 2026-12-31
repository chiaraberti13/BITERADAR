import {
  ArrowRight,
  BookOpen,
  ClipboardCheck,
  LibraryBig,
  MonitorPlay,
  Play,
  ScanSearch,
  ShieldCheck,
  Smartphone,
  type LucideIcon
} from 'lucide-react';
import type { Language } from '../types';
import { SCENARIOS } from '../content/dailyChallenge';
import { PRACTICE_IDS, PRACTICE_INFO } from '../content/practice';
import { SIM_ORDER } from '../content/simOrder';
import { GUIDE_TITLES } from '../content/guideTitles';
import { GLOSSARY_TERMS } from '../content/glossaryTerms';
import { SECTION_HASH } from '../navigation';
import { GROUPS } from './SimHub';
import { useStore } from '../store';
import { EXERCISE_IDS } from '../assessment/ids';
import { DASHBOARD_TEXT } from '../i18n/ui/dashboard';

/**
 * BiteRadar home rebuilt to the ecosystem "impostazione" (shared composition from
 * the design document): hero + interactive learning-flow panel, a stat row, a
 * "choose an activity" tile grid, and a split of recommended activities and the
 * learning path. Built only on the shared Studio tokens (scoped .studio
 * stylesheet); content and routes are BiteRadar's.
 */

const bi = (it: string, en: string) => ({ it, en });
type BI = { it: string; en: string };

const T = DASHBOARD_TEXT;

const TILES: { icon: LucideIcon; href: string; title: keyof typeof T; desc: keyof typeof T }[] = [
  { icon: BookOpen, href: SECTION_HASH.guide, title: 'tStudia', desc: 'tStudiaD' },
  { icon: Smartphone, href: SECTION_HASH.simulations, title: 'tSim', desc: 'tSimD' },
  { icon: LibraryBig, href: SECTION_HASH.glossary, title: 'tGlossary', desc: 'tGlossaryD' },
  { icon: ClipboardCheck, href: SECTION_HASH.assessment, title: 'tVerify', desc: 'tVerifyD' }
];

const MISSIONS: { icon: LucideIcon; href: string; title: BI; desc: BI }[] = [
  {
    icon: Smartphone,
    href: PRACTICE_INFO['br-001'].href,
    title: bi('SMS: consegna sospesa', 'SMS: delivery on hold'),
    desc: bi('Riconosci urgenza, dominio e richiesta.', 'Identify urgency, domain and request.')
  },
  {
    icon: ScanSearch,
    href: SECTION_HASH.tools,
    title: bi('Analizzatore email', 'Email analyzer'),
    desc: bi('Confronta mittente, header e link.', 'Compare sender, headers and links.')
  },
  {
    icon: MonitorPlay,
    href: PRACTICE_INFO['br-002'].href,
    title: bi('Chiamata della banca', 'Bank call'),
    desc: bi("Verifica l'identità del chiamante.", "Verify the caller's identity.")
  }
];

const MODULES: { text: BI; href: string }[] = [
  { text: bi('Fermati e osserva', 'Pause and observe'), href: '#guide/message-scam-field-guide' },
  { text: bi('Verifica il mittente', 'Verify the sender'), href: '#guide/links-and-spoofing' },
  { text: bi('Scegli e segnala', 'Decide and report'), href: '#guide/incident-reporting' }
];

export function StudioDashboard({ lang }: { lang: Language }) {
  const tx = (b: BI) => (lang === 'it' ? b.it : b.en);
  const practice = useStore((state) => state.practice);
  const assessment = useStore((state) => state.assessment);
  const lastGuide = useStore((state) => state.lastGuide);
  const nextId =
    PRACTICE_IDS.find((id) => !practice[id]) ??
    PRACTICE_IDS.find((id) => practice[id]?.first !== 'appropriate') ??
    PRACTICE_IDS[0];
  const nextScene = PRACTICE_INFO[nextId];
  const tried = PRACTICE_IDS.filter((id) => practice[id]).length;
  const correct = EXERCISE_IDS.filter((id) => assessment[id]?.correct).length;
  const attempted = EXERCISE_IDS.filter((id) => assessment[id]).length;
  let recGroup: (typeof GROUPS)[number] | undefined;
  let recLevel: 'base' | 'intermediate' = 'base';
  for (const g of GROUPS) {
    const e = g.items.find((it) => it.id === nextId);
    if (e) {
      recGroup = g;
      recLevel = e.level;
      break;
    }
  }
  const LVL: Record<string, BI> = {
    base: bi('Base', 'Base'),
    intermediate: bi('Intermedio', 'Intermediate')
  };

  return (
    <div className="studio">
      <div className="fade eco-dashboard-stack">
        <section className="hero">
          <div>
            <div className="eyebrow">{tx(T.eyebrow)}</div>
            <h1>{tx(T.title)}</h1>
            <p>{tx(T.desc)}</p>
            <div className="actions">
              <a className="st-btn primary" href={nextScene.href}>
                <Play aria-hidden="true" />
                {tx(T.start)}
              </a>
              <a
                className="st-btn"
                href={lastGuide && lastGuide in GUIDE_TITLES ? `#guide/${lastGuide}` : '#guide/what-is-phishing'}
              >
                {tx(T.openGuide)}
              </a>
            </div>
            <div className="hint">{tx(T.hint)}</div>
          </div>
          <div className="flow prac-preview">
            <div className="flow-top">
              <span>{tx(T.previewTitle)}</span>
              <span className="status">{tx(T.previewTag)}</span>
            </div>
            <div className="prac-tiles">
              <div className="prac-tile active">
                <span>{tx(T.previewScenario)}</span>
                <strong>{tx(nextScene.title)}</strong>
              </div>
              <div className="prac-tile">
                <span>{tx(T.previewChannel)}</span>
                <strong>{recGroup ? (lang === 'it' ? recGroup.it : recGroup.en) : '—'}</strong>
              </div>
              <div className="prac-tile">
                <span>{tx(T.previewLevel)}</span>
                <strong>{tx(LVL[recLevel])}</strong>
              </div>
            </div>
            <p className="prac-cap">{tx(T.previewCap)}</p>
            <a className="st-btn primary" href={nextScene.href}>
              {tx(T.previewCta)}
              <ArrowRight aria-hidden="true" />
            </a>
          </div>
        </section>

        <div className="eco-stats">
          <div className="eco-stat">
            <div className="eco-stat-top">
              <strong>{SCENARIOS.length}</strong>
              <ScanSearch className="eco-stat-icon" aria-hidden="true" />
            </div>
            <span>{tx(T.statScenarios)}</span>
          </div>
          <div className="eco-stat">
            <div className="eco-stat-top">
              <strong>{SIM_ORDER.length}</strong>
              <Smartphone className="eco-stat-icon" aria-hidden="true" />
            </div>
            <span>{tx(T.statSims)}</span>
          </div>
          <div className="eco-stat">
            <div className="eco-stat-top">
              <strong>{Object.keys(GUIDE_TITLES).length}</strong>
              <BookOpen className="eco-stat-icon" aria-hidden="true" />
            </div>
            <span>{tx(T.statGuides)}</span>
          </div>
          <div className="eco-stat">
            <div className="eco-stat-top">
              <strong>{GLOSSARY_TERMS.length}</strong>
              <LibraryBig className="eco-stat-icon" aria-hidden="true" />
            </div>
            <span>{tx(T.statTerms)}</span>
          </div>
        </div>

        <section className="eco-dashboard-section">
          <div className="sectionhead">
            <h2>{tx(T.choose)}</h2>
            <span>{tx(T.chooseSub)}</span>
          </div>
          <div className="eco-dashboard-grid">
            {TILES.map((tile) => {
              const Icon = tile.icon;
              return (
                <a key={tile.title} className="eco-card eco-dashboard-card" href={tile.href}>
                  <span className="eco-tile" aria-hidden="true">
                    <Icon />
                  </span>
                  <h3>{tx(T[tile.title])}</h3>
                  <p>{tx(T[tile.desc])}</p>
                  <span className="eco-actions">
                    {tx(T.open)}
                    <ArrowRight aria-hidden="true" />
                  </span>
                </a>
              );
            })}
          </div>
        </section>

        <section
          className="eco-controls eco-progress-panel"
          aria-label={lang === 'it' ? 'Il tuo percorso' : 'Your learning path'}
        >
          <div>
            <h2 className="eco-subhead">{lang === 'it' ? 'I tuoi progressi' : 'Your progress'}</h2>
          </div>
          <div className="eco-stats">
            <div className="eco-stat">
              <div className="eco-stat-top">
                <strong>
                  {tried}/{PRACTICE_IDS.length}
                </strong>
                <Smartphone className="eco-stat-icon" aria-hidden="true" />
              </div>
              <span>{lang === 'it' ? 'Scene provate' : 'Scenes attempted'}</span>
            </div>
            <div className="eco-stat">
              <div className="eco-stat-top">
                <strong>
                  {attempted}/{EXERCISE_IDS.length}
                </strong>
                <ClipboardCheck className="eco-stat-icon" aria-hidden="true" />
              </div>
              <span>{lang === 'it' ? 'Verifiche svolte' : 'Assessment attempts'}</span>
            </div>
            <div className="eco-stat">
              <div className="eco-stat-top">
                <strong>
                  {correct}/{EXERCISE_IDS.length}
                </strong>
                <ShieldCheck className="eco-stat-icon" aria-hidden="true" />
              </div>
              <span>{lang === 'it' ? 'Risposte corrette' : 'Correct answers'}</span>
            </div>
          </div>
          <div className="mission-row">
            <span className="tile-icon">
              <Smartphone aria-hidden="true" />
            </span>
            <div>
              <h3>{nextScene.title[lang]}</h3>
              <p>{tx(T.recommended)}</p>
            </div>
            <a className="st-btn primary" href={nextScene.href}>
              {tx(T.open)} <ArrowRight aria-hidden="true" />
            </a>
          </div>
        </section>

        <div className="split">
          <section className="panel">
            <div className="panelhead">
              <h2>{tx(T.recommended)}</h2>
              <span className="tag">{tx(T.example)}</span>
            </div>
            <div className="mission-row">
              <span className="tile-icon">
                <ShieldCheck aria-hidden="true" />
              </span>
              <div>
                <h3>{lang === 'it' ? 'Ho cliccato: cosa faccio?' : 'I clicked: what now?'}</h3>
                <p>
                  {lang === 'it'
                    ? 'Consulta le azioni sicure dopo un clic sospetto.'
                    : 'Review safe actions after a suspicious click.'}
                </p>
              </div>
              <a className="st-btn" href="#guide/i-clicked-what-now">
                {tx(T.open)} <ArrowRight aria-hidden="true" />
              </a>
            </div>
            {MISSIONS.map((m) => {
              const Icon = m.icon;
              return (
                <div key={m.title.en} className="mission-row">
                  <span className="tile-icon" aria-hidden="true">
                    <Icon />
                  </span>
                  <div>
                    <h3>{tx(m.title)}</h3>
                    <p>{tx(m.desc)}</p>
                  </div>
                  <a className="st-btn" href={m.href}>
                    {tx(T.open)}
                    <ArrowRight aria-hidden="true" />
                  </a>
                </div>
              );
            })}
          </section>
          <section className="panel">
            <div className="panelhead">
              <h2>{tx(T.pathTitle)}</h2>
            </div>
            {MODULES.map((m, i) => (
              <div key={m.text.en} className="module-row">
                <span>{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <strong>{tx(m.text)}</strong>
                </div>
                <a className="st-btn" href={m.href}>
                  {tx(T.open)}
                </a>
              </div>
            ))}
          </section>
        </div>
      </div>
    </div>
  );
}

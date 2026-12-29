import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  ClipboardCheck,
  LibraryBig,
  Mail,
  MonitorPlay,
  Play,
  Pause,
  ScanSearch,
  Search,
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
import { useStore } from '../store';
import { EXERCISE_IDS } from '../assessment/ids';

/**
 * BiteRadar home rebuilt to the ecosystem "impostazione" (shared composition from
 * the design document): hero + interactive learning-flow panel, a stat row, a
 * "choose an activity" tile grid, and a split of recommended activities and the
 * learning path. Built only on the shared Studio tokens (scoped .studio
 * stylesheet); content and routes are BiteRadar's.
 */

const bi = (it: string, en: string) => ({ it, en });
type BI = { it: string; en: string };

const T = {
  eyebrow: bi('Consapevolezza digitale', 'Digital awareness'),
  title: bi('Riconosci le truffe digitali', 'Spot digital scams'),
  desc: bi(
    'Impara a riconoscere messaggi, chiamate e siti sospetti. Analizza i segnali e verifica prima di agire.',
    'Learn to recognize suspicious messages, calls and websites. Examine the clues and verify before acting.'
  ),
  start: bi('Prova una scena', 'Try a scene'),
  openGuide: bi('Leggi prima le basi', 'Read the basics first'),
  hint: bi(
    'Ambiente didattico · dati sintetici · collegamenti inerti',
    'Educational environment · synthetic data · inert links'
  ),
  flowTitle: bi('Flusso di apprendimento', 'Learning flow'),
  localDemo: bi('Demo locale', 'Local demo'),
  play: bi('Riproduci', 'Play'),
  pause: bi('Pausa', 'Pause'),
  next: bi('Passo successivo', 'Next step'),
  choose: bi('Scegli cosa fare', 'Choose an activity'),
  chooseSub: bi('Osserva → verifica → decidi', 'Observe → verify → decide'),
  open: bi('Apri', 'Open'),
  recommended: bi('Attività consigliata', 'Recommended activity'),
  example: bi('Esempio', 'Sample'),
  pathTitle: bi('Il tuo percorso', 'Your learning path'),
  statScenarios: bi('Scenari', 'Scenarios'),
  statSims: bi('Simulazioni', 'Simulations'),
  statGuides: bi('Guide', 'Guides'),
  statTerms: bi('Termini', 'Terms'),
  tStudia: bi('Manuale', 'Manual'),
  tStudiaD: bi('Guide per livello, con un caso di pratica.', 'Guides by level, each with a practice case.'),
  tGlossary: bi('Glossario', 'Glossary'),
  tGlossaryD: bi('Consulta i termini e riconosci i segnali di rischio.', 'Look up terms and recognize risk signals.'),
  tSim: bi('Pratica', 'Practice'),
  tSimD: bi('Scene realistiche di SMS, chat e chiamate.', 'Realistic scenes of texts, chats and calls.'),
  tVerify: bi('Verifica', 'Assessment'),
  tVerifyD: bi('Esercizi su scenari, con spiegazione.', 'Scenario exercises, each explained.')
} satisfies Record<string, BI>;

const FLOW: { icon: LucideIcon; name: BI; caption: BI }[] = [
  {
    icon: Mail,
    name: bi('Ricevi', 'Receive'),
    caption: bi('Osserva il messaggio senza aprire i collegamenti.', 'Observe the message without opening any links.')
  },
  {
    icon: Search,
    name: bi('Analizza', 'Inspect'),
    caption: bi(
      'Confronta mittente, richiesta e contesto; cerca incongruenze.',
      'Compare sender, request and context; look for inconsistencies.'
    )
  },
  {
    icon: ShieldCheck,
    name: bi('Verifica', 'Verify'),
    caption: bi(
      'Usa un canale indipendente e scegli un comportamento sicuro.',
      'Use an independent channel and choose a safe action.'
    )
  }
];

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
  const [step, setStep] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const [playing, setPlaying] = useState(false);

  const stop = () => {
    if (timer.current) {
      clearInterval(timer.current);
      timer.current = null;
    }
    setPlaying(false);
  };
  useEffect(() => () => stop(), []);

  const play = () => {
    if (timer.current) {
      stop();
      return;
    }
    setStep(0);
    setPlaying(true);
    timer.current = setInterval(() => {
      setStep((s) => {
        if (s >= 2) {
          stop();
          return s;
        }
        return s + 1;
      });
    }, 1300);
  };
  const advance = () => {
    stop();
    setStep((s) => (s + 1) % 3);
  };

  return (
    <div className="studio">
      <div className="fade">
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
          <div className="flow">
            <div className="flow-top">
              <span>{tx(T.flowTitle)}</span>
              <span className="status">
                <i className="dot" aria-hidden="true" />
                {tx(T.localDemo)}
              </span>
            </div>
            <div className="flow-lane">
              {FLOW.map((f, i) => {
                const Icon = f.icon;
                return (
                  <button
                    key={i}
                    type="button"
                    className={`flow-node${step === i ? ' active' : ''}`}
                    aria-pressed={step === i}
                    onClick={() => {
                      stop();
                      setStep(i);
                    }}
                  >
                    <span className="flow-icon" aria-hidden="true">
                      <Icon />
                    </span>
                    <span>{tx(f.name)}</span>
                  </button>
                );
              })}
            </div>
            <div className="flow-caption" aria-live="polite">
              {tx(FLOW[step].caption)}
            </div>
            <div
              className="line"
              role="progressbar"
              aria-valuemin={1}
              aria-valuemax={3}
              aria-valuenow={step + 1}
              aria-label={lang === 'it' ? 'Avanzamento del flusso' : 'Flow progress'}
              aria-valuetext={(lang === 'it' ? 'Passo ' : 'Step ') + (step + 1) + (lang === 'it' ? ' di 3' : ' of 3')}
            >
              <span aria-hidden="true" style={{ width: `${((step + 1) * 100) / 3}%` }} />
            </div>
            <div className="flow-bottom">
              <button type="button" className="st-btn" aria-pressed={playing} onClick={play}>
                {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
                {playing ? tx(T.pause) : tx(T.play)}
              </button>
              <button type="button" className="st-btn" onClick={advance}>
                {tx(T.next)}
                <ArrowRight aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>

        <div className="stats">
          <div className="stat">
            <strong>{SCENARIOS.length}</strong>
            <span>{tx(T.statScenarios)}</span>
          </div>
          <div className="stat">
            <strong>{SIM_ORDER.length}</strong>
            <span>{tx(T.statSims)}</span>
          </div>
          <div className="stat">
            <strong>{Object.keys(GUIDE_TITLES).length}</strong>
            <span>{tx(T.statGuides)}</span>
          </div>
          <div className="stat">
            <strong>{GLOSSARY_TERMS.length}</strong>
            <span>{tx(T.statTerms)}</span>
          </div>
        </div>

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

        <section className="panel" aria-label={lang === 'it' ? 'Il tuo percorso' : 'Your learning path'}>
          <div className="panelhead">
            <h2>{lang === 'it' ? 'I tuoi progressi' : 'Your progress'}</h2>
          </div>
          <div className="eco-stats">
            <div className="eco-stat">
              <strong>
                {tried}/{PRACTICE_IDS.length}
              </strong>
              <span>{lang === 'it' ? 'Scene provate' : 'Scenes attempted'}</span>
            </div>
            <div className="eco-stat">
              <strong>
                {attempted}/{EXERCISE_IDS.length}
              </strong>
              <span>{lang === 'it' ? 'Verifiche svolte' : 'Assessment attempts'}</span>
            </div>
            <div className="eco-stat">
              <strong>
                {correct}/{EXERCISE_IDS.length}
              </strong>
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

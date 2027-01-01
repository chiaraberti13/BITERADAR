import {
  ArrowRight,
  BookOpen,
  GraduationCap,
  MonitorPlay,
  Bot,
  Brain,
  Bug,
  Cloud,
  Code,
  Database,
  Download,
  FileArchive,
  Fish,
  Globe,
  HeartHandshake,
  History,
  KeyRound,
  Landmark,
  Link,
  ListChecks,
  Mail,
  MessageCircle,
  Microscope,
  MousePointerClick,
  Network,
  Package,
  PhoneOff,
  QrCode,
  Radar,
  Scale,
  ShieldCheck,
  ShoppingBag,
  Siren,
  Smartphone,
  UserX,
  Users
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

/** Topic icon for each guide: the card tile shows what the guide is about. */
const GUIDE_ICON: Record<string, LucideIcon> = {
  'what-is-phishing': Fish,
  'message-scam-field-guide': ListChecks,
  'sms-voice-and-messaging-scams': Smartphone,
  'whatsapp-and-messaging-app-scams': MessageCircle,
  'delivery-bank-and-authority-messages': Package,
  'i-clicked-what-now': MousePointerClick,
  'social-media-and-marketplace-scams': ShoppingBag,
  'job-investment-and-romance-scams': HeartHandshake,
  'protecting-family-and-colleagues': Users,
  headers: Mail,
  'social-engineering': Brain,
  'passwords-and-mfa': KeyRound,
  'incident-reporting': Siren,
  'links-and-spoofing': Link,
  payments: Landmark,
  'pec-and-legal-notices': Scale,
  'oauth-and-cloud-phishing': Cloud,
  authentication: ShieldCheck,
  'forensic-triage': Microscope,
  'attachment-and-container-analysis': FileArchive,
  'infrastructure-and-detection': Network,
  'html-email-tracking-and-hidden-content': Code,
  'lookalike-domains-and-brand-impersonation': Globe,
  'ai-generated-phishing-and-deepfakes': Bot,
  'qr-codes-and-quishing': QrCode,
  'fake-updates-and-malicious-downloads': Download,
  'data-breaches-and-privacy': Database,
  'sim-swap-and-account-takeover': PhoneOff,
  'malware-and-device-hygiene': Bug,
  'blackmail-money-mules-and-identity-theft': UserX,
  'from-alert-to-incident-soc-cases': Radar,
  'reconstructing-a-mail-incident': History
};
import { PRACTICE_INFO, type PracticeId } from '../content/practice';
import { useEffect, useState } from 'react';
import { useStore } from '../store';
import type { Language } from '../types';
import { RescueTriage } from './RescueTriage';
import guideData from '../content/guides.json';
import guidePractice from '../content/guide-practice.json';
import { LEARNING_TEXT } from '../i18n/ui/learning';
import { simText } from '../i18n/simText';
import { ArrowLeftIcon, ArrowRightIcon, ExternalIcon, SearchIcon } from './icons';

type Localized = Record<Language, string>;
type Practice = {
  scenario: Localized;
  question: Localized;
  solution: Localized;
  evidence?: { label: Localized; value: Localized }[];
  relatedGuide?: string;
  options?: Localized[];
  analyzerExample?: { id: string; prompt: Localized };
};
type GuideSection = {
  heading: Localized;
  it: string;
  en: string;
  pro?: Localized;
  example?: { title: Localized; code: string; note: Localized };
};
type GuideRef = { label: string; url: string };
type GuideShape = Omit<(typeof guideData)[number], 'sections' | 'level'> & {
  level: string;
  sections: GuideSection[];
  references?: GuideRef[];
};
const guides = guideData as unknown as GuideShape[];
const practiceCases: Partial<Record<string, Practice>> = guidePractice.cases;

const order = { base: 0, intermediate: 1, advanced: 2 } as const;
type Level = keyof typeof order;
const levelLabel: Record<Level, { it: string; en: string }> = {
  base: { it: 'Base', en: 'Beginner' },
  intermediate: { it: 'Intermedio', en: 'Intermediate' },
  advanced: { it: 'Avanzato', en: 'Advanced' }
};

function GuideReadingPath({ sections, lang }: { sections: GuideSection[]; lang: Language }) {
  const t = simText(LEARNING_TEXT, lang);
  const [active, setActive] = useState<number | null>(null);
  return (
    <nav className="learning-path" aria-label={t('learning-map')}>
      {sections.map((section, i) => (
        <button
          className="ds-btn"
          type="button"
          key={i}
          aria-current={active === i ? 'step' : undefined}
          onClick={() => {
            setActive(i);
            const el = document.getElementById('g-step-' + i);
            el?.scrollIntoView({ block: 'center' });
            el?.focus({ preventScroll: true });
          }}
        >
          <span className="ds-badge">{i + 1}</span> {section.heading[lang].replace(/^\d+\.\s+/, '')}
        </button>
      ))}
    </nav>
  );
}

function GuideChecklist({ items, lang }: { items: string[]; lang: Language }) {
  const t = simText(LEARNING_TEXT, lang);
  const [checked, setChecked] = useState<number[]>([]);
  return (
    <div className="guide-interactive-checklist">
      <ul className="guide-task-list">
        {items.map((item, i) => (
          <li key={i}>
            <label>
              <input
                type="checkbox"
                checked={checked.includes(i)}
                onChange={() => setChecked((prev) => (prev.includes(i) ? prev.filter((n) => n !== i) : [...prev, i]))}
              />
              <span>{item}</span>
            </label>
          </li>
        ))}
      </ul>
      <div className="guide-task-footer">
        <p role="status">
          {t('checklist-progress')}: {checked.length}/{items.length}
        </p>
        <button type="button" className="ds-btn" onClick={() => setChecked([])} disabled={!checked.length}>
          {t('reset-checklist')}
        </button>
      </div>
    </div>
  );
}

function PrivacyPage({ it }: { it: boolean }) {
  return (
    <>
      <header className="intro">
        <h1>Privacy</h1>
      </header>
      <section className="card">
        <h2>{it ? 'Dati e richieste di rete' : 'Data and network requests'}</h2>
        <p>
          {it
            ? 'All’apertura il servizio di hosting riceve la normale richiesta web, incluso l’IP. Il messaggio, gli allegati e il report rimangono in memoria sul dispositivo. L’analisi rimane aperta in memoria anche quando consulti altre sezioni. La cancellazione o il ricaricamento della pagina rimuovono l’analisi corrente. I file esportati restano nella cartella di download.'
            : 'At startup the hosting service receives the normal web request, including your IP. The message, attachments and report remain in device memory. Your analysis stays open in memory when you visit other sections. Clearing or reloading removes the current analysis. Exported files remain in your downloads.'}
        </p>
        <p>
          {it
            ? 'Solo il controllo DNS facoltativo comunica il dominio del mittente a Cloudflare DNS, che vede anche il tuo IP. Il controllo esteso può comunicare anche il dominio di firma e il selettore DKIM. La preferenza di lingua è locale. La modalità offline conserva solo i file pubblici dell’app. Nessuna telemetria o analytics.'
            : 'Only the optional DNS check sends the sender domain to Cloudflare DNS, which also sees your IP. The extended check can also send the DKIM signing domain and selector. The language preference is local. Offline mode caches public app assets only. No telemetry or analytics.'}
        </p>
      </section>
    </>
  );
}

export function Guide({ lang, privacy, path = 'guide' }: { lang: Language; privacy: boolean; path?: string }) {
  const it = lang === 'it';
  const setLastGuide = useStore((st) => st.setLastGuide);
  const [manualQuery, setManualQuery] = useState('');
  const [manualLevel, setManualLevel] = useState<'all' | Level>('all');

  const slug = path.startsWith('guide/') ? path.slice(6).replace(/\/+$/, '') : '';
  const selected = guides.find((g) => g.slug === slug);
  const selectedSlug = selected?.slug;
  useEffect(() => {
    if (selectedSlug) setLastGuide(selectedSlug);
  }, [selectedSlug, setLastGuide]);

  if (privacy) return <PrivacyPage it={it} />;

  const curriculum = [...guides].sort((a, b) => order[a.level as Level] - order[b.level as Level]);

  if (selected) {
    const level = selected.level as Level;
    const practice = practiceCases[selected.slug];
    const related = guides.find((guide) => guide.slug === practice?.relatedGuide);
    const pos = curriculum.findIndex((g) => g.slug === selected.slug);
    const prevGuide = pos > 0 ? curriculum[pos - 1] : null;
    const nextGuide = pos >= 0 && pos < curriculum.length - 1 ? curriculum[pos + 1] : null;

    return (
      <article className="guide-article" key={selected.slug}>
        <div className="eco-actions">
          <a className="ds-btn" href="#guide">
            <ArrowLeftIcon className="icon" />
            {it ? 'Tutte le guide' : 'All guides'}
          </a>
        </div>
        <header className="eco-manual-head">
          <p className={'level-badge level-' + level}>
            {levelLabel[level][lang]} · {selected.readingTime[lang]}
          </p>
          <p className="guide-audience">{selected.audience[lang]}</p>
          <h1>{selected.title[lang]}</h1>
          <p className="lead">{selected.goal[lang]}</p>
        </header>
        <div className="eco-manual-reader">
          <nav className="eco-manual-rail" aria-label={it ? 'In questa pagina' : 'On this page'}>
            <h2 className="eco-subhead">{it ? 'In questa pagina' : 'On this page'}</h2>
            {[
              ['g-plain', it ? 'In parole semplici' : 'In plain words'],
              selected.keyTerms && selected.keyTerms.length > 0 ? ['g-terms', it ? 'Concetti' : 'Concepts'] : null,
              ['g-steps', it ? 'Passi' : 'Steps'],
              practice ? ['g-practice', it ? 'Pratica' : 'Practice'] : null,
              selected.myths && selected.myths.length > 0 ? ['g-myths', it ? 'Miti' : 'Myths'] : null,
              ['g-checklist', it ? 'Checklist e fonti' : 'Checklist and sources']
            ].map((entry) =>
              entry ? (
                <button
                  className="eco-manual-jump"
                  key={entry[0]}
                  type="button"
                  onClick={() => {
                    const el = document.getElementById(entry[0]);
                    if (!el) return;
                    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                    el.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
                    const target = el.querySelector<HTMLElement>('h2') ?? el;
                    target.setAttribute('tabindex', '-1');
                    target.focus({ preventScroll: true });
                  }}
                >
                  {entry[1]}
                </button>
              ) : null
            )}
          </nav>
          <div className="eco-manual-body">
            {selected.slug === 'i-clicked-what-now' && <RescueTriage lang={lang} />}
            <aside className="card eco-manual-panel guide-plain" aria-labelledby="g-plain">
              <h2 id="g-plain">{it ? 'In parole semplici' : 'In plain words'}</h2>
              <p>{selected.plain[lang]}</p>
              <p>
                {it ? 'Mettilo in pratica: ' : 'Try it in a simulation: '}
                {selected.simulations.map((id, i) => {
                  const info = PRACTICE_INFO[id as PracticeId];
                  return (
                    <span key={id}>
                      {i > 0 ? ' · ' : ''}
                      <a href={info.href}>{info.title[lang]}</a>
                    </span>
                  );
                })}
              </p>
            </aside>

            {selected.keyTerms && selected.keyTerms.length > 0 && (
              <section className="card eco-manual-panel" id="g-terms" aria-labelledby="key-terms-heading">
                <h2 id="key-terms-heading">{it ? 'Concetti chiave' : 'Key concepts'}</h2>
                <dl className="guide-terms">
                  {selected.keyTerms.map((item) => (
                    <div className="guide-term-card" key={item.term}>
                      <dt>{item.term}</dt>
                      <dd>{item.def[lang]}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            )}

            <section className="card eco-manual-panel" id="g-steps">
              <h2>{it ? 'Passo per passo' : 'Step by step'}</h2>
              <GuideReadingPath sections={selected.sections} lang={lang} />
              <ol className="steps steps-stack">
                {selected.sections.map((section, i) => (
                  <li key={i}>
                    <span className="step-n" aria-hidden="true">
                      {i + 1}
                    </span>
                    <div className="guide-step-body">
                      <h3 className="guide-step-title" tabIndex={-1} id={'g-step-' + i}>
                        {section.heading[lang].replace(/^\d+\.\s+/, '')}
                      </h3>
                      <p>{section[lang]}</p>
                      {section.example && (
                        <figure className="guide-example">
                          <figcaption>{section.example.title[lang]}</figcaption>
                          <pre tabIndex={0}>
                            <code>{section.example.code}</code>
                          </pre>
                          <p>{section.example.note[lang]}</p>
                        </figure>
                      )}
                      {section.pro && <p className="guide-pro">{section.pro[lang]}</p>}
                    </div>
                  </li>
                ))}
              </ol>
            </section>

            {practice && (
              <section className="card eco-manual-panel" id="g-practice" aria-labelledby="guide-practice-heading">
                <h2 id="guide-practice-heading">{guidePractice.labels.title[lang]}</h2>
                <p>{practice.scenario[lang]}</p>
                {practice.evidence && (
                  <>
                    <h3>{guidePractice.labels.evidence[lang]}</h3>
                    <dl>
                      {practice.evidence.map(({ label, value }) => (
                        <div key={label.en}>
                          <dt>{label[lang]}</dt>
                          <dd>{value[lang]}</dd>
                        </div>
                      ))}
                    </dl>
                  </>
                )}
                <p>
                  <strong>{practice.question[lang]}</strong>
                </p>
                {practice.options && (
                  <ol className="guide-checklist list-decimal">
                    {practice.options.map((option) => (
                      <li key={option.en}>{option[lang]}</li>
                    ))}
                  </ol>
                )}
                <details>
                  <summary>{guidePractice.labels.solution[lang]}</summary>
                  <p>{practice.solution[lang]}</p>
                  {related && <a href={'#guide/' + related.slug}>{related.title[lang]}</a>}
                </details>
                {practice.analyzerExample && (
                  <div className="guide-meta">
                    <p>{practice.analyzerExample.prompt[lang]}</p>
                    <a
                      className="guide-cta"
                      href={'#analyzer/sample/' + practice.analyzerExample.id}
                      onClick={(event) => {
                        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                        document.getElementById('content')?.focus();
                      }}
                    >
                      <SearchIcon className="icon" />
                      {guidePractice.labels.analyzerExample[lang]}
                    </a>
                  </div>
                )}
              </section>
            )}

            {selected.myths && selected.myths.length > 0 && (
              <section className="card eco-manual-panel" id="g-myths" aria-labelledby="myths-heading">
                <h2 id="myths-heading">{it ? 'Errori comuni e falsi miti' : 'Common myths vs reality'}</h2>
                <div className="guide-myths">
                  {selected.myths.map((m, idx) => (
                    <div className="guide-myth-item" key={idx}>
                      <p className="myth-claim">{m.myth[lang]}</p>
                      <p className="myth-reality">{m.reality[lang]}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            <section
              className="card eco-manual-panel"
              id="g-checklist"
              aria-label={it ? 'Checklist e fonti' : 'Checklist and sources'}
            >
              {selected.checklist && selected.checklist[lang].length > 0 && (
                <>
                  <h2 id="checklist-heading">{it ? 'Checklist operativa rapida' : 'Quick verification checklist'}</h2>
                  <GuideChecklist key={selected.slug} items={selected.checklist[lang]} lang={lang} />
                </>
              )}
              {selected.references && selected.references.length > 0 && (
                <>
                  <h2 id="references-heading">{it ? 'Riferimenti tecnici' : 'Technical references'}</h2>
                  <ul className="guide-checklist guide-refs" aria-labelledby="references-heading">
                    {selected.references.map((ref) => (
                      <li key={ref.url}>
                        <a href={ref.url} rel="noreferrer">
                          {ref.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </>
              )}
              <p className="guide-meta">
                <a className="guide-source" href={selected.source} rel="noreferrer">
                  <ExternalIcon className="icon" />
                  {selected.sourceLabel || (it ? 'Fonte ufficiale' : 'Authoritative source')}
                </a>
                <a className="guide-cta" href="#analyzer">
                  <SearchIcon className="icon" />
                  {it ? 'Apri l’analizzatore' : 'Open the analyzer'}
                </a>
                <a className="guide-cta" href="#game">
                  {it ? 'Allenati in Spot the Phish' : 'Practice in Spot the Phish'} <ArrowRightIcon className="icon" />
                </a>
              </p>
              {(prevGuide || nextGuide) && (
                <nav className="guide-pager" aria-label={it ? 'Percorso tra le guide' : 'Guide navigation'}>
                  {prevGuide ? (
                    <a href={'#guide/' + prevGuide.slug}>
                      <ArrowLeftIcon className="icon" /> {prevGuide.title[lang]}
                    </a>
                  ) : (
                    <span aria-hidden="true" />
                  )}
                  {nextGuide && (
                    <a href={'#guide/' + nextGuide.slug}>
                      {nextGuide.title[lang]} <ArrowRightIcon className="icon" />
                    </a>
                  )}
                </nav>
              )}
            </section>
          </div>
        </div>
      </article>
    );
  }

  const pillars = [
    {
      title: it ? 'Isolamento e parsing sicuro' : 'Isolation and safe parsing',
      body: it
        ? 'Parsing .eml e .msg eseguito in un Web Worker con timeout; anteprima HTML sanificata da DOMPurify dentro iframe sandbox privo di script o rete.'
        : 'EML and MSG parsing runs inside a dedicated Web Worker with timeout; HTML previews are sanitized via DOMPurify inside a networkless sandboxed iframe.'
    },
    {
      title: it ? 'Modello di fiducia trasparente' : 'Transparent trust boundary',
      body: it
        ? 'Gli header Authentication-Results valgono come verificati solo al confine di ricezione; nessun verdetto “verde”, perché l’autenticazione tecnica non garantisce l’intento.'
        : 'Authentication-Results count as verified only at the receiving trust boundary; no “green light” verdict, because protocol compliance never guarantees intent.'
    },
    {
      title: it ? 'Standard aperti e zero telemetria' : 'Open standards and zero telemetry',
      body: it
        ? 'Allineamento organizzativo via Public Suffix List, rilevazione omografi Unicode UTR #39, hashing SHA-256 locale e redazione automatica di PII prima dell’esportazione.'
        : 'Organizational alignment via Public Suffix List, Unicode UTR #39 homograph checks, local SHA-256 hashing and automatic PII redaction prior to export.'
    }
  ];

  return (
    <div className="eco-catalog-stack">
      <header className="eco-manual-head">
        <p className="eyebrow">BiteRadar</p>
        <h1>{it ? 'Manuale' : 'Manual'}</h1>
        <p>
          {it
            ? 'Parti dalle basi oppure scegli un tema di triage avanzato. Ogni guida propone un caso sintetico con una domanda e una soluzione da confrontare con il tuo ragionamento.'
            : 'Start with the basics or explore an advanced triage topic. Each guide includes a synthetic case, a question and a worked answer to compare with your reasoning.'}
        </p>
      </header>
      {(() => {
        const levelCount = new Set(guides.map((g) => g.level)).size;
        const simCount = new Set(guides.flatMap((g) => g.simulations ?? [])).size;
        return (
          <div className="eco-stats">
            {(
              [
                [curriculum.length, it ? 'Guide' : 'Guides'],
                [levelCount, it ? 'Livelli' : 'Levels'],
                [simCount, it ? 'Simulazioni collegate' : 'Linked simulations']
              ] as [number, string][]
            ).map(([n, label], index) => {
              const StatIcon = [BookOpen, GraduationCap, MonitorPlay][index]!;
              return (
                <div className="eco-stat" key={label}>
                  <div className="eco-stat-top">
                    <strong>{n}</strong>
                    <StatIcon className="eco-stat-icon" aria-hidden="true" />
                  </div>
                  <span>{label}</span>
                </div>
              );
            })}
          </div>
        );
      })()}
      <section className="eco-controls">
        <div className="eco-pills" role="group" aria-label={it ? 'Livello' : 'Level'}>
          {(
            [
              ['all', it ? 'Tutti' : 'All'],
              ...(Object.keys(order) as Level[]).map((l) => [l, levelLabel[l][lang]] as [string, string])
            ] as [string, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className="ds-btn"
              aria-pressed={manualLevel === id}
              onClick={() => setManualLevel(id as 'all' | Level)}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="eco-searchrow">
          <label>
            {it ? 'Cerca nel manuale' : 'Search the manual'}
            <input
              type="search"
              value={manualQuery}
              onChange={(e) => setManualQuery(e.target.value)}
              placeholder={it ? 'Titolo, obiettivo o contenuto…' : 'Title, goal or content…'}
            />
          </label>
          <button
            type="button"
            className="ds-btn"
            onClick={() => {
              setManualLevel('all');
              setManualQuery('');
            }}
          >
            {it ? 'Azzera filtri' : 'Reset filters'}
          </button>
        </div>
      </section>
      {(() => {
        const fold = (s: string) =>
          s
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase();
        const q = manualQuery.trim();
        const guideText = (g: GuideShape) =>
          fold(
            [
              g.title[lang],
              g.goal[lang],
              (g.plain as Localized | undefined)?.[lang] ?? '',
              ...g.sections.flatMap((s) => [s.heading[lang], s[lang]])
            ].join(' ')
          );
        const shown = curriculum.filter(
          (g) => (manualLevel === 'all' || g.level === manualLevel) && (!q || guideText(g).includes(fold(q)))
        );
        return (
          <>
            <p className="eco-count" role="status">
              {shown.length + ' ' + (it ? 'di' : 'of') + ' ' + curriculum.length + ' ' + (it ? 'guide' : 'guides')}
            </p>
            <ol className="eco-manual-grid">
              {shown.map((guide) => {
                return (
                  <li key={guide.slug}>
                    <a className="eco-card eco-manual-card" href={'#guide/' + guide.slug}>
                      <span className="eco-tile" aria-hidden="true">
                        {(() => {
                          const Icon = GUIDE_ICON[guide.slug] ?? BookOpen;
                          return <Icon />;
                        })()}
                      </span>
                      <h2>{guide.title[lang]}</h2>
                      <p>{guide.goal[lang]}</p>
                      <span className="eco-actions">
                        {it ? 'Leggi la guida' : 'Read the guide'}
                        <ArrowRight aria-hidden="true" />
                      </span>
                    </a>
                  </li>
                );
              })}
            </ol>
            {!shown.length && (
              <p className="eco-count" role="status">
                {it
                  ? 'Nessuna guida corrisponde. Prova un altro termine o azzera i filtri.'
                  : 'No guide matches. Try another term or reset the filters.'}
              </p>
            )}
          </>
        );
      })()}
      <section className="card guide-arch" aria-labelledby="arch-heading">
        <h2 id="arch-heading">
          {it ? 'Architettura tecnica e principi forensi' : 'Technical architecture & forensic principles'}
        </h2>
        <p>
          {it
            ? 'BiteRadar è progettato come laboratorio didattico e strumento di triage deterministico: nessuna euristica opaca, nessuna AI esterna, ogni regola espone evidenza, limiti e spiegazioni legittime.'
            : 'BiteRadar is engineered as a deterministic triage assistant and learning lab: no black-box scoring, no external AI, and every rule surfaces evidence, limits and benign explanations.'}
        </p>
        <div className="arch-grid">
          {pillars.map((item) => (
            <div className="arch-item" key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

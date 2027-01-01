import {
  MonitorPlay,
  Layers,
  GraduationCap,
  ClipboardCheck,
  Package,
  PhoneCall,
  AudioLines,
  Smartphone,
  Link2,
  HeartHandshake,
  Headset,
  TrendingUp,
  BriefcaseBusiness,
  Crown,
  Megaphone,
  Store,
  QrCode,
  MonitorX,
  Wifi,
  ScanLine,
  FileText,
  Landmark,
  type LucideIcon
} from 'lucide-react';
import { useState } from 'react';
import type { Language } from '../types';
import { PRACTICE_IDS, PRACTICE_INFO, type PracticeId } from '../content/practice';
import { useStore } from '../store';
import { simText } from '../i18n/simText';
import { SIMHUB_TEXT } from '../i18n/ui/simHub';
import { ArrowRightIcon, GlobeIcon, MailIcon, MessageIcon, PhoneIcon, ScanSearchIcon, SparklesIcon } from './icons';

interface Entry {
  id: PracticeId;
  level: 'base' | 'intermediate';
  it: string;
  en: string;
}
/** Icona legata all'argomento di ogni scena; il canale resta il ripiego. */
const SCENE_ICON: Readonly<Record<string, LucideIcon>> = {
  'br-001': Package,
  'br-002': PhoneCall,
  'br-010': AudioLines,
  'br-017': Layers,
  'br-005': Smartphone,
  'br-011': Link2,
  'br-008': HeartHandshake,
  'br-009': Headset,
  'br-014': TrendingUp,
  'br-015': BriefcaseBusiness,
  'br-016': Crown,
  'br-003': Megaphone,
  'br-004': Store,
  'br-006': QrCode,
  'br-013': MonitorX,
  'br-019': Wifi,
  'br-007': ScanLine,
  'br-012': FileText,
  'br-018': Landmark
};

export const GROUPS: { id: string; it: string; en: string; itBody: string; enBody: string; items: Entry[] }[] = [
  {
    id: 'phone',
    it: 'Telefono e chiamate',
    en: 'Phone and calls',
    itBody: 'SMS e telefonate: il canale più familiare, dove la fretta fa più danni.',
    enBody: 'Text messages and phone calls: the most familiar channel, where urgency does the most damage.',
    items: [
      {
        id: 'br-001',
        level: 'base',
        it: 'Un SMS di consegna: pacco, codice e collegamento.',
        en: 'A delivery text: parcel, code and link.'
      },
      {
        id: 'br-002',
        level: 'base',
        it: 'Una telefonata che dice di essere la banca.',
        en: 'A phone call claiming to be your bank.'
      },
      {
        id: 'br-010',
        level: 'base',
        it: 'Una nota vocale che sembra di un familiare.',
        en: 'A voice note that seems to be from a relative.'
      },
      {
        id: 'br-017',
        level: 'intermediate',
        it: 'Un SMS, poi una telefonata, poi un’email: la stessa truffa su tre canali.',
        en: 'A text, then a call, then an email: the same scam on three channels.'
      }
    ]
  },
  {
    id: 'chat',
    it: 'Chat e social',
    en: 'Chats and social media',
    itBody: 'Persone che sembrano conosciute: account rubati, nuovi numeri, finti supporti.',
    enBody: 'People who seem familiar: stolen accounts, new numbers, fake support.',
    items: [
      {
        id: 'br-005',
        level: 'base',
        it: 'Un messaggio «ho cambiato numero» con una richiesta di soldi.',
        en: 'A “new number” message asking for money.'
      },
      {
        id: 'br-011',
        level: 'base',
        it: 'Un amico condivide un collegamento nel gruppo.',
        en: 'A friend shares a link in the group chat.'
      },
      {
        id: 'br-008',
        level: 'base',
        it: 'Una conoscenza online che chiede sempre di più.',
        en: 'An online acquaintance who asks for more and more.'
      },
      {
        id: 'br-009',
        level: 'base',
        it: 'Un finto supporto che risponde a un tuo post.',
        en: 'Fake support replying to your post.'
      },
      {
        id: 'br-014',
        level: 'base',
        it: 'Un gruppo che promette guadagni sicuri.',
        en: 'A group promising safe returns.'
      },
      {
        id: 'br-015',
        level: 'base',
        it: 'Un’offerta di lavoro da casa.',
        en: 'A work-from-home job offer.'
      },
      {
        id: 'br-016',
        level: 'intermediate',
        it: 'Il direttore ti scrive in chat e chiede un bonifico urgente.',
        en: 'The director messages you in chat asking for an urgent transfer.'
      }
    ]
  },
  {
    id: 'web',
    it: 'Web, acquisti e QR',
    en: 'Web, shopping and QR codes',
    itBody: 'Annunci, portali e codici da inquadrare: dove si decide se fidarsi di un indirizzo.',
    enBody: 'Ads, portals and codes to scan: where you decide whether to trust an address.',
    items: [
      { id: 'br-003', level: 'base', it: 'Un annuncio e un portale di pagamento.', en: 'An ad and a payment portal.' },
      {
        id: 'br-004',
        level: 'base',
        it: 'Un marketplace: venditore, caparra e pagamenti.',
        en: 'A marketplace: seller, deposit and payments.'
      },
      { id: 'br-006', level: 'base', it: 'Un codice QR sul parcometro.', en: 'A QR code on a parking meter.' },
      {
        id: 'br-013',
        level: 'base',
        it: 'Un avviso a schermo intero dice che il computer è infetto.',
        en: 'A full-screen warning says the computer is infected.'
      },
      {
        id: 'br-019',
        level: 'intermediate',
        it: 'Un Wi-Fi gratis al bar con una pagina che chiede le tue credenziali.',
        en: 'Free café Wi-Fi with a page asking for your credentials.'
      }
    ]
  },
  {
    id: 'mail',
    it: 'Posta elettronica',
    en: 'Email',
    itBody: 'Il canale del lavoro: intestazioni, autenticazione, allegati e pagamenti.',
    enBody: 'The workplace channel: headers, authentication, attachments and payments.',
    items: [
      {
        id: 'br-007',
        level: 'intermediate',
        it: 'Un’email dell’IT con un codice QR.',
        en: 'An IT email with a QR code.'
      },
      {
        id: 'br-012',
        level: 'intermediate',
        it: 'Una fattura con nuove coordinate bancarie.',
        en: 'An invoice with new bank details.'
      },
      {
        id: 'br-018',
        level: 'intermediate',
        it: 'Un avviso di pagamento che sembra di un ente pubblico (PagoPA/PEC).',
        en: 'A payment notice that looks like it is from a public body (PagoPA/PEC).'
      }
    ]
  }
];

export function SimHub({ lang }: { lang: Language }) {
  const it = lang === 'it';
  const t = simText(SIMHUB_TEXT, lang);
  const practice = useStore((s) => s.practice);
  const all = GROUPS.flatMap((g) => g.items);
  const tried = all.filter((e) => practice[e.id]).length;
  const nextId =
    PRACTICE_IDS.find((id) => !practice[id]) ??
    PRACTICE_IDS.find((id) => practice[id]?.first !== 'appropriate') ??
    PRACTICE_IDS[0];
  const next = all.find((e) => e.id === nextId)!;
  const [query, setQuery] = useState('');
  const [channel, setChannel] = useState('all');
  const [level, setLevel] = useState('all');
  const [progress, setProgress] = useState('all');
  const fold = (value: string) =>
    value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();
  const filtered = GROUPS.filter((group) => channel === 'all' || group.id === channel)
    .map((group) => ({
      ...group,
      items: group.items.filter((entry) => {
        if (query.trim() && !fold(PRACTICE_INFO[entry.id].title[lang] + ' ' + entry[lang]).includes(fold(query.trim())))
          return false;
        if (level !== 'all' && entry.level !== level) return false;
        const attempt = practice[entry.id];
        if (progress === 'new') return !attempt;
        if (progress === 'retry') return !!attempt && attempt.first !== 'appropriate';
        if (progress === 'recognised') return attempt?.first === 'appropriate';
        return true;
      })
    }))
    .filter((group) => group.items.length > 0);
  const filteredCount = filtered.reduce((count, group) => count + group.items.length, 0);
  const filtersActive = !!query || channel !== 'all' || level !== 'all' || progress !== 'all';
  function resetFilters() {
    setQuery('');
    setChannel('all');
    setLevel('all');
    setProgress('all');
  }
  const status = (id: PracticeId) => {
    const e = practice[id];
    if (!e) return null;
    return e.first === 'appropriate' ? t('status-first-ok') : t('status-retry');
  };
  const icons: Record<string, typeof PhoneIcon> = {
    phone: PhoneIcon,
    chat: MessageIcon,
    web: GlobeIcon,
    mail: MailIcon
  };
  const starters = [
    { id: 'br-001' as PracticeId, k: 'start-0' as const },
    { id: 'br-005' as PracticeId, k: 'start-1' as const },
    { id: 'br-006' as PracticeId, k: 'start-2' as const }
  ];
  return (
    <div className="eco-catalog-stack">
      <header className="eco-manual-head">
        <p className="eyebrow">BiteRadar</p>
        <h1>{it ? 'Pratica' : 'Practice'}</h1>
        <p className="lead">{t('lead')}</p>
        {tried > 0 && (
          <p className="hub-progress">
            {t('progress')}: <strong>{tried}</strong> / {all.length}
          </p>
        )}
      </header>
      <div className="eco-stats">
        <div className="eco-stat">
          <div className="eco-stat-top">
            <strong>{all.length}</strong>
            <MonitorPlay className="eco-stat-icon" aria-hidden="true" />
          </div>
          <span>{it ? 'Scene' : 'Scenes'}</span>
        </div>
        <div className="eco-stat">
          <div className="eco-stat-top">
            <strong>{GROUPS.length}</strong>
            <Layers className="eco-stat-icon" aria-hidden="true" />
          </div>
          <span>{it ? 'Canali' : 'Channels'}</span>
        </div>
        <div className="eco-stat">
          <div className="eco-stat-top">
            <strong>{new Set(all.map((e) => e.level)).size}</strong>
            <GraduationCap className="eco-stat-icon" aria-hidden="true" />
          </div>
          <span>{it ? 'Livelli' : 'Levels'}</span>
        </div>
        <div className="eco-stat">
          <div className="eco-stat-top">
            <strong>
              {tried}/{all.length}
            </strong>
            <ClipboardCheck className="eco-stat-icon" aria-hidden="true" />
          </div>
          <span>{it ? 'Scene provate' : 'Scenes attempted'}</span>
        </div>
      </div>
      <section className="eco-controls">
        <h2 className="eco-subhead">{it ? 'Attività consigliata' : 'Recommended activity'}</h2>
        <h3>{PRACTICE_INFO[next.id].title[lang]}</h3>
        <p>{next[lang]}</p>
        <div className="eco-actions">
          <a className="ds-btn ds-btn-primary" href={PRACTICE_INFO[next.id].href}>
            {it ? 'Apri attività' : 'Open activity'} <ArrowRightIcon className="icon" />
          </a>
        </div>
      </section>
      <section className="eco-controls" aria-labelledby="hub-filter-heading">
        <h2 className="eco-subhead" id="hub-filter-heading">
          {t('catalog-heading')}
        </h2>
        <div className="eco-pills" role="group" aria-label={t('filter-channel')}>
          {[{ id: 'all', it: 'Tutti', en: 'All' }, ...GROUPS].map((g) => (
            <button className="ds-btn" key={g.id} aria-pressed={channel === g.id} onClick={() => setChannel(g.id)}>
              {g[lang]}
            </button>
          ))}
        </div>
        <div className="eco-searchrow">
          <label>
            {t('catalog-search')}
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} />
          </label>
          <label>
            {t('filter-level')}
            <select className="ds-select" value={level} onChange={(e) => setLevel(e.target.value)}>
              <option value="all">{t('filter-all')}</option>
              <option value="base">{t('level-base')}</option>
              <option value="intermediate">{t('level-intermediate')}</option>
            </select>
          </label>
          <label>
            {t('filter-status')}
            <select className="ds-select" value={progress} onChange={(e) => setProgress(e.target.value)}>
              <option value="all">{t('filter-all')}</option>
              <option value="new">{t('filter-new')}</option>
              <option value="retry">{t('status-retry')}</option>
              <option value="recognised">{t('status-first-ok')}</option>
            </select>
          </label>
          <button type="button" className="ds-btn" disabled={!filtersActive} onClick={resetFilters}>
            {t('filter-reset')}
          </button>
        </div>
        <p role="status" className="eco-count">
          {t('filter-results')}: {filteredCount} / {all.length}
        </p>
        {!filteredCount && <p>{t('filter-empty')}</p>}
      </section>
      {filtered.map((g) => (
        <section key={g.id} className="eco-dashboard-section" aria-labelledby={`hub-${g.id}`}>
          <h2 id={`hub-${g.id}`} className="eco-subhead">
            {it ? g.it : g.en}
          </h2>
          <p>{it ? g.itBody : g.enBody}</p>
          <ul className="eco-grid eco-practice-grid">
            {g.items.map((e) => {
              const st = status(e.id);
              const TileIcon = SCENE_ICON[e.id] ?? icons[g.id] ?? MonitorPlay;
              return (
                <li key={e.id}>
                  <a className="eco-card" href={PRACTICE_INFO[e.id].href}>
                    <span className="eco-tile" aria-hidden="true">
                      <TileIcon />
                    </span>
                    <h3>{PRACTICE_INFO[e.id].title[lang]}</h3>
                    <p>{it ? e.it : e.en}</p>
                    <span className="eco-pills">
                      <span className="eco-tag eco-tag--area">
                        {e.level === 'base' ? t('level-base') : t('level-intermediate')}
                      </span>
                      <span className="eco-tag">
                        {e.level === 'base' ? t('minutes-base') : t('minutes-intermediate')}
                      </span>
                      {st && <span className="eco-tag eco-tag--cat">{st}</span>}
                    </span>
                    <span className="eco-actions">
                      {it ? 'Apri' : 'Open'} <ArrowRightIcon />
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      <details className="eco-controls">
        <summary>{t('other-paths')}</summary>
        <section aria-labelledby="hub-start" className="eco-dashboard-section">
          <h2 className="eco-subhead" id="hub-start">
            {t('start-title')}
          </h2>
          <p>{t('start-lead')}</p>
          <ol className="eco-grid eco-practice-grid">
            {starters.map((st, i) => {
              const TileIcon =
                SCENE_ICON[st.id] ??
                icons[GROUPS.find((g) => g.items.some((e) => e.id === st.id))?.id ?? ''] ??
                MonitorPlay;
              return (
                <li key={st.id}>
                  <a className="eco-card" href={PRACTICE_INFO[st.id].href}>
                    <span className="eco-tile" aria-hidden="true">
                      <TileIcon />
                    </span>
                    <h3>{PRACTICE_INFO[st.id].title[lang]}</h3>
                    <p>{t(st.k)}</p>
                    <span className="eco-pills">
                      <span className="eco-tag">
                        {it ? 'Passo' : 'Step'} {i + 1}
                      </span>
                      <span className="eco-tag">{t('minutes-base')}</span>
                    </span>
                    <span className="eco-actions">
                      {it ? 'Apri' : 'Open'} <ArrowRightIcon />
                    </span>
                  </a>
                </li>
              );
            })}
          </ol>
        </section>
        <section aria-labelledby="hub-quick" className="hub-quick">
          <SparklesIcon className="hub-icon" />
          <div>
            <h2 id="hub-quick">{t('quick-title')}</h2>
            <p>
              <strong>{t('quick-name')}.</strong> {t('quick-body')}
            </p>
          </div>
          <a className="ds-btn" href="#game">
            {t('quick-cta')}
          </a>
        </section>
        <section aria-labelledby="hub-reason" className="hub-quick">
          <SparklesIcon className="hub-icon" />
          <div>
            <h2 id="hub-reason">{t('reason-title')}</h2>
            <p>{t('reason-body')}</p>
          </div>
          <a className="ds-btn" href="#reason">
            {t('reason-cta')}
          </a>
        </section>
        <section aria-labelledby="hub-tools" className="hub-quick">
          <ScanSearchIcon className="hub-icon" />
          <div>
            <h2 id="hub-tools">{t('tools-title')}</h2>
            <p>{t('tools-body')}</p>
          </div>
          <a className="ds-btn" href="#analyzer">
            {t('tools-cta')}
          </a>
        </section>
      </details>
    </div>
  );
}

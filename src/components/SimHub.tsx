import type { Language } from '../types';
import { PRACTICE_INFO, type PracticeId } from '../content/practice';
import { useStore } from '../store';

interface Entry {
  id: PracticeId;
  level: 'base' | 'intermediate';
  it: string;
  en: string;
}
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
      }
    ]
  }
];

export function SimHub({ lang }: { lang: Language }) {
  const it = lang === 'it';
  const practice = useStore((s) => s.practice);
  const status = (id: PracticeId) => {
    const e = practice[id];
    if (!e) return it ? 'Non ancora provata' : 'Not tried yet';
    return e.first === 'appropriate'
      ? it
        ? 'Riconosciuta da solo al primo tentativo'
        : 'Recognized on your own at the first attempt'
      : it
        ? 'Da riprovare'
        : 'To retry';
  };
  return (
    <>
      <header className="intro">
        <h1>{it ? 'Simulazioni' : 'Simulations'}</h1>
        <p className="lead">
          {it
            ? 'Scene finte con strumenti che imitano quelli veri: telefono, chat, browser, posta. Ogni scena ha una versione truffa e una autentica, e alterna la variante quando la ripeti. Nessuna comunicazione viene inviata e nessun collegamento si apre.'
            : 'Fake scenes with tools that imitate the real ones: phone, chat, browser, mail. Each scene has a scam and a genuine version, and alternates when you repeat it. Nothing is sent and no link opens.'}
        </p>
      </header>
      {GROUPS.map((g) => (
        <section key={g.id} aria-labelledby={`hub-${g.id}`}>
          <h2 id={`hub-${g.id}`}>{it ? g.it : g.en}</h2>
          <p>{it ? g.itBody : g.enBody}</p>
          <ul className="guide-list">
            {g.items.map((e) => (
              <li key={e.id}>
                <a className="card guide-card" href={PRACTICE_INFO[e.id].href}>
                  <span className="guide-card-title">
                    {e.id.toUpperCase()} · {PRACTICE_INFO[e.id].title[lang]}
                  </span>
                  <span className="guide-goal">{it ? e.it : e.en}</span>
                  <span className={'level-badge level-' + (e.level === 'base' ? 'base' : 'intermediate')}>
                    {e.level === 'base' ? (it ? 'Base' : 'Basic') : it ? 'Intermedio' : 'Intermediate'}
                  </span>
                  <span className="guide-more">{status(e.id)}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <section aria-labelledby="hub-more">
        <h2 id="hub-more">{it ? 'Altro allenamento' : 'More practice'}</h2>
        <ul className="guide-list">
          <li>
            <a className="card guide-card" href="#game">
              <span className="guide-card-title">Spot the Phish</span>
              <span className="guide-goal">
                {it
                  ? '78 scenari su webmail e smartphone simulati, con campagne e indagine BEC.'
                  : '78 scenarios on simulated webmail and smartphone, with campaigns and a BEC investigation.'}
              </span>
            </a>
          </li>
        </ul>
      </section>
    </>
  );
}

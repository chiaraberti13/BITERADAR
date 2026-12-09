import type { Language } from '../types';
import { PRACTICE_INFO, type PracticeId } from '../content/practice';
import { useStore } from '../store';

interface Entry {
  id: PracticeId;
  it: string;
  en: string;
}
const GROUPS: { id: string; it: string; en: string; itBody: string; enBody: string; items: Entry[] }[] = [
  {
    id: 'phone',
    it: 'Telefono e chiamate',
    en: 'Phone and calls',
    itBody: 'SMS e telefonate: il canale più familiare, dove la fretta fa più danni.',
    enBody: 'Text messages and phone calls: the most familiar channel, where urgency does the most damage.',
    items: [
      {
        id: 'br-001',
        it: 'Un SMS di consegna: pacco, codice e collegamento.',
        en: 'A delivery text: parcel, code and link.'
      },
      { id: 'br-002', it: 'Una telefonata che dice di essere la banca.', en: 'A phone call claiming to be your bank.' },
      {
        id: 'br-010',
        it: 'Una nota vocale che sembra di un familiare.',
        en: 'A voice note that seems to be from a relative.'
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
        it: 'Un messaggio «ho cambiato numero» con una richiesta di soldi.',
        en: 'A “new number” message asking for money.'
      },
      {
        id: 'br-011',
        it: 'Un amico condivide un collegamento nel gruppo.',
        en: 'A friend shares a link in the group chat.'
      },
      {
        id: 'br-008',
        it: 'Una conoscenza online che chiede sempre di più.',
        en: 'An online acquaintance who asks for more and more.'
      },
      { id: 'br-009', it: 'Un finto supporto che risponde a un tuo post.', en: 'Fake support replying to your post.' }
    ]
  },
  {
    id: 'web',
    it: 'Web, acquisti e QR',
    en: 'Web, shopping and QR codes',
    itBody: 'Annunci, portali e codici da inquadrare: dove si decide se fidarsi di un indirizzo.',
    enBody: 'Ads, portals and codes to scan: where you decide whether to trust an address.',
    items: [
      { id: 'br-003', it: 'Un annuncio e un portale di pagamento.', en: 'An ad and a payment portal.' },
      {
        id: 'br-004',
        it: 'Un marketplace: venditore, caparra e pagamenti.',
        en: 'A marketplace: seller, deposit and payments.'
      },
      { id: 'br-006', it: 'Un codice QR sul parcometro.', en: 'A QR code on a parking meter.' }
    ]
  },
  {
    id: 'mail',
    it: 'Posta elettronica',
    en: 'Email',
    itBody: 'Il canale del lavoro: intestazioni, autenticazione, allegati e pagamenti.',
    enBody: 'The workplace channel: headers, authentication, attachments and payments.',
    items: [
      { id: 'br-007', it: 'Un’email dell’IT con un codice QR.', en: 'An IT email with a QR code.' },
      { id: 'br-012', it: 'Una fattura con nuove coordinate bancarie.', en: 'An invoice with new bank details.' }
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
            ? 'Scene finte con strumenti che imitano quelli veri: telefono, chat, browser, posta. Ogni scena ha una versione truffa e una autentica, e alterna la variante quando la ripeti. Nessuna comunicazione viene inviata e nessun collegamento si apre. Non sai da che parte inizi? Parti dall’SMS.'
            : 'Fake scenes with tools that imitate the real ones: phone, chat, browser, mail. Each scene has a scam and a genuine version, and alternates when you repeat it. Nothing is sent and no link opens. Not sure where to begin? Start with the text message.'}
        </p>
        <p className="actions">
          <a className="ds-btn ds-btn-primary" href="#sim">
            {it ? 'Inizia da qui: SMS di consegna' : 'Start here: delivery text'}
          </a>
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
                  <span className="guide-more">{status(e.id)}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <section aria-labelledby="hub-more">
        <h2 id="hub-more">{it ? 'Altri allenamenti' : 'More practice'}</h2>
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
          <li>
            <a className="card guide-card" href="#analyzer">
              <span className="guide-card-title">{it ? 'Analizzatore di email' : 'Email analyzer'}</span>
              <span className="guide-goal">
                {it
                  ? 'Incolla un’email o apri un esempio: intestazioni, autenticazione, link e report, tutto nel browser.'
                  : 'Paste an email or open a sample: headers, authentication, links and report, all in the browser.'}
              </span>
            </a>
          </li>
        </ul>
      </section>
    </>
  );
}

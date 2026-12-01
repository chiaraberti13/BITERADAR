import type { Language } from '../types';
import guides from '../content/guides.json';

const order = { base: 0, intermediate: 1, advanced: 2 } as const;
type Level = keyof typeof order;
const levelLabel: Record<Level, { it: string; en: string }> = {
  base: { it: 'Base', en: 'Beginner' },
  intermediate: { it: 'Intermedio', en: 'Intermediate' },
  advanced: { it: 'Avanzato', en: 'Advanced' }
};

export function Guide({ lang, privacy }: { lang: Language; privacy: boolean }) {
  const it = lang === 'it';
  if (privacy)
    return (
      <>
        <header className="intro">
          <h1>Privacy</h1>
        </header>
        <section className="card">
          <h2>{it ? 'Dati e richieste di rete' : 'Data and network requests'}</h2>
          <p>
            {it
              ? 'All’apertura il servizio di hosting riceve la normale richiesta web, incluso l’IP. Il messaggio, gli allegati e il report rimangono in memoria sul dispositivo. La cancellazione rimuove l’analisi corrente. I file esportati restano nella cartella di download.'
              : 'At startup the hosting service receives the normal web request, including your IP. The message, attachments and report remain in device memory. Clearing removes the current analysis. Exported files remain in your downloads.'}
          </p>
          <p>
            {it
              ? 'Solo il controllo DNS facoltativo comunica il dominio del mittente a Google DNS, che vede anche il tuo IP. Le preferenze di lingua e tema sono locali. La modalità offline conserva solo i file pubblici dell’app. Nessuna telemetria o analytics.'
              : 'Only the optional DNS check sends the sender domain to Google DNS, which also sees your IP. Language and theme preferences are local. Offline mode caches public app assets only. No telemetry or analytics.'}
          </p>
        </section>
      </>
    );

  const ordered = [...guides].sort((a, b) => order[a.level as Level] - order[b.level as Level]);
  return (
    <>
      <header className="intro">
        <h1>{it ? 'Guida all’analisi' : 'Analysis guide'}</h1>
        <p className="lead">
          {it
            ? 'Tre percorsi dal livello base a quello avanzato per imparare a leggere un’email con metodo. Ogni guida parte da un obiettivo concreto e rimanda a una fonte ufficiale.'
            : 'Three paths from beginner to advanced to learn how to read an email methodically. Each guide starts from a concrete goal and links to an authoritative source.'}
        </p>
      </header>
      <ol className="guide-list">
        {ordered.map((guide) => {
          const level = guide.level as Level;
          return (
            <li key={guide.slug}>
              <article className="card guide-card">
                <p className={'level-badge level-' + level}>{levelLabel[level][lang]}</p>
                <h2>
                  <a href={'/learn/' + lang + '/' + guide.slug + '/'}>{guide.title[lang]}</a>
                </h2>
                <p className="guide-goal">{guide.goal[lang]}</p>
                <p>{guide.sections[0][lang]}</p>
              </article>
            </li>
          );
        })}
      </ol>
    </>
  );
}

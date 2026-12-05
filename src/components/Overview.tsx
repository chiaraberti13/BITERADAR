import type { Language } from '../types';
import { DOMAINS, STATUS_LABEL } from '../content/coverage';
import { SECTION_HASH, type Section } from '../navigation';

const cards: { section: Exclude<Section, 'overview'>; title: [string, string]; body: [string, string] }[] = [
  {
    section: 'guide',
    title: ['Guida', 'Guide'],
    body: [
      '28 guide con caso di pratica, più la teoria dei laboratori e la privacy.',
      '28 guides with a practice case, plus the labs theory and the privacy page.'
    ]
  },
  {
    section: 'tools',
    title: ['Strumenti', 'Tools'],
    body: [
      'Analizzatore di email: header, autenticazione, link e report redatto, tutto nel browser.',
      'Email analyzer: headers, authentication, links and a redacted report, all in the browser.'
    ]
  },
  {
    section: 'labs',
    title: ['Laboratori', 'Labs'],
    body: [
      'Quattro laboratori (Trust, Link, DNS, Report) con tre casi ciascuno: legittimo, ambiguo, problematico.',
      'Four labs (Trust, Links, DNS, Report) with three cases each: legitimate, ambiguous, problematic.'
    ]
  },
  {
    section: 'simulations',
    title: ['Simulazioni', 'Simulations'],
    body: [
      'Spot the Phish: 78 scenari su webmail e smartphone simulati, con campagna di consapevolezza.',
      'Spot the Phish: 78 scenarios on simulated webmail and smartphone, with an awareness campaign.'
    ]
  },
  {
    section: 'glossary',
    title: ['Glossario', 'Glossary'],
    body: [
      'Termini di email security con cosa dicono e cosa non dimostrano, e la guida che li spiega.',
      'Email security terms with what they say and what they do not prove, and the guide that teaches them.'
    ]
  },
  {
    section: 'assessment',
    title: ['Verifica', 'Assessment'],
    body: [
      'Esercizi basati su scenari: ogni opzione è spiegata e gli errori finiscono in un ripasso.',
      'Scenario-based exercises: every option is explained and mistakes feed a review list.'
    ]
  }
];

const chain: [string, string][] = [
  ['Guida', 'Guide'],
  ['Strumento', 'Tool'],
  ['Laboratorio', 'Lab'],
  ['Simulazione', 'Simulation'],
  ['Verifica', 'Assessment'],
  ['Ripasso', 'Review']
];

export function Overview({ lang }: { lang: Language }) {
  const it = lang === 'it';
  const col = it ? 0 : 1;
  return (
    <>
      <header className="intro">
        <h1>{it ? 'Panoramica' : 'Overview'}</h1>
        <p className="lead">
          {it
            ? 'BiteRadar è un laboratorio di email forensics e SOC su dati sintetici: impari a leggere i segnali, a pesarli e a dichiarare cosa non puoi concludere.'
            : 'BiteRadar is an email forensics and SOC lab on synthetic data: you learn to read signals, weigh them and state what you cannot conclude.'}
        </p>
      </header>
      <section className="card" aria-labelledby="overview-chain">
        <h2 id="overview-chain">{it ? 'Percorso didattico' : 'Learning path'}</h2>
        <ol className="start-steps">
          {chain.map((step) => (
            <li key={step[0]}>
              <span>{step[col]}</span>
            </li>
          ))}
        </ol>
      </section>
      <ol className="guide-list">
        {cards.map((card) => (
          <li key={card.section}>
            <a className="card guide-card" href={SECTION_HASH[card.section]}>
              <span className="guide-card-title">{card.title[col]}</span>
              <span className="guide-goal">{card.body[col]}</span>
            </a>
          </li>
        ))}
      </ol>
      <section className="card" aria-labelledby="overview-coverage">
        <h2 id="overview-coverage">{it ? 'Copertura dei dodici domini' : 'Coverage of the twelve domains'}</h2>
        <p>
          {it
            ? 'Stato reale di ciò che esiste oggi. Ciò che è pianificato non è presentato come disponibile.'
            : 'The real state of what exists today. Anything planned is not presented as available.'}
        </p>
        <div
          className="coverage-scroll"
          role="region"
          aria-label={it ? 'Tabella di copertura' : 'Coverage table'}
          tabIndex={0}
        >
          <table>
            <thead>
              <tr>
                <th scope="col">{it ? 'Dominio' : 'Domain'}</th>
                <th scope="col">{it ? 'Guida' : 'Guide'}</th>
                <th scope="col">{it ? 'Strumento' : 'Tool'}</th>
                <th scope="col">{it ? 'Laboratorio' : 'Lab'}</th>
                <th scope="col">{it ? 'Simulazione' : 'Simulation'}</th>
                <th scope="col">{it ? 'Verifica' : 'Assessment'}</th>
              </tr>
            </thead>
            <tbody>
              {DOMAINS.map((domain) => (
                <tr key={domain.id}>
                  <th scope="row">{domain.name[lang]}</th>
                  <td>
                    {domain.guide ? (
                      <a
                        href={'#guide/' + domain.guide}
                        aria-label={(it ? 'Apri la guida: ' : 'Open the guide: ') + domain.name[lang]}
                      >
                        {it ? 'Apri' : 'Open'}
                      </a>
                    ) : (
                      STATUS_LABEL.PL[lang]
                    )}
                  </td>
                  <td>{STATUS_LABEL[domain.tool][lang]}</td>
                  <td>{STATUS_LABEL[domain.lab][lang]}</td>
                  <td>{STATUS_LABEL[domain.simulation][lang]}</td>
                  <td>{STATUS_LABEL[domain.assessment][lang]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

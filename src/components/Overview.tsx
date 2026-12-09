import type { Language } from '../types';
import { SECTION_HASH, type Section } from '../navigation';
import { Autonomy } from './Autonomy';

const cards: { section: Exclude<Section, 'overview'>; title: [string, string]; body: [string, string] }[] = [
  {
    section: 'guide',
    title: ['Guida', 'Guide'],
    body: [
      '28 guide con caso di pratica, sei approfondimenti tecnici con un caso pratico ciascuno e la privacy.',
      '28 guides with a practice case, six technical deep dives with a practice case each, and the privacy page.'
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
    section: 'simulations',
    title: ['Simulazioni', 'Simulations'],
    body: [
      'Spot the Phish (78 scenari su webmail e smartphone simulati), più dodici simulazioni interattive.',
      'Spot the Phish (78 scenarios on simulated webmail and smartphone), plus twelve interactive simulations.'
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

export function Overview({ lang }: { lang: Language }) {
  const it = lang === 'it';
  const col = it ? 0 : 1;
  return (
    <>
      <header className="intro">
        <h1>{it ? 'Panoramica' : 'Overview'}</h1>
        <p className="lead">
          {it
            ? 'BiteRadar è un laboratorio di sensibilizzazione e analisi delle minacce digitali su dati sintetici: impari a riconoscere i segnali, a pesarli e a dichiarare cosa non puoi concludere.'
            : 'BiteRadar is a digital-threat awareness and analysis lab on synthetic data: you learn to recognise signals, weigh them and state what you cannot conclude.'}
        </p>
      </header>
      <Autonomy lang={lang} />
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
    </>
  );
}

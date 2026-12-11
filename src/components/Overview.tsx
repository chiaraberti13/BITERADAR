import type { Language } from '../types';
import { SECTION_HASH, type Section } from '../navigation';
import { Autonomy } from './Autonomy';
import { Patterns } from './Patterns';
import { useStore } from '../store';
import { HelpNow } from './HelpNow';
import { Paths } from './Paths';
import { Skills } from './Skills';
import { NextUp } from './NextUp';

const cards: { section: Exclude<Section, 'overview'>; title: [string, string]; body: [string, string] }[] = [
  {
    section: 'guide',
    title: ['Guida', 'Guide'],
    body: [
      '32 guide per livello, ciascuna con un caso di pratica, e la pagina privacy.',
      '32 guides by level, each with a practice case, and the privacy page.'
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
      'Spot the Phish (103 scenari su webmail e smartphone simulati), più diciassette simulazioni interattive.',
      'Spot the Phish (103 scenarios on simulated webmail and smartphone), plus seventeen interactive simulations.'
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
  // A first visit shows the doors and the paths only; the progress panels appear once something was tried.
  const started = useStore((st) => Object.keys(st.practice).length + Object.keys(st.assessment).length > 0);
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
      <HelpNow lang={lang} />
      <section className="card" aria-labelledby="overview-doors">
        <h2 id="overview-doors">{it ? 'Da dove vuoi partire?' : 'Where do you want to start?'}</h2>
        <ul className="guide-list">
          <li>
            <a className="card guide-card" href="#hub">
              <span className="guide-card-title">
                {it ? 'Voglio imparare a riconoscere le truffe' : 'I want to learn to spot scams'}
              </span>
              <span className="guide-goal">
                {it
                  ? 'Scene realistiche di SMS, chiamate, chat e posta, con una versione truffa e una vera.'
                  : 'Realistic scenes of texts, calls, chats and mail, each with a scam and a genuine version.'}
              </span>
            </a>
          </li>
          <li>
            <a className="card guide-card" href="#guide/message-scam-field-guide">
              <span className="guide-card-title">
                {it ? 'Ho ricevuto un messaggio sospetto' : 'I received a suspicious message'}
              </span>
              <span className="guide-goal">
                {it
                  ? 'Nel frattempo non cliccare e non rispondere: verifica da un canale tuo, non da quello del messaggio. La guida spiega come riconoscerlo e che cosa fare.'
                  : 'Meanwhile do not click or reply: verify through a channel of your own, not the message’s. The guide explains how to recognise it and what to do.'}
              </span>
            </a>
          </li>
          <li>
            <a className="card guide-card" href="#analyzer">
              <span className="guide-card-title">
                {it ? 'Voglio analizzare un’email in modo tecnico' : 'I want to analyse an email technically'}
              </span>
              <span className="guide-goal">
                {it
                  ? 'Intestazioni, autenticazione, collegamenti e report, tutto nel browser.'
                  : 'Headers, authentication, links and a report, all in the browser.'}
              </span>
            </a>
          </li>
        </ul>
      </section>
      <Paths lang={lang} />
      <p>
        {it ? 'Lo usi con un gruppo? ' : 'Using it with a group? '}
        <a href="#groups">{it ? 'Per scuole, famiglie e PMI' : 'For schools, families and small businesses'}</a>
      </p>
      {started && (
        <>
          <Autonomy lang={lang} />
          <Patterns lang={lang} />
          <NextUp lang={lang} />
          <Skills lang={lang} />
        </>
      )}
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

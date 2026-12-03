import { useState } from 'react';
import type { Language } from '../types';
import { SCENARIOS, type Scenario } from '../content/dailyChallenge';
import { download } from '../report/download';
import { MailMock } from './MailMock';
import { buildSource } from '../lib/mailSource';
import { resolveMail } from '../content/mailBodies';

const prompts = {
  it: {
    heading: 'Prepara la discussione in aula',
    caseLabel: 'Caso da discutere',
    source: 'Casi per la discussione',
    sources: ['Bozza del formatore', '32 casi di Spot the Phish'],
    partial: 'Risposta con credito parziale · 1/3',
    full: 'Risposta argomentata · 3/3',
    partialReason:
      'Un punto per l’azione. Per gli altri due chiedi quale indizio la giustifica e che cosa resta da verificare.',
    fullReason:
      'Un punto per ogni elemento esplicito: indizio interpretato, limite riconosciuto, azione concreta. Accetta anche formulazioni equivalenti.',
    audience: 'Obiettivo della sessione',
    levels: ['Prendere una decisione sicura', 'Motivare una valutazione tecnica'],
    questions: [
      [
        'Quale richiesta hai ricevuto?',
        'Quale dettaglio puoi controllare prima di agire?',
        'Quale canale useresti per la verifica?'
      ],
      [
        'Quale osservazione sostiene la tua ipotesi?',
        'Quale spiegazione alternativa è compatibile con le stesse prove?',
        'Quale riscontro indipendente cambierebbe la decisione?'
      ]
    ],
    notes: 'Note per chi conduce',
    keys: ['Indizio e interpretazione', 'Limite delle prove', 'Azione attesa'],
    rubric:
      'Assegna un punto per ogni elemento motivato con un dettaglio del caso: osservazione, limite, azione. Registra il totale su 3 separatamente dalla risposta al quiz.',
    save: 'Scarica la scheda docente',
    evidence: 'Dati simulati del caso',
    ask: 'Domande per il gruppo'
  },
  en: {
    heading: 'Prepare a classroom discussion',
    caseLabel: 'Case to discuss',
    source: 'Discussion case source',
    sources: ['Trainer draft', '32 Spot the Phish cases'],
    partial: 'Partial-credit answer · 1/3',
    full: 'Reasoned answer · 3/3',
    partialReason:
      'One point for the action. For the other two, ask which observation supports it and what remains uncertain.',
    fullReason:
      'One point for each explicit element: an interpreted clue, an acknowledged limit and a concrete action. Accept equivalent wording.',
    audience: 'Session objective',
    levels: ['Make a safe decision', 'Defend a technical assessment'],
    questions: [
      [
        'What is the message asking you to do?',
        'Which detail can you check before acting?',
        'Which channel would you use to verify the request?'
      ],
      [
        'Which observation supports your hypothesis?',
        'What other explanation fits the same evidence?',
        'Which independent finding would change your decision?'
      ]
    ],
    notes: 'Facilitator notes',
    keys: ['Clue and interpretation', 'Limit of the evidence', 'Expected action'],
    rubric:
      'Award one point for each element supported by a detail from the case: observation, limit, action. Record the total out of 3 separately from the quiz answer.',
    save: 'Download facilitator sheet',
    evidence: 'Simulated case evidence',
    ask: 'Questions for the group'
  }
};

export function FacilitationSheet({ scenarios, lang }: { scenarios: Scenario[]; lang: Language }) {
  const [id, setId] = useState('');
  const [useLibrary, setUseLibrary] = useState(false);
  const [advanced, setAdvanced] = useState(false);
  const c = prompts[lang];
  const available = useLibrary ? SCENARIOS : scenarios;
  const item = available.find((s) => s.id === id) ?? available[0];
  const questions = c.questions[Number(advanced)];
  const notes = [item.whyItMatters[lang], item.whatYouCannotConclude[lang], item.safeAction[lang]];
  const clues = item.clues;
  const evidence = clues
    ? [
        ['From', clues.from],
        ['Reply-To', clues.replyTo],
        ['Return-Path', clues.returnPath],
        ['Authentication-Results', clues.auth],
        ['URL', clues.link],
        [lang === 'it' ? 'Allegato' : 'Attachment', clues.attachment]
      ]
        .filter((entry) => entry[1])
        .map(([label, value]) => label + ': ' + value)
    : [];
  function exportSheet() {
    const sections = [
      item.title[lang],
      c.levels[Number(advanced)],
      item.observed[lang],
      ...(evidence.length ? [c.evidence, evidence.join('\n')] : []),
      c.ask,
      questions.map((q, i) => i + 1 + '. ' + q).join('\n'),
      c.notes,
      c.rubric,
      c.partial,
      item.safeAction[lang],
      c.partialReason,
      c.full,
      notes.map((v, i) => c.keys[i] + ': ' + v).join('\n'),
      c.fullReason
    ];
    download(
      new Blob([sections.join('\n\n')], { type: 'text/plain;charset=utf-8' }),
      'biteradar-workshop-' + lang + '.txt'
    );
  }
  return (
    <section aria-label={c.heading}>
      <h3>{c.heading}</h3>
      <div className="trainer-grid">
        <label>
          {c.source}
          <select
            value={Number(useLibrary)}
            onChange={(e) => {
              setUseLibrary(e.target.value === '1');
              setId('');
            }}
          >
            {c.sources.map((v, i) => (
              <option key={i} value={i}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <label>
          {c.caseLabel}
          <select value={item.id} onChange={(e) => setId(e.target.value)}>
            {available.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title[lang]}
              </option>
            ))}
          </select>
        </label>
        <label>
          {c.audience}
          <select value={Number(advanced)} onChange={(e) => setAdvanced(e.target.value === '1')}>
            {c.levels.map((v, i) => (
              <option key={i} value={i}>
                {v}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p>{item.observed[lang]}</p>
      {evidence.length > 0 && (
        <details key={'evidence-' + item.id}>
          <summary>{c.evidence}</summary>
          <ul>
            {evidence.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </details>
      )}
      {item.clues && (
        <details key={'mail-' + item.id}>
          <summary>
            {lang === 'it'
              ? 'Mostra il messaggio come webmail (da proiettare)'
              : 'Show the message as webmail (to project)'}
          </summary>
          <MailMock
            scenario={item}
            lang={lang}
            rawHeader={buildSource(item.clues, resolveMail(item), Math.max(0, SCENARIOS.indexOf(item)), lang)}
          />
        </details>
      )}
      <h4>{c.ask}</h4>
      <ol>
        {questions.map((q) => (
          <li key={q}>{q}</li>
        ))}
      </ol>
      <details key={item.id}>
        <summary>{c.notes}</summary>
        <p>{c.rubric}</p>
        <h4>{c.partial}</h4>
        <blockquote>{item.safeAction[lang]}</blockquote>
        <p>{c.partialReason}</p>
        <h4>{c.full}</h4>
        <dl>
          {notes.map((v, i) => (
            <div key={i}>
              <dt>{c.keys[i]}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <p>{c.fullReason}</p>
      </details>
      <button type="button" onClick={exportSheet}>
        {c.save}
      </button>
    </section>
  );
}

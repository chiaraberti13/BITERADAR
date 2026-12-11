import { useState } from 'react';
import type { Language } from '../types';
import { REASON_CASES, scoreCase, type Certainty, type ReasonCase, type ReasonResult } from '../content/reasoning';

const CERTAINTY: { id: Certainty; it: string; en: string }[] = [
  { id: 'unsure', it: 'Incerto: i dati non bastano', en: 'Unsure: the data are not enough' },
  { id: 'probable', it: 'Probabile: i dati puntano in una direzione', en: 'Probable: the data point one way' },
  {
    id: 'certain',
    it: 'Quasi certo: i dati non lasciano alternative ragionevoli',
    en: 'Almost certain: the data leave no reasonable alternative'
  }
];
const MARK = ['✗', '≈', '✓'] as const;

function CaseView({ c, lang, onDone, last }: { c: ReasonCase; lang: Language; onDone: () => void; last: boolean }) {
  const it = lang === 'it';
  const [ticked, setTicked] = useState<number[]>([]);
  const [interp, setInterp] = useState<number | null>(null);
  const [cert, setCert] = useState<Certainty | null>(null);
  const [action, setAction] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const ready = interp !== null && cert !== null && action !== null;
  const result: ReasonResult | null =
    done && interp !== null && cert !== null && action !== null ? scoreCase(c, ticked, interp, cert, action) : null;
  const flip = (i: number) => setTicked((t) => (t.includes(i) ? t.filter((x) => x !== i) : [...t, i]));
  const locked = done;
  return (
    <section className="card reason-case" aria-labelledby={`${c.id}-t`}>
      <h2 id={`${c.id}-t`}>
        {c.title[lang]} <small>· {c.channel[lang]}</small>
      </h2>
      <blockquote className="reason-msg">
        {c.message.map((l) => (
          <p key={l.en}>{l[lang]}</p>
        ))}
      </blockquote>
      <p>
        <strong>{it ? 'Quello che sai tu: ' : 'What you know: '}</strong>
        {c.context[lang]}
      </p>

      <fieldset disabled={locked}>
        <legend>
          {it
            ? '1. Osserva: quali frasi sono fatti che si vedono, non conclusioni?'
            : '1. Observe: which statements are facts you can see, not conclusions?'}
        </legend>
        {c.statements.map((s, i) => (
          <label key={s.text.en} className="rescue-option">
            <input type="checkbox" checked={ticked.includes(i)} onChange={() => flip(i)} /> {s.text[lang]}
          </label>
        ))}
      </fieldset>
      <fieldset disabled={locked}>
        <legend>
          {it ? '2. Interpreta: qual è la lettura meglio sostenuta?' : '2. Interpret: which reading is best supported?'}
        </legend>
        {c.interpretations.map((x, i) => (
          <label key={x.text.en} className="rescue-option">
            <input type="radio" name={`${c.id}-i`} checked={interp === i} onChange={() => setInterp(i)} />{' '}
            {x.text[lang]}
          </label>
        ))}
      </fieldset>
      <fieldset disabled={locked}>
        <legend>
          {it ? '3. Quanto puoi essere sicuro con questi dati?' : '3. How sure can you be with these data?'}
        </legend>
        {CERTAINTY.map((x) => (
          <label key={x.id} className="rescue-option">
            <input type="radio" name={`${c.id}-c`} checked={cert === x.id} onChange={() => setCert(x.id)} />{' '}
            {it ? x.it : x.en}
          </label>
        ))}
      </fieldset>
      <fieldset disabled={locked}>
        <legend>{it ? '4. Agisci: che cosa fai adesso?' : '4. Act: what do you do now?'}</legend>
        {c.actions.map((x, i) => (
          <label key={x.text.en} className="rescue-option">
            <input type="radio" name={`${c.id}-a`} checked={action === i} onChange={() => setAction(i)} />{' '}
            {x.text[lang]}
          </label>
        ))}
      </fieldset>
      {!done && (
        <button type="button" className="ds-btn" disabled={!ready} onClick={() => setDone(true)}>
          {it ? 'Vedi il confronto' : 'See the comparison'}
        </button>
      )}
      <div role="status" aria-live="polite">
        {result && interp !== null && cert !== null && action !== null && (
          <div className="reason-result">
            <h3>
              {result.verdict === 'solid'
                ? it
                  ? 'Ragionamento solido'
                  : 'Solid reasoning'
                : result.verdict === 'weak-reasoning'
                  ? it
                    ? 'Azione giusta, ragionamento da rafforzare'
                    : 'Right action, reasoning to strengthen'
                  : it
                    ? 'Da rivedere'
                    : 'Needs another look'}
            </h3>
            <p>
              {it ? 'Osservazione' : 'Observation'}: {result.observation}/{result.observationMax} ·{' '}
              {it ? 'Interpretazione' : 'Interpretation'}: {MARK[result.interpretation]} ·{' '}
              {it ? 'Sicurezza' : 'Certainty'}: {MARK[result.certainty]} · {it ? 'Azione' : 'Action'}:{' '}
              {MARK[result.action]}
            </p>
            {result.verdict === 'weak-reasoning' && (
              <p>
                {it
                  ? 'Hai scelto bene, ma per motivi poco solidi: in una situazione diversa la stessa scorciatoia potrebbe portarti fuori strada.'
                  : 'You chose well, but for shaky reasons: in a different situation the same shortcut could lead you astray.'}
              </p>
            )}
            <h4>{it ? 'Fatti e conclusioni' : 'Facts and conclusions'}</h4>
            <ul>
              {c.statements.map((s, i) => (
                <li key={s.text.en}>
                  <strong>{s.fact ? (it ? 'Fatto' : 'Fact') : it ? 'Conclusione' : 'Conclusion'}</strong>
                  {ticked.includes(i) === s.fact ? ' ✓' : ' ✗'} — {s.why[lang]}
                </li>
              ))}
            </ul>
            <h4>{it ? 'Interpretazione scelta' : 'Interpretation chosen'}</h4>
            <p>{c.interpretations[interp]?.why[lang]}</p>
            <h4>{it ? 'Quanto essere sicuri' : 'How sure to be'}</h4>
            <p>{c.certaintyWhy[lang]}</p>
            <h4>{it ? 'Le azioni' : 'The actions'}</h4>
            <ul>
              {c.actions.map((x, i) => (
                <li key={x.text.en}>
                  <strong>{x.text[lang]}</strong> {i === action ? (it ? '(la tua)' : '(yours)') : ''} — {x.why[lang]}
                </li>
              ))}
            </ul>
            <p className="soc-note">
              {it
                ? 'L’assenza di indicatori sospetti non dimostra che un messaggio sia sicuro, e un indicatore da solo non lo dimostra falso.'
                : 'The absence of suspicious indicators does not prove a message is safe, and a single indicator does not prove it fake.'}
            </p>
            <button type="button" className="ds-btn" onClick={onDone}>
              {last ? (it ? 'Ricomincia' : 'Start again') : it ? 'Caso successivo' : 'Next case'}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

/** AN-49: structured exercise "observe, interpret, calibrate, act". Runs locally, stores nothing. */
export function ReasonSteps({ lang }: { lang: Language }) {
  const it = lang === 'it';
  const [index, setIndex] = useState(0);
  const c = REASON_CASES[index] as ReasonCase;
  return (
    <div className="reason">
      <h1>{it ? 'Ragiona in quattro passi' : 'Reason in four steps'}</h1>
      <p>
        {it
          ? 'Per ogni caso separi ciò che vedi da ciò che deduci, scegli la lettura meglio sostenuta, dici quanto puoi essere sicuro e solo alla fine decidi. Una decisione giusta presa per un motivo fragile conta come competenza a metà. Messaggi, nomi e importi sono inventati e non si apre nulla.'
          : 'In each case you separate what you see from what you infer, pick the best-supported reading, say how sure you can be and only then decide. A right decision for a shaky reason counts as half a skill. Messages, names and amounts are invented and nothing is opened.'}
      </p>
      <p className="soc-note">
        {it ? 'Caso' : 'Case'} {index + 1} / {REASON_CASES.length}
      </p>
      <CaseView
        key={c.id}
        c={c}
        lang={lang}
        last={index === REASON_CASES.length - 1}
        onDone={() => setIndex((i) => (i + 1) % REASON_CASES.length)}
      />
    </div>
  );
}

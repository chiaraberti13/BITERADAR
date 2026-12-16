import type { Language } from '../types';
import { EXERCISES } from '../assessment/catalog';
import { PRACTICE_IDS, PRACTICE_INFO } from '../content/practice';
import { useStore, type PracticeEntry } from '../store';

/**
 * Success is autonomous recognition, not a score: did the person spot the risk and choose a safe
 * behaviour on the FIRST attempt, before any feedback? Everything is derived from local progress
 * (id, tone, day) and nothing is sent anywhere. It is not a certification.
 */
type StatusKind = 'solo' | 'later' | 'retry' | 'untried';

function statusOf(entry: PracticeEntry | undefined, it: boolean): { kind: StatusKind; label: string } {
  if (!entry) return { kind: 'untried', label: it ? 'Non provato' : 'Not tried' };
  if (entry.first === 'appropriate')
    return { kind: 'solo', label: it ? 'Riconosciuto da solo' : 'Recognized on your own' };
  if (entry.last === 'appropriate')
    return {
      kind: 'later',
      label: it ? `Dopo ${entry.attempts} tentativi` : `After ${entry.attempts} attempts`
    };
  return { kind: 'retry', label: it ? 'Da riprovare' : 'To retry' };
}

export function Autonomy({ lang }: { lang: Language }) {
  const it = lang === 'it';
  const practice = useStore((s) => s.practice);
  const assessment = useStore((s) => s.assessment);
  const reset = useStore((s) => s.resetPractice);
  const tried = PRACTICE_IDS.filter((id) => practice[id]);
  const triedFraud = tried.filter((id) => practice[id]?.firstVariant !== 'genuine');
  const triedGenuine = tried.filter((id) => practice[id]?.firstVariant === 'genuine');
  const aloneFraud = triedFraud.filter((id) => practice[id]?.first === 'appropriate').length;
  const aloneGenuine = triedGenuine.filter((id) => practice[id]?.first === 'appropriate').length;
  const answered = EXERCISES.filter((e) => assessment[e.id]);
  const aloneAnswers = answered.filter((e) => assessment[e.id]?.first).length;
  const started = tried.length > 0 || answered.length > 0;
  return (
    <section className="card" aria-labelledby="overview-autonomy">
      <h2 id="overview-autonomy">{it ? 'Il tuo riconoscimento autonomo' : 'Your autonomous recognition'}</h2>
      <p>
        {it
          ? 'Nessun punteggio: conta se hai riconosciuto il rischio e scelto un comportamento sicuro da solo, al primo tentativo, prima di vedere il feedback.'
          : 'No score: what counts is whether you recognized the risk and chose a safe behaviour on your own, at the first attempt, before seeing any feedback.'}
      </p>
      {!started ? (
        <p>
          {it
            ? 'Non hai ancora provato nulla: avvia una simulazione e decidi come se fosse reale.'
            : 'You have not tried anything yet: start a simulation and decide as if it were real.'}
        </p>
      ) : (
        <ul className="stat-row">
          <li className="stat-tile">
            <span className="stat-num">
              {aloneFraud}
              <span className="stat-of"> / {triedFraud.length}</span>
            </span>
            <span className="stat-label">{it ? 'Truffe riconosciute da solo' : 'Scams recognized on your own'}</span>
          </li>
          <li className="stat-tile">
            <span className="stat-num">
              {aloneGenuine}
              <span className="stat-of"> / {triedGenuine.length}</span>
            </span>
            <span className="stat-label">
              {it ? 'Comunicazioni vere non scambiate per truffe' : 'Genuine messages not mistaken for scams'}
            </span>
          </li>
          <li className="stat-tile">
            <span className="stat-num">
              {aloneAnswers}
              <span className="stat-of"> / {answered.length}</span>
            </span>
            <span className="stat-label">
              {it ? 'Verifica: corrette al primo tentativo' : 'Assessment: right at the first attempt'}
            </span>
          </li>
        </ul>
      )}
      <ul className="status-grid">
        {PRACTICE_IDS.map((id) => {
          const s = statusOf(practice[id], it);
          return (
            <li key={id}>
              <a className="status-name" href={PRACTICE_INFO[id].href}>
                {PRACTICE_INFO[id].title[lang]}
              </a>
              <span className={'status-badge is-' + s.kind}>{s.label}</span>
            </li>
          );
        })}
      </ul>
      <p className="autonomy-note">
        <small>
          {it
            ? 'Il progresso resta solo su questo dispositivo (id, esito e giorno) e non è una certificazione: è un modo per vedere dove ti serve ancora un aiuto.'
            : 'Progress stays on this device only (id, outcome and day) and is not a certification: it shows where you still need help.'}
        </small>
      </p>
      {started && (
        <button type="button" className="ds-btn ds-btn--sm" onClick={reset}>
          {it ? 'Azzera i progressi' : 'Reset progress'}
        </button>
      )}
    </section>
  );
}

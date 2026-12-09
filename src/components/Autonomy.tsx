import type { Language } from '../types';
import { EXERCISES } from '../assessment/catalog';
import { PRACTICE_IDS, PRACTICE_INFO } from '../content/practice';
import { useStore, type PracticeEntry } from '../store';

/**
 * Success is autonomous recognition, not a score: did the person spot the risk and choose a safe
 * behaviour on the FIRST attempt, before any feedback? Everything is derived from local progress
 * (id, tone, day) and nothing is sent anywhere. It is not a certification.
 */
function status(entry: PracticeEntry | undefined, it: boolean) {
  if (!entry) return it ? 'Non ancora provato' : 'Not tried yet';
  if (entry.first === 'appropriate')
    return it ? 'Riconosciuto da solo al primo tentativo' : 'Recognized on your own at the first attempt';
  if (entry.last === 'appropriate')
    return it ? `Riconosciuto dopo ${entry.attempts} tentativi` : `Recognized after ${entry.attempts} attempts`;
  return it ? 'Da riprovare: il rischio non è ancora stato riconosciuto' : 'To retry: the risk is not yet recognized';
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
  return (
    <section className="card" aria-labelledby="overview-autonomy">
      <h2 id="overview-autonomy">{it ? 'Il tuo riconoscimento autonomo' : 'Your autonomous recognition'}</h2>
      <p>
        {it
          ? 'Nessun punteggio: conta se hai riconosciuto il rischio e scelto un comportamento sicuro da solo, al primo tentativo, prima di vedere il feedback.'
          : 'No score: what counts is whether you recognized the risk and chose a safe behaviour on your own, at the first attempt, before seeing any feedback.'}
      </p>
      {tried.length === 0 && answered.length === 0 ? (
        <p>
          {it
            ? 'Non hai ancora provato nulla: avvia una simulazione e decidi come se fosse reale.'
            : 'You have not tried anything yet: start a simulation and decide as if it were real.'}
        </p>
      ) : (
        <ul>
          <li>
            {it
              ? `Truffe riconosciute da solo: ${aloneFraud} su ${triedFraud.length} (${PRACTICE_IDS.length} simulazioni disponibili).`
              : `Scams recognized on your own: ${aloneFraud} of ${triedFraud.length} (${PRACTICE_IDS.length} simulations available).`}
          </li>
          <li>
            {it
              ? `Comunicazioni vere riconosciute da solo, senza scambiarle per truffe: ${aloneGenuine} su ${triedGenuine.length}.`
              : `Genuine communications recognized on your own, without mistaking them for scams: ${aloneGenuine} of ${triedGenuine.length}.`}
          </li>
          <li>
            {it
              ? `Verifica: ${aloneAnswers} su ${answered.length} risposte corrette al primo tentativo (${EXERCISES.length} esercizi).`
              : `Assessment: ${aloneAnswers} of ${answered.length} answers right at the first attempt (${EXERCISES.length} exercises).`}
          </li>
        </ul>
      )}
      <ul className="guide-list">
        {PRACTICE_IDS.map((id) => (
          <li key={id}>
            <a href={PRACTICE_INFO[id].href}>{PRACTICE_INFO[id].title[lang]}</a>: {status(practice[id], it)}
          </li>
        ))}
      </ul>
      <p className="autonomy-note">
        <small>
          {it
            ? 'Il progresso resta solo su questo dispositivo (id, esito e giorno) e non è una certificazione: è un modo per vedere dove ti serve ancora un aiuto.'
            : 'Progress stays on this device only (id, outcome and day) and is not a certification: it shows where you still need help.'}
        </small>
      </p>
      {(tried.length > 0 || answered.length > 0) && (
        <button type="button" className="ds-btn ds-btn--sm" onClick={reset}>
          {it ? 'Azzera i progressi' : 'Reset progress'}
        </button>
      )}
    </section>
  );
}

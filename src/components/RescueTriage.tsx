import { useState } from 'react';
import type { Language } from '../types';
import { RESCUE_ANSWERS, rescuePlan, type RescueAction, type RescueContext } from '../content/rescue';

/** Interactive "what did you do?" helper shown at the top of the "I clicked" guide. Runs locally, stores nothing. */
export function RescueTriage({ lang }: { lang: Language }) {
  const it = lang === 'it';
  const [picked, setPicked] = useState<RescueAction[]>([]);
  const [context, setContext] = useState<RescueContext>('private');
  const plan = rescuePlan(picked, context);
  const toggle = (id: RescueAction) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  return (
    <section className="card rescue" aria-labelledby="rescue-title">
      <h2 id="rescue-title">
        {it ? 'Dimmi cosa hai fatto: ti propongo i primi passi' : 'Tell me what you did: I will suggest first steps'}
      </h2>
      <p>
        {it
          ? 'Scegli tutto ciò che si applica. Nessun dato lascia il tuo browser. Sono indicazioni generali, non una diagnosi: nel dubbio chiama la banca o l’assistenza ufficiale.'
          : 'Pick everything that applies. No data leaves your browser. This is general guidance, not a diagnosis: when in doubt call your bank or official support.'}
      </p>
      <fieldset>
        <legend>{it ? 'Che cosa è successo?' : 'What happened?'}</legend>
        {RESCUE_ANSWERS.map((a) => (
          <label key={a.id} className="rescue-option">
            <input type="checkbox" checked={picked.includes(a.id)} onChange={() => toggle(a.id)} /> {a.label[lang]}
          </label>
        ))}
      </fieldset>
      <fieldset>
        <legend>{it ? 'Dove è successo?' : 'Where did it happen?'}</legend>
        {(['private', 'work'] as const).map((c) => (
          <label key={c} className="rescue-option">
            <input type="radio" name="rescue-ctx" checked={context === c} onChange={() => setContext(c)} />{' '}
            {c === 'private'
              ? it
                ? 'A titolo personale'
                : 'Personally'
              : it
                ? 'Con un dispositivo o account di lavoro'
                : 'On a work device or account'}
          </label>
        ))}
      </fieldset>
      <div role="status" aria-live="polite">
        {plan.steps.length > 0 && (
          <>
            <h3>{it ? 'Cosa fare, in quest’ordine' : 'What to do, in this order'}</h3>
            <ol>
              {[...plan.work, ...plan.steps].map((s) => (
                <li key={s.en}>{s[lang]}</li>
              ))}
            </ol>
            <h3>{it ? 'In ogni caso' : 'In any case'}</h3>
            <ul>
              {plan.always.map((s) => (
                <li key={s.en}>{s[lang]}</li>
              ))}
            </ul>
          </>
        )}
      </div>
    </section>
  );
}

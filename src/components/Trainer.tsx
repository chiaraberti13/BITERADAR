import { useMemo, useRef, useState } from 'react';
import { trainerHelp } from '../content/onboarding';
import { HelpList } from './HelpList';
import { SCENARIOS, type GameAnswer, type Level, type Scenario } from '../content/dailyChallenge';
import type { Language } from '../types';
import { uiMessages } from '../i18n';
import { download } from '../report/download';
import { collections, validSet } from '../content/collections';
import { FacilitationSheet } from './FacilitationSheet';
import { MailMock } from './MailMock';
import { buildSource } from '../lib/mailSource';
import { resolveMail } from '../content/mailBodies';
import guides from '../content/guides.json';

const actionChoices = ['proceed', 'report', 'verify'] as const;
type ActionChoice = (typeof actionChoices)[number];
const actionByJudgment: Record<GameAnswer, ActionChoice> = {
  legitimate: 'proceed',
  phishing: 'report',
  'verify-elsewhere': 'verify'
};

export function Trainer({
  lang,
  custom,
  onSave
}: {
  lang: Language;
  custom: Scenario[];
  onSave: (s: Scenario[]) => void;
}) {
  const it = lang === 'it';
  const game = uiMessages(lang).game;
  const [draft, setDraft] = useState(() => JSON.stringify(custom.length ? custom : [SCENARIOS[0]], null, 2));
  const [feedback, setFeedback] = useState('');
  const filePicker = useRef<HTMLInputElement>(null);

  // Guided scenario builder state (for non-technical trainers and workshop facilitators)
  const [newTitleIt, setNewTitleIt] = useState('');
  const [newTitleEn, setNewTitleEn] = useState('');
  const [newLevel, setNewLevel] = useState<Level>(2);
  const [newAnswer, setNewAnswer] = useState<GameAnswer>('verify-elsewhere');
  const [newActionChoice, setNewActionChoice] = useState<ActionChoice | ''>('');
  const [newObsIt, setNewObsIt] = useState('');
  const [newObsEn, setNewObsEn] = useState('');
  const [newWhyIt, setNewWhyIt] = useState('');
  const [newWhyEn, setNewWhyEn] = useState('');
  const [newActIt, setNewActIt] = useState('');
  const [newActEn, setNewActEn] = useState('');
  const [newFrom, setNewFrom] = useState('');
  const [newAuth, setNewAuth] = useState('');
  const [newLink, setNewLink] = useState('');
  const [newGuideSlug, setNewGuideSlug] = useState('forensic-triage');
  const [newSubjectIt, setNewSubjectIt] = useState('');
  const [newSubjectEn, setNewSubjectEn] = useState('');
  const [newMailIt, setNewMailIt] = useState('');
  const [newMailEn, setNewMailEn] = useState('');
  const [newCtaIt, setNewCtaIt] = useState('');
  const [newCtaEn, setNewCtaEn] = useState('');
  const [newAttach, setNewAttach] = useState('');
  const [previewId, setPreviewId] = useState<string | null>(null);

  const parsedSet = useMemo(() => {
    try {
      const data: unknown = JSON.parse(draft);
      return validSet(data) ? data : null;
    } catch {
      return null;
    }
  }, [draft]);

  function apply() {
    try {
      const data: unknown = JSON.parse(draft);
      if (!validSet(data)) throw Error();
      onSave(data);
      setFeedback(
        it
          ? `Set applicato (${data.length} casi). Apri Spot the Phish e scegli “Set del formatore”.`
          : `Set applied (${data.length} cases). Open Spot the Phish and pick “Trainer set”.`
      );
    } catch {
      setFeedback(
        it
          ? 'Controlla i campi bilingui (it/en), i livelli (1–3), gli identificativi univoci e l’eventuale azione attesa.'
          : 'Check bilingual fields (it/en), levels (1–3), unique IDs and any expected action.'
      );
    }
  }

  function makeEntry(id: string): Scenario {
    const titleIt = newTitleIt.trim();
    const titleEn = newTitleEn.trim() || titleIt;
    const obsIt = newObsIt.trim();
    const obsEn = newObsEn.trim() || obsIt;
    const action = newActionChoice || actionByJudgment[newAnswer];
    const paragraphs = (v: string) =>
      v
        .split(/\n{2,}/)
        .map((x) => x.trim())
        .filter(Boolean);
    const bodyIt = paragraphs(newMailIt);
    const bodyEn = paragraphs(newMailEn);
    const subjectIt = newSubjectIt.trim() || titleIt;
    const mail =
      bodyIt.length || newCtaIt.trim() || newAttach.trim()
        ? {
            subject: { it: subjectIt || '—', en: newSubjectEn.trim() || subjectIt || '—' },
            body: bodyIt.map((p, i) => ({ it: p, en: bodyEn[i] ?? p })),
            ...(newCtaIt.trim() && newLink.trim()
              ? {
                  cta: { label: { it: newCtaIt.trim(), en: newCtaEn.trim() || newCtaIt.trim() }, href: newLink.trim() }
                }
              : {}),
            ...(newAttach.trim() ? { attachment: { name: newAttach.trim(), size: '' } } : {})
          }
        : undefined;
    return {
      id,
      level: newLevel,
      title: { it: titleIt, en: titleEn },
      observed: { it: obsIt, en: obsEn },
      whyItMatters: {
        it: newWhyIt.trim() || 'Il contesto operativo e le intestazioni vanno valutati insieme prima di agire.',
        en: newWhyEn.trim() || 'Operational context and headers must be evaluated together before acting.'
      },
      whatYouCannotConclude: {
        it: 'Un singolo indizio isolato non sostituisce una verifica indipendente.',
        en: 'A single isolated clue cannot replace independent verification.'
      },
      safeAction: {
        it: newActIt.trim() || uiMessages('it').game[action],
        en: newActEn.trim() || uiMessages('en').game[action]
      },
      answer: newAnswer,
      ...(newActionChoice ? { safeActionChoice: newActionChoice } : {}),
      ...(newGuideSlug ? { guideSlug: newGuideSlug } : {}),
      ...(newFrom.trim() || newAuth.trim() || newLink.trim()
        ? {
            clues: {
              from: newFrom.trim() || '—',
              auth: newAuth.trim() || '—',
              ...(newLink.trim() ? { link: newLink.trim() } : {}),
              ...(newAttach.trim() ? { attachment: newAttach.trim() } : {}),
              context: {
                it: 'Scenario personalizzato dal formatore.',
                en: 'Custom workshop scenario prepared by the trainer.'
              }
            }
          }
        : {}),
      ...(mail ? { mail } : {})
    };
  }

  function addGuidedScenario(e: React.FormEvent) {
    e.preventDefault();
    const titleIt = newTitleIt.trim();
    const obsIt = newObsIt.trim();
    if (!titleIt || !obsIt) {
      setFeedback(
        it
          ? 'Inserisci almeno il titolo e il testo osservato per aggiungere lo scenario.'
          : 'Provide at least a title and observed scenario text to add a case.'
      );
      return;
    }
    if (!parsedSet || parsedSet.length >= 80) {
      setFeedback(
        it
          ? 'Correggi la bozza o libera un posto nel set (massimo 80 casi).'
          : 'Correct the draft or make room in the set (80 cases maximum).'
      );
      return;
    }
    const base = parsedSet;
    const nextId = 'custom-' + String(base.length + 1).padStart(2, '0') + '-' + Date.now().toString(36).slice(-4);
    const entry = makeEntry(nextId);
    const updated = [...base, entry];
    if (!validSet(updated)) {
      setFeedback(
        it
          ? 'Controlla la lunghezza dei campi prima di aggiungere il caso.'
          : 'Check field lengths before adding the case.'
      );
      return;
    }
    setDraft(JSON.stringify(updated, null, 2));
    onSave(updated);
    setNewTitleIt('');
    setNewTitleEn('');
    setNewObsIt('');
    setNewObsEn('');
    setNewWhyIt('');
    setNewWhyEn('');
    setNewActionChoice('');
    setNewActIt('');
    setNewActEn('');
    setNewFrom('');
    setNewAuth('');
    setNewLink('');
    setNewSubjectIt('');
    setNewSubjectEn('');
    setNewMailIt('');
    setNewMailEn('');
    setNewCtaIt('');
    setNewCtaEn('');
    setNewAttach('');
    setFeedback(
      it
        ? `Scenario “${entry.title.it}” aggiunto e attivato (${updated.length} casi totali).`
        : `Scenario “${entry.title.en}” added and activated (${updated.length} total cases).`
    );
  }

  async function importFile(file: File | undefined) {
    if (!file) return;
    try {
      const text = await file.text();
      const parsed: unknown = JSON.parse(text);
      const scenarios = Array.isArray(parsed)
        ? parsed
        : parsed && typeof parsed === 'object' && Array.isArray((parsed as { scenarios?: unknown }).scenarios)
          ? (parsed as { scenarios: unknown }).scenarios
          : null;
      if (!validSet(scenarios)) throw Error();
      setDraft(JSON.stringify(scenarios, null, 2));
      onSave(scenarios);
      setFeedback(
        it
          ? `Importati ${scenarios.length} scenari da ${file.name}. Pronti in Spot the Phish.`
          : `Imported ${scenarios.length} scenarios from ${file.name}. Ready in Spot the Phish.`
      );
    } catch {
      setFeedback(
        it
          ? 'File JSON non valido: usa un array di scenari BiteRadar o una raccolta con campo "scenarios".'
          : 'Invalid JSON file: provide a BiteRadar scenario array or a collection with a "scenarios" field.'
      );
    }
  }

  const answerBadge = (a: GameAnswer) =>
    a === 'legitimate' ? (it ? 'Legittima' : 'Legitimate') : a === 'phishing' ? 'Phishing' : game.insufficient;

  return (
    <>
      <header className="intro">
        <h1>{it ? 'Laboratorio formatori' : 'Trainer workshop'}</h1>
        <p className="lead">
          {it
            ? 'Progetta simulazioni aziendali o didattiche personalizzate e testale subito in Spot the Phish, senza backend.'
            : 'Design custom corporate or classroom phishing drills and run them directly in Spot the Phish, with zero backend.'}
        </p>
      </header>

      <section className="card trainer-step" aria-labelledby="trainer-what">
        <h2 id="trainer-what">{trainerHelp.purposeTitle[lang]}</h2>
        <p>{trainerHelp.purpose[lang]}</p>
        <h3>{trainerHelp.quickTitle[lang]}</h3>
        <ol className="guide-checklist list-decimal">
          {trainerHelp.quick.map((step) => (
            <li key={step.en}>{step[lang]}</li>
          ))}
        </ol>
        <details className="help-inline">
          <summary>{trainerHelp.wordsTitle[lang]}</summary>
          <HelpList items={trainerHelp.words} lang={lang} label={trainerHelp.wordsTitle[lang]} />
        </details>
        <details className="help-inline">
          <summary>{trainerHelp.caseTitle[lang]}</summary>
          <HelpList items={trainerHelp.caseFields} lang={lang} label={trainerHelp.caseTitle[lang]} />
          <h3>{trainerHelp.rulesTitle[lang]}</h3>
          <ul className="guide-checklist">
            {trainerHelp.rules.map((rule) => (
              <li key={rule.en}>{rule[lang]}</li>
            ))}
          </ul>
        </details>
        <details className="help-inline">
          <summary>{trainerHelp.planTitle[lang]}</summary>
          <ol className="guide-checklist list-decimal">
            {trainerHelp.plan.map((step) => (
              <li key={step.en}>{step[lang]}</li>
            ))}
          </ol>
        </details>
      </section>

      <section className="card trainer-step">
        <h2>{it ? 'Raccolte pronte per settore' : 'Ready-made scenario library'}</h2>
        <p>
          {it
            ? 'Seleziona una raccolta tematica per caricarla subito nell’editor e attivarla nel gioco:'
            : 'Select a themed collection to load it into the editor and activate it in the game:'}
        </p>
        <div className="trainer-packs">
          {collections.map((set) => (
            <button
              key={set.title.en}
              onClick={() => {
                onSave(set.scenarios);
                setDraft(JSON.stringify(set.scenarios, null, 2));
                setFeedback(
                  it
                    ? `Raccolta “${set.title.it}” (${set.scenarios.length} casi) pronta in Spot the Phish → Set del formatore.`
                    : `Collection “${set.title.en}” (${set.scenarios.length} cases) ready in Spot the Phish → Trainer set.`
                );
              }}
            >
              {set.title[lang]} · {set.scenarios.length}
            </button>
          ))}
        </div>
      </section>

      <section className="card trainer-step">
        <h2>{it ? 'Editor di scenari e anteprima' : 'Scenario editor & live preview'}</h2>
        {parsedSet ? (
          <div className="trainer-preview" aria-label={it ? 'Anteprima set valido' : 'Valid set preview'}>
            <p className="trainer-valid">
              {it
                ? `✔ Set valido: ${parsedSet.length} ${parsedSet.length === 1 ? 'scenario pronto' : 'scenari pronti'}`
                : `✔ Valid set: ${parsedSet.length} ${parsedSet.length === 1 ? 'scenario' : 'scenarios'} ready`}
            </p>
            <ul className="trainer-list">
              {parsedSet.map((item, idx) => (
                <li key={item.id}>
                  <span className="trainer-id">{item.id}</span>
                  <strong>{item.title[lang]}</strong>
                  <span className="trainer-meta">
                    L{item.level} · {answerBadge(item.answer)}
                  </span>
                  {item.clues && (
                    <button
                      type="button"
                      aria-expanded={previewId === item.id}
                      onClick={() => setPreviewId(previewId === item.id ? null : item.id)}
                    >
                      {previewId === item.id
                        ? it
                          ? 'Chiudi anteprima'
                          : 'Close preview'
                        : it
                          ? 'Anteprima webmail'
                          : 'Webmail preview'}
                    </button>
                  )}
                  {parsedSet.length > 1 && (
                    <button
                      type="button"
                      className="trainer-remove"
                      aria-label={(it ? 'Rimuovi ' : 'Remove ') + item.title[lang]}
                      onClick={() => {
                        const updated = parsedSet.filter((_, i) => i !== idx);
                        setDraft(JSON.stringify(updated, null, 2));
                        onSave(updated);
                        setFeedback(
                          it
                            ? `Scenario “${item.title.it}” rimosso (${updated.length} rimasti).`
                            : `Scenario “${item.title.en}” removed (${updated.length} left).`
                        );
                      }}
                    >
                      ✕
                    </button>
                  )}
                </li>
              ))}
            </ul>
            {(() => {
              const shown = parsedSet.find((x) => x.id === previewId);
              return shown?.clues ? (
                <MailMock
                  key={shown.id}
                  scenario={shown}
                  lang={lang}
                  rawHeader={buildSource(shown.clues, resolveMail(shown), 0, lang)}
                />
              ) : null;
            })()}
          </div>
        ) : (
          <p role="alert">
            {it
              ? 'Il JSON attuale non rispetta ancora lo schema richiesto.'
              : 'Current JSON does not yet match the required schema.'}
          </p>
        )}

        {parsedSet && <FacilitationSheet scenarios={parsedSet} lang={lang} />}

        <details>
          <summary>{it ? 'Aggiungi uno scenario con modulo guidato' : 'Add a scenario using guided form'}</summary>
          <form className="trainer-builder" onSubmit={addGuidedScenario}>
            <div className="trainer-grid">
              <label>
                {it ? 'Titolo (IT)' : 'Title (IT)'}
                <input
                  value={newTitleIt}
                  onChange={(e) => setNewTitleIt(e.target.value)}
                  placeholder={it ? 'Es. Richiesta badge aziendale' : 'E.g. Corporate badge request'}
                />
              </label>
              <label>
                {it ? 'Titolo (EN, facoltativo)' : 'Title (EN, optional)'}
                <input
                  value={newTitleEn}
                  onChange={(e) => setNewTitleEn(e.target.value)}
                  placeholder="Corporate badge request"
                />
              </label>
              <label>
                {it ? 'Livello' : 'Level'}
                <select value={newLevel} onChange={(e) => setNewLevel(Number(e.target.value) as Level)}>
                  <option value={1}>1 · {it ? 'Base' : 'Beginner'}</option>
                  <option value={2}>2 · {it ? 'Intermedio' : 'Intermediate'}</option>
                  <option value={3}>3 · {it ? 'Avanzato' : 'Advanced'}</option>
                </select>
              </label>
              <label>
                {it ? 'Giudizio atteso' : 'Expected judgment'}
                <select value={newAnswer} onChange={(e) => setNewAnswer(e.target.value as GameAnswer)}>
                  <option value="legitimate">{it ? 'Legittima' : 'Legitimate'}</option>
                  <option value="phishing">Phishing</option>
                  <option value="verify-elsewhere">{game.insufficient}</option>
                </select>
              </label>
              <label>
                {it ? 'Azione attesa (facoltativa)' : 'Expected action (optional)'}
                <select
                  value={newActionChoice}
                  onChange={(e) => setNewActionChoice(e.target.value as ActionChoice | '')}
                >
                  <option value="">{it ? 'Deriva dal giudizio' : 'Derive from judgment'}</option>
                  {actionChoices.map((action) => (
                    <option key={action} value={action}>
                      {game[action]}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <label>
              {it ? 'Situazione osservata (IT)' : 'Observed scenario (IT)'}
              <textarea
                rows={3}
                value={newObsIt}
                onChange={(e) => setNewObsIt(e.target.value)}
                placeholder={
                  it
                    ? 'Descrivi mittente, header/link osservati e richiesta ricevuta…'
                    : 'Describe sender, observed headers/links and the request…'
                }
              />
            </label>
            <label>
              {it ? 'Situazione osservata (EN, facoltativo)' : 'Observed scenario (EN, optional)'}
              <textarea rows={2} value={newObsEn} onChange={(e) => setNewObsEn(e.target.value)} />
            </label>
            <div className="trainer-grid">
              <label>
                {it ? 'Spiegazione tecnica (IT)' : 'Why it matters (IT)'}
                <input value={newWhyIt} onChange={(e) => setNewWhyIt(e.target.value)} />
              </label>
              <label>
                {it ? 'Spiegazione tecnica (EN, facoltativo)' : 'Why it matters (EN, optional)'}
                <input value={newWhyEn} onChange={(e) => setNewWhyEn(e.target.value)} />
              </label>
              <label>
                {it ? 'Azione sicura (IT)' : 'Safe action (IT)'}
                <input value={newActIt} onChange={(e) => setNewActIt(e.target.value)} />
              </label>
              <label>
                {it ? 'Azione sicura (EN, facoltativo)' : 'Safe action (EN, optional)'}
                <input value={newActEn} onChange={(e) => setNewActEn(e.target.value)} />
              </label>
              <label>
                {it ? 'Mittente simulato From (facoltativo)' : 'Simulated From (optional)'}
                <input
                  value={newFrom}
                  onChange={(e) => setNewFrom(e.target.value)}
                  placeholder='"Supporto" <mail@esempio.example>'
                />
              </label>
              <label>
                {it ? 'Esito Auth simulato (facoltativo)' : 'Simulated Auth summary (optional)'}
                <input
                  value={newAuth}
                  onChange={(e) => setNewAuth(e.target.value)}
                  placeholder="spf=fail · dkim=none · dmarc=fail"
                />
              </label>
              <label>
                {it ? 'URL osservato (facoltativo)' : 'Observed URL (optional)'}
                <input
                  value={newLink}
                  onChange={(e) => setNewLink(e.target.value)}
                  placeholder="hxxps://portale-esterno[.]example/login"
                />
              </label>
              <label>
                {it ? 'Oggetto del messaggio (IT)' : 'Message subject (IT)'}
                <input value={newSubjectIt} onChange={(e) => setNewSubjectIt(e.target.value)} />
              </label>
              <label>
                {it ? 'Oggetto del messaggio (EN)' : 'Message subject (EN)'}
                <input value={newSubjectEn} onChange={(e) => setNewSubjectEn(e.target.value)} />
              </label>
              <label>
                {it ? 'Testo del pulsante o link (IT)' : 'Button or link text (IT)'}
                <input
                  value={newCtaIt}
                  onChange={(e) => setNewCtaIt(e.target.value)}
                  placeholder={it ? 'Accedi al portale' : 'Sign in to the portal'}
                />
              </label>
              <label>
                {it ? 'Testo del pulsante o link (EN)' : 'Button or link text (EN)'}
                <input value={newCtaEn} onChange={(e) => setNewCtaEn(e.target.value)} />
              </label>
              <label>
                {it ? 'Nome dell’allegato (facoltativo)' : 'Attachment name (optional)'}
                <input
                  value={newAttach}
                  onChange={(e) => setNewAttach(e.target.value)}
                  placeholder="fattura-2026.pdf"
                />
              </label>
              <label>
                {it ? 'Guida collegata' : 'Linked technical guide'}
                <select value={newGuideSlug} onChange={(e) => setNewGuideSlug(e.target.value)}>
                  {guides.map((g) => (
                    <option key={g.slug} value={g.slug}>
                      {g.title[lang]}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <label>
              {it
                ? 'Testo del messaggio (IT) — separa i paragrafi con una riga vuota'
                : 'Message text (IT) — separate paragraphs with a blank line'}
              <textarea rows={4} value={newMailIt} onChange={(e) => setNewMailIt(e.target.value)} />
            </label>
            <label>
              {it
                ? 'Testo del messaggio (EN) — stessi paragrafi, nello stesso ordine'
                : 'Message text (EN) — same paragraphs, same order'}
              <textarea rows={4} value={newMailEn} onChange={(e) => setNewMailEn(e.target.value)} />
            </label>
            {(newFrom.trim() || newMailIt.trim() || newCtaIt.trim()) && (
              <div className="trainer-live">
                <h4>{it ? 'Anteprima: come lo vedrà chi partecipa' : 'Preview: what participants will see'}</h4>
                {(() => {
                  const draftCase = makeEntry('preview');
                  return (
                    <MailMock
                      scenario={draftCase}
                      lang={lang}
                      rawHeader={draftCase.clues ? buildSource(draftCase.clues, resolveMail(draftCase), 0, lang) : ''}
                    />
                  );
                })()}
              </div>
            )}
            <div className="actions">
              <button type="submit">{it ? 'Aggiungi al set JSON' : 'Add to JSON set'}</button>
            </div>
          </form>
        </details>

        <label>
          JSON
          <textarea
            rows={14}
            value={draft}
            maxLength={500000}
            onChange={(e) => {
              setDraft(e.target.value);
              setFeedback('');
            }}
          />
        </label>
        <div className="actions">
          <button className="primary" onClick={apply}>
            {it ? 'Applica set' : 'Apply set'}
          </button>
          <button onClick={() => filePicker.current?.click()}>{it ? 'Importa JSON' : 'Import JSON'}</button>
          <input
            hidden
            ref={filePicker}
            type="file"
            accept=".json,application/json"
            aria-label={it ? 'Importa file scenari JSON' : 'Import scenario JSON file'}
            onChange={(e) => {
              void importFile(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
          <button onClick={() => download(new Blob([draft], { type: 'application/json' }), 'biteradar-scenarios.json')}>
            {it ? 'Esporta JSON' : 'Export JSON'}
          </button>
          <button
            type="button"
            onClick={() => {
              const fallback = [SCENARIOS[0]];
              setDraft(JSON.stringify(fallback, null, 2));
              onSave(fallback);
              setFeedback(it ? 'Editor ripristinato allo scenario iniziale.' : 'Editor reset to the default scenario.');
            }}
          >
            {it ? 'Ripristina base' : 'Reset'}
          </button>
          <a className="tap-link" href="/awareness-kit.md" download>
            {it ? 'Scarica kit awareness' : 'Download workshop kit'}
          </a>
          <a className="tap-link" href="#game">
            Spot the Phish →
          </a>
        </div>
        <p role="status">{feedback}</p>
      </section>
    </>
  );
}

import { useEffect, useRef, useState } from 'react';
import { labs, runLab, type Lab, type Lang } from '../labs/catalog';
import { labCopy } from '../i18n/labs';
import { readContent } from '../worker/html';
import './LabWorkspace.css';

type Props = { lang: Lang; section: 'labs' | 'study'; id?: string };

export default function LabWorkspace({ lang, section, id }: Props) {
  const lab = labs.find((entry) => entry.id === id) ?? labs[0];
  const t = labCopy(lang);
  return (
    <section className="lab-workspace">
      <header className="intro">
        <h1>{section === 'labs' ? t.lab : t.study}</h1>
        <p>{t.notice}</p>
      </header>
      <nav className="lab-nav" aria-label={t.modules}>
        {labs.map((entry) => (
          <a
            key={entry.id}
            href={'#' + section + '/' + entry.id}
            aria-current={entry.id === lab.id ? 'page' : undefined}
          >
            {entry.title[lang]}
          </a>
        ))}
      </nav>
      <div className="lab-heading">
        <h2>{lab.title[lang]}</h2>
        <a href={'#' + (section === 'labs' ? 'study/' : 'labs/') + lab.id}>
          {section === 'labs' ? t.theory : t.practice}
        </a>
      </div>
      {section === 'labs' ? (
        <Simulator key={lab.id} lab={lab} lang={lang} />
      ) : (
        <Study key={lab.id} lab={lab} lang={lang} />
      )}
    </section>
  );
}

function LinkInput({ input, lang }: { input: string; lang: Lang }) {
  const [raw, setRaw] = useState(false);
  const t = labCopy(lang);
  const link = readContent(input, '').links[0];
  return (
    <div>
      <div role="group" className="lab-tracks" aria-label={t.inputLinks}>
        <button className="ds-btn ds-btn--sm" aria-pressed={!raw} onClick={() => setRaw(false)}>
          {t.preview}
        </button>
        <button className="ds-btn ds-btn--sm" aria-pressed={raw} onClick={() => setRaw(true)}>
          {t.source}
        </button>
      </div>
      {raw || !link ? (
        <pre>{input}</pre>
      ) : (
        <dl className="lab-inspector">
          <dt>{t.label}</dt>
          <dd>
            <code>{link.label}</code>
          </dd>
          <dt>{t.destination}</dt>
          <dd>
            <code>{link.target}</code>
          </dd>
        </dl>
      )}
    </div>
  );
}

function Simulator({ lab, lang }: { lab: Lab; lang: Lang }) {
  const t = labCopy(lang);
  const [level, setLevel] = useState('');
  const [kind, setKind] = useState('');
  const [caseId, setCaseId] = useState('');
  const [option, setOption] = useState(0);
  const [phase, setPhase] = useState<'idle' | 'pending' | 'done'>('idle');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  function invalidate() {
    if (timer.current !== null) clearTimeout(timer.current);
    setPhase('idle');
  }
  useEffect(
    () => () => {
      if (timer.current !== null) clearTimeout(timer.current);
    },
    []
  );
  const cases = lab.cases.filter((entry) => (!level || entry.level === level) && (!kind || entry.kind === kind));
  const item = cases.find((entry) => entry.id === caseId) ?? cases[0];
  let result: ReturnType<typeof runLab> | undefined;
  if (phase === 'done' && item) {
    try {
      result = runLab(lab, item, option, lang);
    } catch {
      /* An unsupported combination is displayed as an error below. */
    }
  }
  const inputNames: Record<string, string> = {
    trust: t.inputTrust,
    links: t.inputLinks,
    dns: t.inputDns,
    bec: t.inputBec,
    ioc: t.inputIoc,
    report: t.inputReport
  };
  return (
    <>
      <div className="lab-filters">
        <label htmlFor="lab-level">
          {t.level}
          <select
            id="lab-level"
            value={level}
            onChange={(e) => {
              invalidate();
              setLevel(e.target.value);
            }}
          >
            <option value="">{t.all}</option>
            <option value="basic">{t.basic}</option>
            <option value="advanced">{t.advanced}</option>
          </select>
        </label>
        <label htmlFor="lab-kind">
          {t.kind}
          <select
            id="lab-kind"
            value={kind}
            onChange={(e) => {
              invalidate();
              setKind(e.target.value);
            }}
          >
            <option value="">{t.all}</option>
            {(['legitimate', 'dangerous', 'ambiguous'] as const).map((value) => (
              <option key={value} value={value}>
                {t[value]}
              </option>
            ))}
          </select>
        </label>
      </div>
      {!item ? (
        <div className="lab-card">
          <p role="status">{t.empty}</p>
          <button
            className="ds-btn"
            onClick={() => {
              invalidate();
              setLevel('');
              setKind('');
            }}
          >
            {t.reset}
          </button>
        </div>
      ) : (
        <div className="lab-columns">
          <section className="lab-card">
            <label htmlFor="lab-case">
              {t.choose}
              <select
                id="lab-case"
                value={item.id}
                onChange={(e) => {
                  invalidate();
                  setCaseId(e.target.value);
                }}
              >
                {cases.map((entry) => (
                  <option key={entry.id} value={entry.id}>
                    {entry.title[lang]}
                  </option>
                ))}
              </select>
            </label>
            <h3>{inputNames[lab.id] ?? t.input}</h3>
            {lab.id === 'links' ? (
              <LinkInput input={item.input} lang={lang} />
            ) : lab.id === 'trust' ? (
              <ol className="lab-headers">
                {item.input.split('\n').map((field, index) => (
                  <li key={index}>
                    <code>{field}</code>
                  </li>
                ))}
              </ol>
            ) : (
              <pre>{item.input}</pre>
            )}
            <label htmlFor="lab-parameter">
              {lab.parameter[lang]}
              <select
                id="lab-parameter"
                value={option}
                onChange={(e) => {
                  invalidate();
                  setOption(Number(e.target.value));
                }}
              >
                {lab.options.map((entry, i) => (
                  <option key={i} value={i}>
                    {entry[lang]}
                  </option>
                ))}
              </select>
            </label>
            <button
              className="ds-btn ds-btn-primary"
              type="button"
              disabled={phase === 'pending'}
              onClick={() => {
                invalidate();
                setPhase('pending');
                timer.current = setTimeout(() => setPhase('done'), 0);
              }}
            >
              {t.run}
            </button>
          </section>
          <section className="lab-card lab-output" aria-live="polite" aria-busy={phase === 'pending'}>
            <h3>{t.output}</h3>
            {result ? (
              <>
                <pre>{result.output}</pre>
                <dl className="lab-explanations">
                  {[
                    [t.evidence, result.observation],
                    [t.meaning, item.meaning[lang]],
                    [t.limit, item.limit[lang]],
                    [t.action, item.action[lang]]
                  ].map(([title, body], index) => (
                    <div key={title} className={index === 2 ? 'lab-limit' : undefined}>
                      <dt>{title}</dt>
                      <dd>{body}</dd>
                    </div>
                  ))}
                </dl>
              </>
            ) : (
              <p role={phase === 'done' ? 'alert' : 'status'}>
                {phase === 'pending' ? t.pending : phase === 'done' ? t.error : t.waiting}
              </p>
            )}
          </section>
        </div>
      )}
    </>
  );
}

function Study({ lab, lang }: { lab: Lab; lang: Lang }) {
  const t = labCopy(lang),
    guide = lab.guide;
  const [advanced, setAdvanced] = useState(false);
  const [open, setOpen] = useState(false);
  const glossary = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        trigger.current?.focus();
      }
    };
    const outside = (event: PointerEvent) => {
      if (event.target instanceof Node && !glossary.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener('keydown', escape);
    document.addEventListener('pointerdown', outside);
    return () => {
      document.removeEventListener('keydown', escape);
      document.removeEventListener('pointerdown', outside);
    };
  }, [open]);
  return (
    <article className="lab-card lab-reading">
      <h3>{t.goal}</h3>
      <p>{guide.goal[lang]}</p>
      <div className="lab-tracks" role="group" aria-label={t.track}>
        <button className="ds-btn ds-btn--sm" aria-pressed={!advanced} onClick={() => setAdvanced(false)}>
          {t.basic}
        </button>
        <button className="ds-btn ds-btn--sm" aria-pressed={advanced} onClick={() => setAdvanced(true)}>
          {t.advanced}
        </button>
      </div>
      <h3>{advanced ? t.logic : t.method}</h3>
      <p>{(advanced ? guide.advanced : guide.basic)[lang]}</p>
      <h3>{advanced ? t.edge : t.mistakes}</h3>
      <p>{(advanced ? guide.edge : guide.mistakes)[lang]}</p>
      <h3>{t.checklist}</h3>
      <ol>
        {guide.checklist.map((line, i) => (
          <li key={i}>{line[lang]}</li>
        ))}
      </ol>
      <div ref={glossary}>
        <button
          className="ds-btn"
          ref={trigger}
          aria-expanded={open}
          aria-controls="lab-glossary"
          onClick={() => setOpen(!open)}
        >
          {t.glossary}
        </button>
        {open && (
          <div id="lab-glossary" className="lab-glossary">
            <dl>
              {guide.glossary.map((entry) => (
                <div key={entry.term.en}>
                  <dt>{entry.term[lang]}</dt>
                  <dd>{entry.definition[lang]}</dd>
                </div>
              ))}
            </dl>
            <button
              className="ds-btn"
              onClick={() => {
                setOpen(false);
                trigger.current?.focus();
              }}
            >
              {t.close}
            </button>
          </div>
        )}
      </div>
    </article>
  );
}

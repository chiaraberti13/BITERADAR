import { lazy, useRef, useState, useEffect } from 'react';
import { useStore } from '../store';
import { uiMessages } from '../i18n';
import { examples } from '../content/examples';
import { outcomes, type Language } from '../types';
import type { ParseResponse, ParseRequest } from '../worker/parser.worker';
import { displayedFile } from '../worker/thunderbird';
import {
  UploadIcon,
  SearchIcon,
  ShieldCheckIcon,
  RiskIcon,
  SuspiciousIcon,
  NeutralIcon,
  UnknownIcon,
  MailIcon,
  ArrowRightIcon,
  ExternalIcon
} from './icons';
import { simText } from '../i18n/simText';
import { ANALYZER_TEXT } from '../i18n/ui/analyzer';
const Results = lazy(() => import('./Results').then((m) => ({ default: m.Results })));
const max = 5 * 1024 * 1024;
type AnalysisError = keyof ReturnType<typeof uiMessages>['analysisErrors'];
export function Analyzer({ lang, sampleId }: { lang: Language; sampleId?: string }) {
  const t = simText(ANALYZER_TEXT, lang);
  const [raw, setRaw] = useState(''),
    [file, setFile] = useState<File | null>(null),
    [receiver, setReceiver] = useState(''),
    [mode, setMode] = useState('file'),
    [status, setStatus] = useState<'' | 'reading' | 'busy' | 'cancelled' | AnalysisError>(''),
    [over, setOver] = useState(false);
  const result = useStore((s) => s.analysis),
    setResult = useStore((s) => s.setAnalysis);
  const worker = useRef<Worker | null>(null),
    generation = useRef(0),
    timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined),
    picker = useRef<HTMLInputElement>(null),
    analyzeButton = useRef<HTMLButtonElement>(null);
  const working = status === 'reading' || status === 'busy';
  function stop() {
    generation.current++;
    worker.current?.terminate();
    worker.current = null;
    clearTimeout(timer.current);
  }
  useEffect(
    () => () => {
      stop();
      useStore.getState().clearAnalysis();
    },
    []
  );
  function reset() {
    stop();
    setResult(null);
    setStatus('');
  }
  function choose(f: File | undefined) {
    if (!f) return;
    reset();
    setMode('file');
    setRaw('');
    setFile(f.size <= max ? f : null);
    if (f.size > max) setStatus('input');
  }
  useEffect(() => {
    if (location.protocol !== 'moz-extension:') return;
    let live = true;
    displayedFile().then(
      (f) => {
        if (live) {
          if (f.size <= max) setFile(f);
          else setStatus('input');
        }
      },
      () => {
        if (live) setStatus('unreadable');
      }
    );
    return () => {
      live = false;
    };
  }, []);
  const sample = examples.find((example) => example.id === sampleId);
  const sampleMessages = uiMessages(lang).samples;
  const hasPreviousInput = Boolean(raw || file || receiver || result || working);

  function finishSampleNavigation() {
    location.hash = 'analyzer';
    document.getElementById('content')?.focus();
  }

  async function loadSample(example: (typeof examples)[number]) {
    const input = example.message(lang);
    setFile(null);
    setRaw(input);
    setReceiver('');
    setMode('paste');
    await run(input, '');
  }

  async function run(source: string | File, receivingHost = receiver) {
    reset();
    const id = generation.current;
    setStatus(typeof source === 'string' ? 'busy' : 'reading');
    function finish(error: AnalysisError | '' = '') {
      if (id !== generation.current) return;
      stop();
      setStatus(error);
    }
    try {
      if (typeof source === 'string' ? !source.trim() || source.length > max : source.size > max) {
        finish('input');
        return;
      }
      let input: string | ArrayBuffer;
      try {
        input = typeof source === 'string' ? source : await source.arrayBuffer();
      } catch {
        finish('unreadable');
        return;
      }
      if (id !== generation.current) return;
      const w = new Worker(new URL('../worker/parser.worker.ts', import.meta.url), { type: 'module' });
      worker.current = w;
      setStatus('busy');
      timer.current = setTimeout(() => finish('timeout'), 6000);
      w.onerror = () => finish('unavailable');
      w.onmessage = ({ data }: MessageEvent<ParseResponse>) => {
        if (id !== generation.current) return;
        if (data.ok) setResult(data.result);
        finish(data.ok ? '' : 'unreadable');
      };
      w.postMessage(
        {
          input,
          receiver: receivingHost,
          kind: typeof source !== 'string' && /\.msg$/i.test(source.name) ? 'msg' : 'auto'
        } satisfies ParseRequest,
        typeof input === 'string' ? [] : [input]
      );
    } catch {
      finish('unavailable');
    }
  }
  const phaseText =
    status === 'reading'
      ? t('reading-file')
      : status === 'busy'
        ? t('processing-locally')
        : status === 'cancelled'
          ? t('analysis-cancelled')
          : result
            ? t('analysis-complete')
            : '';
  return (
    <>
      <p className="sr-only" role="status" aria-atomic="true">
        {result
          ? [
              outcomes[result.outcome][lang],
              result.coverage.hasFullHeaders ? t('from-and-received-present') : t('from-or-received-missing'),
              result.coverage.recipientAuthResults
                ? t('receiver-authentication-available')
                : t('receiver-authentication-unavailable')
            ].join(' ')
          : phaseText}
      </p>
      <header className="intro">
        <h1>{t('analyze-an-email')}</h1>
        <p className="lead">{uiMessages(lang).app.tagline}</p>
        <ul className="chips" aria-label={t('key-properties')}>
          <li>{t('100-in-your-browser')}</li>
          <li>{t('no-upload-no-backend')}</li>
          <li>{t('deterministic-result')}</li>
          <li>{t('no-green-light')}</li>
        </ul>
      </header>
      <details className="card onboarding onboarding-panel">
        <summary>{t('how-it-works-in-three-steps')}</summary>
        <section aria-labelledby="how-it-works">
          <h2 id="how-it-works">{t('how-it-works-in-three-steps-2')}</h2>
          <ol className="steps">
            <li>
              <span className="step-icon" aria-hidden="true">
                <UploadIcon />
              </span>
              <div>
                <strong>
                  <span className="step-index" aria-hidden="true">
                    1
                  </span>
                  {t('open-or-paste')}
                </strong>
                <p>{t('load-an-eml-or-msg-file')}</p>
              </div>
            </li>
            <li>
              <span className="step-icon" aria-hidden="true">
                <SearchIcon />
              </span>
              <div>
                <strong>
                  <span className="step-index" aria-hidden="true">
                    2
                  </span>
                  {t('read-the-evidence')}
                </strong>
                <p>{t('each-clue-explains-what-it-means')}</p>
              </div>
            </li>
            <li>
              <span className="step-icon" aria-hidden="true">
                <ShieldCheckIcon />
              </span>
              <div>
                <strong>
                  <span className="step-index" aria-hidden="true">
                    3
                  </span>
                  {t('verify-before-acting')}
                </strong>
                <p>{t('when-in-doubt-reach-the-sender')}</p>
              </div>
            </li>
          </ol>
          <h3>{t('how-to-read-the-outcomes')}</h3>
          <ul className="outcome-legend">
            <li className="o-risk">
              <span className="ico" aria-hidden="true">
                <RiskIcon />
              </span>
              <span className="lbl">{t('strong-risk-signals')}</span>
              <span className="mean">{t('several-clues-agree-treat-it-as')}</span>
            </li>
            <li className="o-susp">
              <span className="ico" aria-hidden="true">
                <SuspiciousIcon />
              </span>
              <span className="lbl">{t('suspicious-elements')}</span>
              <span className="mean">{t('something-is-off-verify-before-trusting')}</span>
            </li>
            <li className="o-none">
              <span className="ico" aria-hidden="true">
                <NeutralIcon />
              </span>
              <span className="lbl">{t('no-obvious-signal')}</span>
              <span className="mean">{t('no-clear-clue-but-not-a')}</span>
            </li>
            <li className="o-insuff">
              <span className="ico" aria-hidden="true">
                <UnknownIcon />
              </span>
              <span className="lbl">{t('insufficient-data')}</span>
              <span className="mean">{t('headers-are-missing-the-full-original')}</span>
            </li>
          </ul>
        </section>
      </details>
      {sample && (
        <section className="card" aria-labelledby="guide-sample">
          <h2 id="guide-sample">
            {sampleMessages.title} · {sample.title[lang]}
          </h2>
          <p>{sample.summary[lang]}</p>
          <p>{sampleMessages.description}</p>
          {hasPreviousInput && <p>{sampleMessages.replaceWarning}</p>}
          <div className="actions">
            <button
              className="ds-btn ds-btn-primary"
              onClick={() => {
                finishSampleNavigation();
                void loadSample(sample);
              }}
            >
              {hasPreviousInput ? sampleMessages.replace : sampleMessages.analyze}
            </button>
            <button className="ds-btn" onClick={finishSampleNavigation}>
              {hasPreviousInput ? sampleMessages.keep : sampleMessages.cancel}
            </button>
          </div>
        </section>
      )}
      <div className="workspace">
        <section className="card input-card">
          <h2>{t('message-to-inspect')}</h2>
          <div className="tabs">
            {[
              ['file', t('file')],
              ['paste', t('text')]
            ].map(([k, v]) => (
              <button
                className="ds-btn"
                key={k}
                aria-pressed={mode === k}
                onClick={() => {
                  reset();
                  setMode(k);
                }}
              >
                {v}
              </button>
            ))}
          </div>
          {mode === 'file' ? (
            <div
              className={'drop ' + (over ? 'over' : '')}
              onDragOver={(e) => {
                e.preventDefault();
                setOver(true);
              }}
              onDragLeave={() => setOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setOver(false);
                choose(e.dataTransfer.files[0]);
              }}
            >
              <span aria-hidden="true" className="mail-icon">
                <MailIcon />
              </span>
              <strong>{file?.name ?? t('drop-your-message-here')}</strong>
              <small>.EML / .MSG · 5 MiB max</small>
              <button className="ds-btn" onClick={() => picker.current?.click()}>
                {t('choose-file')}
              </button>
              <input
                hidden
                ref={picker}
                type="file"
                accept=".eml,.msg"
                aria-label={t('email-file')}
                onChange={(e) => {
                  choose(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />
            </div>
          ) : (
            <label>
              {t('raw-email-or-original-headers')}
              <textarea
                rows={7}
                maxLength={max}
                placeholder={'From: …\nSubject: …'}
                value={raw}
                onChange={(e) => {
                  reset();
                  setRaw(e.target.value);
                }}
              />
            </label>
          )}
          <details>
            <summary>{t('receiving-service-and-header-guide')}</summary>
            <p>{t('outlook-view-message-details-thunderbird-view')}</p>
            <label>
              {t('your-mail-service-hostname-optional')}
              <input
                value={receiver}
                maxLength={253}
                placeholder="mx.example.org"
                onChange={(e) => {
                  reset();
                  setReceiver(e.target.value);
                }}
              />
            </label>
            <p>{t('use-a-hostname-supplied-by-your')}</p>
          </details>
          <div className="actions">
            <button
              className="ds-btn ds-btn-primary"
              ref={analyzeButton}
              disabled={working || !(mode === 'file' ? file : raw.trim())}
              onClick={() => void run(mode === 'file' ? file! : raw)}
            >
              {working ? t('analyzing') : t('analyze-message')} <ArrowRightIcon className="icon" />
            </button>
            {working && (
              <button
                type="button"
                className="ds-btn"
                onClick={() => {
                  stop();
                  setResult(null);
                  setStatus('cancelled');
                  requestAnimationFrame(() => analyzeButton.current?.focus());
                }}
              >
                {t('cancel-analysis')}
              </button>
            )}
            <button
              className="ds-btn"
              onClick={() => {
                reset();
                setRaw('');
                setFile(null);
                setReceiver('');
              }}
            >
              {t('clear-analysis')}
            </button>
          </div>
          <div className="analysis-phase" aria-hidden="true">
            {working && <span className="ds-spinner" />}
            {phaseText}
          </div>
          {status && status !== 'busy' && status !== 'reading' && status !== 'cancelled' && (
            <p role="alert">{uiMessages(lang).analysisErrors[status]}</p>
          )}
        </section>
        <aside className="card examples">
          <h2>{t('try-a-sample')}</h2>
          <p>{t('open-a-synthetic-case-to-explore')}</p>
          {examples.map((ex, i) => (
            <div className="example-item" key={i}>
              <button
                className="ds-btn ds-btn--block"
                onClick={() => {
                  void loadSample(ex);
                }}
              >
                <span>{ex.title[lang]}</span>
                <ExternalIcon className="icon" />
              </button>
              <p className="example-summary">{ex.summary[lang]}</p>
            </div>
          ))}
        </aside>
      </div>
      {result && (
        <div className="open-analysis">
          <span>{t('open-analysis-note')}</span>
          <button
            className="ds-btn"
            onClick={() => {
              reset();
              setRaw('');
              setFile(null);
              setReceiver('');
              window.scrollTo({ top: 0 });
            }}
          >
            {t('clear-and-close')}
          </button>
        </div>
      )}
      {result && (
        <Results
          result={result}
          lang={lang}
          onInspectNested={(bytes, name) => {
            const nestedFile = new File([bytes.slice()], name, { type: 'message/rfc822' });
            setRaw('');
            setFile(nestedFile);
            setMode('file');
            void run(nestedFile);
          }}
        />
      )}
    </>
  );
}

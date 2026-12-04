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
const Results = lazy(() => import('./Results').then((m) => ({ default: m.Results })));
const max = 5 * 1024 * 1024;
type AnalysisError = keyof ReturnType<typeof uiMessages>['analysisErrors'];
export function Analyzer({ lang, sampleId }: { lang: Language; sampleId?: string }) {
  const t = (it: string, en: string) => (lang === 'it' ? it : en);
  const [raw, setRaw] = useState(''),
    [file, setFile] = useState<File | null>(null),
    [receiver, setReceiver] = useState(''),
    [mode, setMode] = useState('file'),
    [status, setStatus] = useState<'' | 'busy' | AnalysisError>(''),
    [over, setOver] = useState(false);
  const result = useStore((s) => s.analysis),
    setResult = useStore((s) => s.setAnalysis);
  const worker = useRef<Worker | null>(null),
    generation = useRef(0),
    timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined),
    picker = useRef<HTMLInputElement>(null);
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
  const hasPreviousInput = Boolean(raw || file || receiver || result || status === 'busy');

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
    setStatus('busy');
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
  return (
    <>
      <p className="sr-only" role="status" aria-atomic="true">
        {result &&
          [
            outcomes[result.outcome][lang],
            result.coverage.hasFullHeaders
              ? t('From e Received presenti.', 'From and Received present.')
              : t('From o Received mancanti.', 'From or Received missing.'),
            result.coverage.recipientAuthResults
              ? t('Autenticazione del ricevente disponibile.', 'Receiver authentication available.')
              : t('Autenticazione del ricevente non disponibile.', 'Receiver authentication unavailable.')
          ].join(' ')}
      </p>
      <header className="intro">
        <h1>{t('Analizza un’email', 'Analyze an email')}</h1>
        <p className="lead">{uiMessages(lang).app.tagline}</p>
        <ul className="chips" aria-label={t('Come funziona il progetto', 'Key properties')}>
          <li>{t('100% nel tuo browser', '100% in your browser')}</li>
          <li>{t('Nessun upload, nessun backend', 'No upload, no backend')}</li>
          <li>{t('Esito deterministico', 'Deterministic result')}</li>
          <li>{t('Nessun semaforo verde', 'No green light')}</li>
        </ul>
      </header>
      <details className="card onboarding onboarding-panel">
        <summary>
          {t('Come funziona in tre passi e legenda degli esiti', 'How it works in three steps and outcome legend')}
        </summary>
        <section aria-labelledby="how-it-works">
          <h2 id="how-it-works">{t('Come funziona, in tre passi', 'How it works, in three steps')}</h2>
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
                  {t('Apri o incolla', 'Open or paste')}
                </strong>
                <p>
                  {t(
                    'Carica un file .eml o .msg, oppure incolla le intestazioni originali del messaggio.',
                    'Load an .eml or .msg file, or paste the message’s original headers.'
                  )}
                </p>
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
                  {t('Leggi le evidenze', 'Read the evidence')}
                </strong>
                <p>
                  {t(
                    'Ogni indizio spiega cosa significa, quanto è affidabile e cosa non riesce a dimostrare.',
                    'Each clue explains what it means, how reliable it is and what it cannot prove.'
                  )}
                </p>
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
                  {t('Verifica prima di agire', 'Verify before acting')}
                </strong>
                <p>
                  {t(
                    'Nel dubbio, contatta il mittente con un recapito che conosci già: non fidarti del messaggio stesso.',
                    'When in doubt, reach the sender through a channel you already know — never trust the message itself.'
                  )}
                </p>
              </div>
            </li>
          </ol>
          <h3>{t('Come leggere gli esiti', 'How to read the outcomes')}</h3>
          <ul className="outcome-legend">
            <li className="o-risk">
              <span className="ico" aria-hidden="true">
                <RiskIcon />
              </span>
              <span className="lbl">{t('Segnali forti di rischio', 'Strong risk signals')}</span>
              <span className="mean">
                {t('Più indizi concordano: trattalo come pericoloso.', 'Several clues agree: treat it as dangerous.')}
              </span>
            </li>
            <li className="o-susp">
              <span className="ico" aria-hidden="true">
                <SuspiciousIcon />
              </span>
              <span className="lbl">{t('Elementi sospetti', 'Suspicious elements')}</span>
              <span className="mean">
                {t('Qualcosa non torna: verifica prima di fidarti.', 'Something is off: verify before trusting.')}
              </span>
            </li>
            <li className="o-none">
              <span className="ico" aria-hidden="true">
                <NeutralIcon />
              </span>
              <span className="lbl">{t('Nessun segnale evidente', 'No obvious signal')}</span>
              <span className="mean">
                {t(
                  'Nessun indizio chiaro, ma non è una garanzia di autenticità.',
                  'No clear clue — but not a guarantee of authenticity.'
                )}
              </span>
            </li>
            <li className="o-insuff">
              <span className="ico" aria-hidden="true">
                <UnknownIcon />
              </span>
              <span className="lbl">{t('Dati insufficienti', 'Insufficient data')}</span>
              <span className="mean">
                {t(
                  'Mancano intestazioni: serve il messaggio originale completo.',
                  'Headers are missing: the full original message is needed.'
                )}
              </span>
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
          <h2>{t('Messaggio da esaminare', 'Message to inspect')}</h2>
          <div className="tabs">
            {[
              ['file', t('Apri un file', 'Open a file')],
              ['paste', t('Incolla testo', 'Paste text')]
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
              <strong>{file?.name ?? t('Trascina qui il messaggio', 'Drop your message here')}</strong>
              <small>.EML / .MSG · 5 MiB max</small>
              <button className="ds-btn" onClick={() => picker.current?.click()}>
                {t('Scegli file', 'Choose file')}
              </button>
              <input
                hidden
                ref={picker}
                type="file"
                accept=".eml,.msg"
                aria-label={t('File email', 'Email file')}
                onChange={(e) => {
                  choose(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />
            </div>
          ) : (
            <label>
              {t('Email grezza o header originali', 'Raw email or original headers')}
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
            <summary>{t('Servizio di ricezione e guida agli header', 'Receiving service and header guide')}</summary>
            <p>
              {t(
                'Outlook: Visualizza dettagli messaggio. Thunderbird: Visualizza sorgente. Copia le intestazioni nell’ordine originale.',
                'Outlook: View message details. Thunderbird: View source. Copy the headers in their original order.'
              )}
            </p>
            <label>
              {t('Server del tuo servizio di posta (facoltativo)', 'Your mail service hostname (optional)')}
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
            <p>
              {t('Usa un nome fornito dal tuo amministratore.', 'Use a hostname supplied by your mail administrator.')}
            </p>
          </details>
          <div className="actions">
            <button
              className="ds-btn ds-btn-primary"
              disabled={status === 'busy' || !(mode === 'file' ? file : raw.trim())}
              onClick={() => void run(mode === 'file' ? file! : raw)}
            >
              {status === 'busy' ? t('Analisi in corso…', 'Analyzing…') : t('Analizza messaggio', 'Analyze message')}{' '}
              <ArrowRightIcon className="icon" />
            </button>
            <button
              className="ds-btn"
              onClick={() => {
                reset();
                setRaw('');
                setFile(null);
                setReceiver('');
              }}
            >
              {t('Cancella analisi', 'Clear analysis')}
            </button>
          </div>
          {status && status !== 'busy' && <p role="alert">{uiMessages(lang).analysisErrors[status]}</p>}
        </section>
        <aside className="card examples">
          <h2>{t('Prova un esempio', 'Try a sample')}</h2>
          <p>
            {t(
              'Apri un caso sintetico per vedere come si leggono le evidenze.',
              'Open a synthetic case to explore its evidence.'
            )}
          </p>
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

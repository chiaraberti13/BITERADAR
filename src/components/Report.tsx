import { useState, useRef } from 'react';
import { uiMessages } from '../i18n';
import type { AnalysisResult, Language } from '../types';
import { reportText, asMarkdown, asHtml, iocJson, DEFAULT_FIELDS, DEFAULT_REDACTION } from '../report';

import { download } from '../report/download';
import { DownloadIcon } from './icons';
export function Report({ result, lang, active }: { result: AnalysisResult; lang: Language; active: boolean }) {
  const t = (it: string, en: string) => (lang === 'it' ? it : en);
  const messages = uiMessages(lang).report;
  const [fields, setFields] = useState(DEFAULT_FIELDS),
    [redact, setRedact] = useState(true);
  const [manual, setManual] = useState<{ text: string; language: Language } | null>(null),
    [jsonOpen, setJsonOpen] = useState(false),
    [jsonManual, setJsonManual] = useState<string | null>(null);
  const area = useRef<HTMLTextAreaElement>(null);
  const jsonArea = useRef<HTMLTextAreaElement>(null);
  if (!active) return null;
  const redactionOpts = redact
    ? DEFAULT_REDACTION
    : { redactRecipients: false, redactPrivateIps: false, redactUrlQueryParams: false };
  const text = manual?.text ?? reportText(result, lang, fields, redactionOpts);
  const reportLanguage = manual?.language ?? lang;
  const locked = manual !== null || jsonManual !== null;
  const jsonText = jsonOpen ? (jsonManual ?? iocJson(result, redactionOpts, fields)) : '';
  let validJson = false;
  if (jsonOpen) {
    try {
      const parsed: unknown = JSON.parse(jsonText);
      validJson = !!parsed && typeof parsed === 'object' && !Array.isArray(parsed);
    } catch {
      // Do not export malformed JSON after manual editing.
    }
  }
  return (
    <section className="card">
      <h2>{t('Anteprima del report', 'Report preview')}</h2>
      <p>
        {t(
          'Controlla nomi, indirizzi e numeri di pratica. L’oscuramento automatico può lasciare dati personali.',
          'Check names, addresses and case IDs. Automatic redaction can leave personal details.'
        )}
      </p>
      <fieldset disabled={locked}>
        <legend>{t('Campi inclusi', 'Included fields')}</legend>
        {(Object.keys(fields) as (keyof typeof fields)[]).map((k, i) => (
          <label key={k}>
            <input
              type="checkbox"
              checked={fields[k]}
              onChange={(e) => {
                setFields({ ...fields, [k]: e.target.checked });
              }}
            />
            {
              [
                t('Mittente, oggetto e destinatari', 'Sender, subject and recipients'),
                t('Traccia di consegna', 'Delivery trace'),
                t('Indicatori', 'Indicators')
              ][i]
            }
          </label>
        ))}
      </fieldset>
      <label>
        <input
          type="checkbox"
          checked={redact}
          disabled={locked}
          onChange={(e) => {
            setRedact(e.target.checked);
          }}
        />
        {t('Oscura i dati personali', 'Redact personal data')}
      </label>
      {manual && (
        <div className="report-draft">
          <p role="status">
            {messages.draftProtected} {reportLanguage !== lang && messages.originalLanguage}
          </p>
          <button
            className="ds-btn"
            type="button"
            onClick={() => {
              setManual(null);
              area.current?.focus();
            }}
          >
            {messages.discardEdits}
          </button>
        </div>
      )}
      <textarea
        aria-label={t('Anteprima modificabile', 'Editable preview')}
        ref={area}
        lang={reportLanguage}
        value={text}
        onChange={(e) => setManual({ text: e.target.value, language: reportLanguage })}
        rows={12}
      />
      <div className="actions">
        <button
          className="ds-btn"
          onClick={() => {
            const a = area.current;
            if (a && a.selectionEnd > a.selectionStart)
              setManual({
                text:
                  text.slice(0, a.selectionStart) +
                  uiMessages(reportLanguage).report.redacted +
                  text.slice(a.selectionEnd),
                language: reportLanguage
              });
          }}
        >
          {t('Oscura selezione', 'Redact selection')}
        </button>
        <button
          className="ds-btn"
          onClick={() => download(new Blob([asMarkdown(text)], { type: 'text/markdown' }), 'biteradar.md')}
        >
          Markdown <DownloadIcon className="icon" />
        </button>
        <button
          className="ds-btn"
          onClick={() => download(new Blob([asHtml(text, reportLanguage)], { type: 'text/html' }), 'biteradar.html')}
        >
          HTML <DownloadIcon className="icon" />
        </button>
        <button className="ds-btn" type="button" aria-expanded={jsonOpen} onClick={() => setJsonOpen(!jsonOpen)}>
          {jsonOpen ? messages.hideIoc : messages.previewIoc}
        </button>
        <button className="ds-btn" onClick={() => window.print()}>
          {t('Stampa / PDF', 'Print / PDF')}
        </button>
      </div>
      {jsonManual !== null && !jsonOpen && <p role="status">{messages.jsonDraftProtected}</p>}
      {jsonOpen && (
        <section>
          <h3>{messages.previewIoc}</h3>
          <p>{messages.iocReview}</p>
          {jsonManual !== null && (
            <div className="report-draft">
              <p role="status">{messages.jsonDraftProtected}</p>
              <button
                className="ds-btn"
                type="button"
                onClick={() => {
                  setJsonManual(null);
                  jsonArea.current?.focus();
                }}
              >
                {messages.resetIoc}
              </button>
            </div>
          )}
          <textarea
            aria-label={messages.editableIoc}
            ref={jsonArea}
            value={jsonText}
            onChange={(e) => setJsonManual(e.target.value)}
            rows={12}
            spellCheck={false}
          />
          <div className="actions">
            <button
              className="ds-btn"
              type="button"
              onClick={() => {
                const a = jsonArea.current;
                if (a && a.selectionEnd > a.selectionStart)
                  setJsonManual(jsonText.slice(0, a.selectionStart) + '[REDACTED]' + jsonText.slice(a.selectionEnd));
              }}
            >
              {messages.redactIocSelection}
            </button>
            <button
              className="ds-btn"
              type="button"
              disabled={!validJson}
              onClick={() => download(new Blob([jsonText], { type: 'application/json' }), 'biteradar-ioc.json')}
            >
              {messages.downloadIoc}
            </button>
          </div>
          {!validJson && <p role="alert">{messages.invalidIoc}</p>}
        </section>
      )}
      <pre className="print-report" lang={reportLanguage}>
        {text}
      </pre>
    </section>
  );
}

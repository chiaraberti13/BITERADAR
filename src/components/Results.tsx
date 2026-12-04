import { useState, useEffect, useRef } from 'react';
import DOMPurify from 'dompurify';
import { outcomes, type AnalysisResult, type Language } from '../types';
import { defang, ips } from '../lib/indicators';
import { uiMessages } from '../i18n';
import { DnsObservations } from './DnsObservations';
import { type DnsObservation, extractDkimSelector, lookupDomain, lookupSecurityPosture } from '../lib/dns';
import { domainOf } from '../lib/trustModel';
import { ruleGuideSlug } from '../rules';
import { Glossary } from './Glossary';
import { Report } from './Report';
import {
  ArrowRightIcon,
  CheckIcon,
  CircleIcon,
  DiamondIcon,
  EyeIcon,
  MinusIcon,
  TriangleIcon,
  UnknownIcon
} from './icons';

export function Results({
  result: r,
  lang,
  onInspectNested
}: {
  result: AnalysisResult;
  lang: Language;
  onInspectNested?: (bytes: Uint8Array, name: string) => void;
}) {
  const t = (it: string, en: string) => (lang === 'it' ? it : en);
  const [tab, setTab] = useState('evidence'),
    [html, setHtml] = useState(false),
    [dns, setDns] = useState<
      { status: 'idle' | 'loading' | 'error' | 'timeout' } | { status: 'success'; records: DnsObservation[] }
    >({
      status: 'idle'
    }),
    [posture, setPosture] = useState<
      { status: 'idle' | 'loading' | 'error' | 'timeout' } | { status: 'success'; records: DnsObservation[] }
    >({
      status: 'idle'
    }),
    [copied, setCopied] = useState('');
  const abort = useRef<AbortController | null>(null);
  const postureAbort = useRef<AbortController | null>(null);
  useEffect(
    () => () => {
      abort.current?.abort();
      abort.current = null;
      postureAbort.current?.abort();
      postureAbort.current = null;
    },
    []
  );
  const dnsMessages = uiMessages(lang).dns;
  const { email: e, coverage: c } = r;
  const dkimRef = extractDkimSelector(e.headers);
  const indicators = [
    ...new Set(
      [
        e.fromDomain,
        domainOf(e.replyTo),
        domainOf(e.returnPath),
        ...e.links.flatMap((l) => (l.nestedHost ? [l.host, l.nestedHost] : [l.host])),
        ...ips(
          e.headers
            .filter((h) => h.key === 'received')
            .map((h) => h.value)
            .join('\n')
        ),
        ...e.attachments.map((a) => a.sha256)
      ].filter(Boolean)
    )
  ].map(defang);
  const tabs = [
    ['evidence', t('Evidenze', 'Evidence')],
    ['message', t('Messaggio', 'Message')],
    ['indicators', 'IOC / DNS'],
    ['report', 'Report']
  ];
  const action =
    r.outcome === 'insufficient-data'
      ? t(
          'Apri il messaggio originale e copia gli header completi.',
          'Open the original message and copy the full headers.'
        )
      : t(
          'Prima di rispondere o pagare, contatta il mittente con un recapito già noto.',
          'Before replying or paying, contact the sender using a previously known channel.'
        );
  return (
    <section className="result" aria-label={t('Risultato', 'Result')}>
      <div className={'verdict ' + r.outcome}>
        <h2>
          {
            {
              'strong-risk': <TriangleIcon className="icon" />,
              suspicious: <DiamondIcon className="icon" />,
              'no-signal': <CircleIcon className="icon" />,
              'insufficient-data': <UnknownIcon className="icon" />
            }[r.outcome]
          }{' '}
          {outcomes[r.outcome][lang]}
        </h2>
        <p>{action}</p>
        <p>
          {t(
            'L’assenza di segnali evidenti non garantisce l’autenticità.',
            'An absence of obvious signals does not guarantee authenticity.'
          )}
        </p>
      </div>
      <section className="card">
        <h3>{t('Copertura dell’analisi', 'Analysis coverage')}</h3>
        <ul className="coverage">
          {[
            [c.hasFullHeaders, 'From + Received'],
            [c.recipientAuthResults, t('Autenticazione del ricevente', 'Receiver authentication')],
            [c.hasHtmlBody, t('Corpo HTML', 'HTML body')],
            [c.attachmentsAnalyzed, t('Metadati allegati', 'Attachment metadata')],
            [!!c.extractedLinks, 'URL · ' + c.extractedLinks],
            [
              [dns, posture].some(
                (check) => check.status === 'success' && check.records.some((row) => row.status !== 'unavailable')
              ),
              t('Consultazione DNS', 'DNS lookup')
            ]
          ].map(([ok, label]) => (
            <li key={String(label)}>
              {ok ? <CheckIcon className="icon" /> : <MinusIcon className="icon" />} {label}
            </li>
          ))}
        </ul>
        <Glossary lang={lang} />
      </section>
      <nav className="tabs" aria-label={t('Dettagli dell’analisi', 'Analysis details')}>
        {tabs.map(([key, label]) => (
          <button className="ds-btn" aria-pressed={tab === key} onClick={() => setTab(key)} key={key}>
            {label}
          </button>
        ))}
      </nav>
      {tab === 'evidence' && (
        <section className="card">
          <h2>
            {t('Evidenze', 'Evidence')} <small>{r.signals.length}</small>
          </h2>
          {!r.signals.length && <p>{t('Nessuna regola attivata.', 'No rule triggered.')}</p>}
          {r.signals.map((s) => (
            <details key={s.rule.id}>
              <summary>{s.rule.evidence[lang]}</summary>
              <p>{s.rule.interpretation[lang]}</p>
              <code>{defang(s.detail)}</code>
              <p>
                {s.evidenceQuality === 'verified'
                  ? [
                      <CheckIcon key="i" className="icon" />,
                      ' ',
                      t('Riportato dal ricevente identificato', 'Reported by the identified receiver')
                    ]
                  : [
                      <EyeIcon key="i" className="icon" />,
                      ' ',
                      t('Osservato nel messaggio', 'Observed in the message')
                    ]}
              </p>
              <p>
                {s.rule.limits[lang]} {s.rule.legitimateExplanations[lang].join(' ')}
              </p>
              <p className="rule-guide-link">
                <a href={'#guide/' + ruleGuideSlug(s.rule.id)}>
                  {
                    <>
                      {t('Approfondisci nella guida tecnica', 'Deep dive in the technical guide')}{' '}
                      <ArrowRightIcon className="icon" />
                    </>
                  }
                </a>
              </p>
            </details>
          ))}
          <details>
            <summary>{t('Dettagli di autenticazione e inoltro', 'Authentication and forwarding details')}</summary>
            <p>
              {t('Ricevente', 'Receiver')} · {r.boundary ?? '—'}
            </p>
            {r.arcContext && (
              <p className="arc-context-note">
                <strong>{t('Contesto lista / ARC: ', 'List / ARC context: ')}</strong>
                {r.arcContext.cvPass && 'ARC-Seal cv=pass'}
                {r.arcContext.cvPass && r.arcContext.hasListId ? ' · ' : ''}
                {r.arcContext.hasListId &&
                  t(
                    'List-Id presente (possibile modifica legittima del corpo/oggetto).',
                    'List-Id present (mailing list may legitimately alter body/subject).'
                  )}
              </p>
            )}
            {r.auth.map((a, i) => (
              <p key={i}>
                <strong>{a.trusted ? t('Ricevente', 'Receiver') : t('Non verificabile', 'Unverified')}</strong>
                <br />
                <code>{a.raw}</code>
              </p>
            ))}
            {r.hops && r.hops.length > 0 && (
              <>
                <h3>{t('Percorso di consegna (origine → ricevente)', 'Delivery timeline (origin → receiver)')}</h3>
                <ol className="hop-timeline">
                  {r.hops.map((hop, idx) => (
                    <li key={idx}>
                      <code>
                        {hop.from || '—'} → {hop.by || '—'}
                      </code>
                      {hop.timestamp && <span className="hop-time">{hop.timestamp}</span>}
                      {hop.deltaSec !== null && (
                        <span className="hop-delta">
                          {hop.deltaSec >= 0 ? `+${hop.deltaSec}s` : `${hop.deltaSec}s`}
                        </span>
                      )}
                    </li>
                  ))}
                </ol>
              </>
            )}
            {e.headers
              .filter(
                (h) =>
                  h.key.startsWith('arc-') || h.key === 'list-id' || h.key.startsWith('resent-') || h.key === 'received'
              )
              .map((h, i) => (
                <p key={i}>
                  <code>
                    {h.key}: {defang(h.value)}
                  </code>
                </p>
              ))}
            <p>
              {t(
                'Gli header ARC e di lista sono contesto. Le firme non sono ricalcolate.',
                'ARC and list headers supply context. Signatures are not recalculated.'
              )}
            </p>
          </details>
        </section>
      )}
      {tab === 'message' && (
        <section className="card">
          <h2>{e.subject || t('Senza oggetto', 'No subject')}</h2>
          <dl>
            {[
              ['From', e.displayName + ' ' + e.from],
              ['Sender', e.sender],
              ['Reply-To', e.replyTo],
              ['Return-Path', e.returnPath]
            ].map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{defang(v) || '—'}</dd>
              </div>
            ))}
          </dl>
          {e.safeHtml && (
            <button className="ds-btn ds-btn--sm" aria-pressed={html} onClick={() => setHtml(!html)}>
              {html ? t('Vista testo', 'Text view') : t('Vista HTML isolata', 'Isolated HTML view')}
            </button>
          )}
          {html ? (
            <iframe
              sandbox=""
              title={t('Corpo email isolato', 'Isolated email body')}
              srcDoc={
                '<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; base-uri \'none\'; form-action \'none\'">' +
                DOMPurify.sanitize(e.safeHtml, {
                  ALLOWED_TAGS: [
                    'p',
                    'br',
                    'b',
                    'strong',
                    'i',
                    'em',
                    'u',
                    'ul',
                    'ol',
                    'li',
                    'div',
                    'span',
                    'h1',
                    'h2',
                    'h3',
                    'table',
                    'tr',
                    'td',
                    'th',
                    'blockquote',
                    'mark',
                    'pre'
                  ],
                  ALLOWED_ATTR: []
                })
              }
            />
          ) : (
            <pre>{defang(e.textBody) || t('Corpo assente', 'Body absent')}</pre>
          )}
        </section>
      )}
      {tab === 'indicators' && (
        <section className="card">
          <h2>{t('Indicatori osservati', 'Observed indicators')}</h2>
          <pre>{indicators.join('\n') || '—'}</pre>
          <button
            className="ds-btn"
            disabled={!indicators.length}
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(indicators.join('\n'));
                setCopied(t('Copiati', 'Copied'));
              } catch {
                setCopied(t('Seleziona e copia il testo.', 'Select and copy the text.'));
              }
            }}
          >
            {t('Copia indicatori', 'Copy indicators')}
          </button>{' '}
          <span role="status">{copied}</span>
          <h3>{t('Destinazioni dei link', 'Link destinations')}</h3>
          {e.links.map((l, i) => (
            <p key={i}>
              <code>
                {defang(l.label)} → {defang(l.target)}
                {l.nestedHost ? ` [${t('redirect verso', 'redirects to')} ${defang(l.nestedHost)}]` : ''}
              </code>
            </p>
          ))}
          {e.dangerousUris && e.dangerousUris.length > 0 && (
            <p>
              <strong>{t('Schemi URI non HTTP rimossi: ', 'Non-HTTP URI schemes stripped: ')}</strong>
              <code>{e.dangerousUris.join(', ')}</code>
            </p>
          )}
          <h3>{t('Allegati', 'Attachments')}</h3>
          {e.attachments.map((a, i) => (
            <div className="attachment-row" key={i}>
              <p>
                {a.name ||
                  (a.type.toLowerCase() === 'message/rfc822'
                    ? 'nested-message.eml'
                    : t('allegato senza nome', 'unnamed attachment'))}{' '}
                · {a.size} B · {a.type} · {a.signature} {a.flags.join(', ')}
                <br />
                <code>{a.sha256}</code>
              </p>
              {a.nestedEmail && onInspectNested && (
                <button
                  className="ds-btn"
                  type="button"
                  onClick={() => onInspectNested(a.nestedEmail!, a.name || 'nested.eml')}
                >
                  {
                    <>
                      {t('Analizza messaggio annidato', 'Inspect nested message')} <ArrowRightIcon className="icon" />
                    </>
                  }
                </button>
              )}
            </div>
          ))}
          <h3>DNS over HTTPS</h3>
          <p>
            {t(
              'Su richiesta, Cloudflare DNS riceve il dominio del mittente e vede il tuo IP. Il controllo esteso può inviare anche il dominio di firma e il selettore DKIM. I record di oggi non provano cosa fosse pubblicato all’invio.',
              'On request, Cloudflare DNS receives the sender domain and sees your IP. The extended check can also send the DKIM signing domain and selector. Today’s records do not establish what was published at delivery.'
            )}
          </p>
          <div className="actions">
            <button
              className="ds-btn"
              disabled={!e.fromDomain || dns.status === 'loading'}
              onClick={async () => {
                abort.current?.abort();
                const ctl = new AbortController();
                abort.current = ctl;
                setDns({ status: 'loading' });
                const timeout = setTimeout(() => {
                  ctl.abort();
                  if (abort.current === ctl) setDns({ status: 'timeout' });
                }, 8000);
                try {
                  const value = await lookupDomain(e.fromDomain, ctl.signal);
                  if (!ctl.signal.aborted) setDns({ status: 'success', records: value });
                } catch {
                  if (!ctl.signal.aborted) setDns({ status: 'error' });
                } finally {
                  clearTimeout(timeout);
                }
              }}
            >
              {t('Consulta DNS per ', 'Look up DNS for ') + defang(e.fromDomain)}
            </button>
            <button
              className="ds-btn"
              disabled={!e.fromDomain || posture.status === 'loading'}
              onClick={async () => {
                postureAbort.current?.abort();
                const ctl = new AbortController();
                postureAbort.current = ctl;
                setPosture({ status: 'loading' });
                const timeout = setTimeout(() => {
                  ctl.abort();
                  if (postureAbort.current === ctl) setPosture({ status: 'timeout' });
                }, 8000);
                try {
                  const value = await lookupSecurityPosture(e.fromDomain, ctl.signal, dkimRef);
                  if (!ctl.signal.aborted) setPosture({ status: 'success', records: value });
                } catch {
                  if (!ctl.signal.aborted) setPosture({ status: 'error' });
                } finally {
                  clearTimeout(timeout);
                }
              }}
            >
              {t('Verifica MX · MTA-STS · BIMI · DKIM', 'Check MX · MTA-STS · BIMI · DKIM')}
            </button>
          </div>
          <div role="status">
            {dns.status === 'success' ? <DnsObservations rows={dns.records} lang={lang} /> : dnsMessages[dns.status]}
          </div>
          {posture.status !== 'idle' && (
            <div role="status">
              {posture.status === 'success' ? (
                <DnsObservations rows={posture.records} lang={lang} />
              ) : (
                dnsMessages[posture.status]
              )}
            </div>
          )}
        </section>
      )}
      <Report result={r} lang={lang} active={tab === 'report'} />
    </section>
  );
}

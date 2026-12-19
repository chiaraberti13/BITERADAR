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
import { ArrowRightIcon, CheckIcon, CircleIcon, DiamondIcon, EyeIcon, TriangleIcon, UnknownIcon } from './icons';
import { simText } from '../i18n/simText';
import { LEARNING_TEXT } from '../i18n/ui/learning';
import { RESULTS_TEXT } from '../i18n/ui/results';

function EvidencePath({ result, lang }: { result: AnalysisResult; lang: Language }) {
  const t = simText(LEARNING_TEXT, lang);
  const [picked, setPicked] = useState('');
  const signal = result.signals.find((s) => s.rule.id === picked) ?? result.signals[0];
  return (
    <details className="evidence-path">
      <summary>{t('evidence-path')}</summary>
      {!signal ? (
        <p>{t('no-path')}</p>
      ) : (
        <>
          <p>{t('evidence-path-hint')}</p>
          <label>
            {t('choose-signal')}
            <select value={signal.rule.id} onChange={(event) => setPicked(event.target.value)}>
              {result.signals.map((s) => (
                <option key={s.rule.id} value={s.rule.id}>
                  {s.rule.evidence[lang]}
                </option>
              ))}
            </select>
          </label>
          <ol className="evidence-path-steps" key={signal.rule.id}>
            <li>
              <strong>{t('observation')}</strong>
              <p>{signal.rule.evidence[lang]}</p>
            </li>
            <li>
              <strong>{t('interpretation')}</strong>
              <p>{signal.rule.interpretation[lang]}</p>
            </li>
            <li>
              <strong>{t('limitations')}</strong>
              <p>
                {signal.rule.limits[lang]} {signal.rule.legitimateExplanations[lang].join(' ')}
              </p>
            </li>
          </ol>
          <a href={'#guide/' + ruleGuideSlug(signal.rule.id)}>{t('open-guide')}</a>
        </>
      )}
    </details>
  );
}

export function Results({
  result: r,
  lang,
  onInspectNested
}: {
  result: AnalysisResult;
  lang: Language;
  onInspectNested?: (bytes: Uint8Array, name: string) => void;
}) {
  const t = simText(RESULTS_TEXT, lang);
  const [tab, setTab] = useState('evidence'),
    [view, setView] = useState<'essential' | 'technical'>('essential'),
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
    ['evidence', t('evidence')],
    ['message', t('message')],
    ['indicators', 'IOC / DNS'],
    ['report', 'Report']
  ];
  const action =
    r.outcome === 'insufficient-data'
      ? t('open-the-original-message-and-copy')
      : t('before-replying-or-paying-contact-the');
  return (
    <section className="result" aria-label={t('result')}>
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
        <p>{t('an-absence-of-obvious-signals-does')}</p>
      </div>
      <section className="card">
        <h3>{t('analysis-coverage')}</h3>
        <p>{t('coverage-not-verdict')}</p>
        <ul className="coverage coverage-map">
          {[
            { available: c.hasFullHeaders, label: 'From + Received' },
            { available: c.recipientAuthResults, label: t('receiver-authentication') },
            { available: c.hasHtmlBody, label: t('html-body') },
            { available: c.attachmentsAnalyzed, label: t('attachment-metadata') },
            { available: !!c.extractedLinks, label: 'URL', detail: t('links-extracted') + ': ' + c.extractedLinks },
            {
              available: [dns, posture].some(
                (check) => check.status === 'success' && check.records.some((row) => row.status !== 'unavailable')
              ),
              label: t('dns-lookup'),
              detail: [dns, posture].some((check) => check.status === 'loading')
                ? t('coverage-in-progress')
                : [dns, posture].every((check) => check.status === 'idle')
                  ? t('coverage-not-requested')
                  : undefined
            }
          ].map(({ available, label, detail }) => (
            <li key={label} data-available={available}>
              <strong>{label}</strong>
              <span className="ds-badge" data-kind={available ? 'info' : undefined}>
                {detail ?? t(available ? 'coverage-available' : 'coverage-limited')}
              </span>
            </li>
          ))}
        </ul>
        <Glossary lang={lang} />
        <EvidencePath result={r} lang={lang} />
      </section>
      <div className="view-switch" role="group" aria-label={t('view-label')}>
        <span>{t('view-label')}</span>
        {(['essential', 'technical'] as const).map((v) => (
          <button className="ds-btn" aria-pressed={view === v} onClick={() => setView(v)} key={v}>
            {t(v === 'essential' ? 'view-essential' : 'view-technical')}
          </button>
        ))}
        <small>{t(view === 'essential' ? 'view-essential-hint' : 'view-technical-hint')}</small>
      </div>
      <nav className="tabs" aria-label={t('analysis-details')}>
        {tabs.map(([key, label]) => (
          <button className="ds-btn" aria-pressed={tab === key} onClick={() => setTab(key)} key={key}>
            {label}
          </button>
        ))}
      </nav>
      {tab === 'evidence' && (
        <section className="card">
          <h2>
            {t('evidence')} <small>{r.signals.length}</small>
          </h2>
          {!r.signals.length && <p>{t('no-rule-triggered')}</p>}
          {r.signals.map((s) => (
            <details key={s.rule.id}>
              <summary>{s.rule.evidence[lang]}</summary>
              <p>{s.rule.interpretation[lang]}</p>
              {view === 'technical' && <code>{defang(s.detail)}</code>}
              <p>
                {s.evidenceQuality === 'verified'
                  ? [<CheckIcon key="i" className="icon" />, ' ', t('reported-by-the-identified-receiver')]
                  : [<EyeIcon key="i" className="icon" />, ' ', t('observed-in-the-message')]}
              </p>
              <p>
                {s.rule.limits[lang]} {s.rule.legitimateExplanations[lang].join(' ')}
              </p>
              <p className="rule-guide-link">
                <a href={'#guide/' + ruleGuideSlug(s.rule.id)}>
                  {
                    <>
                      {t('deep-dive-in-the-technical-guide')} <ArrowRightIcon className="icon" />
                    </>
                  }
                </a>
              </p>
            </details>
          ))}
          <details hidden={view === 'essential'}>
            <summary>{t('authentication-and-forwarding-details')}</summary>
            <p>
              {t('receiver')} · {r.boundary ?? '—'}
            </p>
            {r.arcContext && (
              <p className="arc-context-note">
                <strong>{t('list-arc-context')}</strong>
                {r.arcContext.cvPass && 'ARC-Seal cv=pass'}
                {r.arcContext.cvPass && r.arcContext.hasListId ? ' · ' : ''}
                {r.arcContext.hasListId && t('list-id-present-mailing-list-may')}
              </p>
            )}
            {r.auth.map((a, i) => (
              <p key={i}>
                <strong>{a.trusted ? t('receiver') : t('unverified')}</strong>
                <br />
                <code>{a.raw}</code>
              </p>
            ))}
            {r.hops && r.hops.length > 0 && (
              <>
                <h3>{t('delivery-timeline-origin-receiver')}</h3>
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
            <p>{t('arc-and-list-headers-supply-context')}</p>
          </details>
        </section>
      )}
      {tab === 'message' && (
        <section className="card">
          <h2>{e.subject || t('no-subject')}</h2>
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
              {html ? t('text-view') : t('isolated-html-view')}
            </button>
          )}
          {html ? (
            <iframe
              sandbox=""
              title={t('isolated-email-body')}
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
            <pre>{defang(e.textBody) || t('body-absent')}</pre>
          )}
        </section>
      )}
      {tab === 'indicators' && (
        <section className="card">
          <h2>{t('observed-indicators')}</h2>
          <pre>{indicators.join('\n') || '—'}</pre>
          <button
            className="ds-btn"
            disabled={!indicators.length}
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(indicators.join('\n'));
                setCopied(t('copied'));
              } catch {
                setCopied(t('select-and-copy-the-text'));
              }
            }}
          >
            {t('copy-indicators')}
          </button>{' '}
          <span role="status">{copied}</span>
          <h3>{t('link-destinations')}</h3>
          {e.links.map((l, i) => (
            <p key={i}>
              <code>
                {defang(l.label)} → {defang(l.target)}
                {l.nestedHost ? ` [${t('redirects-to')} ${defang(l.nestedHost)}]` : ''}
              </code>
            </p>
          ))}
          {e.dangerousUris && e.dangerousUris.length > 0 && (
            <p>
              <strong>{t('non-http-uri-schemes-stripped')}</strong>
              <code>{e.dangerousUris.join(', ')}</code>
            </p>
          )}
          <h3>{t('attachments')}</h3>
          {e.attachments.map((a, i) => (
            <div className="attachment-row" key={i}>
              <p>
                {a.name || (a.type.toLowerCase() === 'message/rfc822' ? 'nested-message.eml' : t('unnamed-attachment'))}{' '}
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
                      {t('inspect-nested-message')} <ArrowRightIcon className="icon" />
                    </>
                  }
                </button>
              )}
            </div>
          ))}
          <h3>DNS over HTTPS</h3>
          <p>{t('on-request-cloudflare-dns-receives-the')}</p>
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
              {t('look-up-dns-for') + defang(e.fromDomain)}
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
              {t('check-mx-mta-sts-bimi-dkim')}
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

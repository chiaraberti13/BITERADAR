import { outcomes, type AnalysisResult, type Language } from '../types';
import { defang } from '../lib/indicators';
import { domainOf } from '../lib/trustModel';
import { escapeHtml } from '../worker/html';

export interface RedactionOptions {
  redactRecipients: boolean;
  redactPrivateIps: boolean;
  redactUrlQueryParams: boolean;
  /** Hides the base name of attachments (it often carries a person or case), keeping the extension. */
  redactAttachmentNames: boolean;
}
export const DEFAULT_REDACTION: RedactionOptions = {
  redactRecipients: true,
  redactPrivateIps: true,
  redactUrlQueryParams: true,
  redactAttachmentNames: true
};
export interface Fields {
  identity: boolean;
  trace: boolean;
  indicators: boolean;
}
export const DEFAULT_FIELDS: Fields = { identity: false, trace: false, indicators: true };
function recipientHeaders(result: AnalysisResult) {
  return result.email.headers.filter((h) => ['to', 'cc', 'bcc', 'delivered-to', 'x-original-to'].includes(h.key));
}

function redactText(
  value: string,
  recipients: ReturnType<typeof recipientHeaders>,
  options: RedactionOptions,
  mask: string
) {
  // eslint-disable-next-line no-control-regex -- remove control and bidi formatting characters
  let text = value.replace(/[\u0000-\u0008\u000b-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, '');
  if (options.redactRecipients) {
    for (const h of recipients) {
      for (const token of [h.value, ...(h.value.match(/[^\s<>,;"]+@[^\s<>,;"]+/g) ?? [])]) {
        if (token.trim()) text = text.replaceAll(token, mask);
      }
    }
  }
  if (options.redactPrivateIps) {
    text = text.replace(
      /\b(?:10\.\d{1,3}|192\.168|172\.(?:1[6-9]|2\d|3[01])|127\.\d{1,3}|169\.254)\.\d{1,3}\.\d{1,3}\b/g,
      mask
    );
    // IPv6: unique-local (fc00::/7), link-local (fe80::/10) and loopback, with or without brackets and zone id.
    text = text.replace(
      /(?<![0-9a-f:])(?:f[cd][0-9a-f]{2}|fe[89ab][0-9a-f])(?::[0-9a-f]{0,4}){2,7}(?:%\w+)?(?![0-9a-f:])/gi,
      mask
    );
    text = text.replace(/(?<![0-9a-f:])::1(?![0-9a-f:])/gi, mask);
  }
  if (options.redactUrlQueryParams) {
    text = text.replace(/(https?:\/\/)[^\s/?#<>@]+@/gi, '$1' + mask + '@');
    text = text.replace(/(https?:\/\/[^\s?#<>]*)(?:[?#][^\s<>]*)/gi, '$1' + mask);
    // Long opaque path segments (reset links, invitation tokens, document ids) are secrets as much as query strings.
    text = text.replace(
      /(https?:\/\/[^\s/?#<>]+(?:\/[^\s/?#<>]*)*?)\/(?=[A-Za-z0-9_-]{24,}(?:[/\s]|$))[A-Za-z0-9_-]{24,}/g,
      '$1/' + mask
    );
  }
  return text;
}

/** `invoice_Mario_Rossi.pdf` → `[REDACTED].pdf`: the extension is forensic evidence, the rest may be personal. */
export function maskName(name: string, mask: string) {
  const dot = name.lastIndexOf('.');
  const ext = dot > 0 && name.length - dot <= 8 ? name.slice(dot).replace(/[^\w.]/g, '') : '';
  return mask + ext;
}

export function reportText(
  result: AnalysisResult,
  lang: Language,
  fields = DEFAULT_FIELDS,
  options = DEFAULT_REDACTION
) {
  const t = (it: string, en: string) => (lang === 'it' ? it : en),
    mask = t('[OSCURATO]', '[REDACTED]');
  const { email, coverage } = result;
  const recipients = recipientHeaders(result);
  const parts = [
    'BiteRadar · ' + result.engineVersion,
    outcomes[result.outcome][lang],
    t('Azione: verifica tramite un contatto già noto.', 'Action: verify through a previously known contact.'),
    t('Un esito neutro non garantisce autenticità.', 'A neutral outcome does not guarantee authenticity.'),
    '',
    t('Copertura', 'Coverage'),
    'From + Received: ' + (coverage.hasFullHeaders ? '✔' : '—'),
    'Authentication-Results: ' + (coverage.recipientAuthResults ? result.boundary : '—'),
    'HTML: ' + (coverage.hasHtmlBody ? '✔' : '—'),
    'URL: ' + coverage.extractedLinks,
    t('Allegati: ', 'Attachments: ') + email.attachments.length,
    t('DNS: non usato nel verdetto', 'DNS: excluded from the verdict'),
    '',
    ...result.signals.flatMap((s) => [
      s.rule.id + ' · ' + s.rule.evidence[lang],
      s.detail,
      s.rule.interpretation[lang],
      s.rule.limits[lang],
      ...s.rule.legitimateExplanations[lang],
      ''
    ])
  ];
  if (fields.identity)
    parts.push(
      'From: ' + email.from,
      'Subject: ' + email.subject,
      ...recipients.map((h) => h.key + ': ' + (options.redactRecipients ? mask : h.value))
    );
  if (fields.trace)
    parts.push(
      ...email.headers
        .filter((h) => ['received', 'authentication-results'].includes(h.key))
        .map((h) => h.key + ': ' + h.value)
    );
  if (fields.indicators)
    parts.push(
      ...email.links.map((l) => l.target),
      ...email.attachments.map(
        (a) => (options.redactAttachmentNames ? maskName(a.name, mask) : a.name) + ' SHA-256 ' + a.sha256
      )
    );
  const report = redactText(parts.join('\n'), recipients, options, mask);
  return report.replace(/https?:\/\/[^\s<>]+/gi, (s) => defang(s));
}
// A literal block protects every line, including attacker-controlled Markdown punctuation.
export function asMarkdown(text: string) {
  return (
    text
      .split('\n')
      .map((l) => '    ' + l)
      .join('\n') + '\n'
  );
}
export function toMarkdown(result: AnalysisResult, options = DEFAULT_REDACTION) {
  return asMarkdown(reportText(result, 'it', DEFAULT_FIELDS, options));
}
export function asHtml(text: string, lang: Language) {
  return (
    '<!doctype html><html lang="' +
    lang +
    '"><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src ' +
    "'none'" +
    '"><title>BiteRadar</title><pre>' +
    escapeHtml(text) +
    '</pre></html>'
  );
}

export function iocJson(result: AnalysisResult, options = DEFAULT_REDACTION, fields = DEFAULT_FIELDS) {
  const { email } = result;
  const recipients = recipientHeaders(result);
  const clean = (value: string) => redactText(value, recipients, options, '[REDACTED]');
  const indicator = (value: string) => defang(clean(value));
  const replyToDomain = domainOf(email.replyTo);
  const links = fields.indicators
    ? email.links.map((l) => ({
        host: indicator(l.host),
        ...(l.nestedHost ? { nestedHost: indicator(l.nestedHost) } : {}),
        target: indicator(l.target),
        mismatch: l.mismatch
      }))
    : [];
  return JSON.stringify(
    {
      tool: 'BiteRadar',
      engineVersion: result.engineVersion,
      outcome: result.outcome,
      boundary: fields.trace && result.boundary ? indicator(result.boundary) : null,
      fromDomain: fields.indicators && email.fromDomain ? indicator(email.fromDomain) : null,
      replyToDomain: fields.indicators && replyToDomain ? indicator(replyToDomain) : null,
      signals: result.signals.map((s) => ({
        id: s.rule.id,
        severity: s.rule.severity,
        quality: s.evidenceQuality
      })),
      links,
      attachments: fields.indicators
        ? email.attachments.map((a) => ({
            name: clean(a.name),
            signature: clean(a.signature),
            size: a.size,
            sha256: a.sha256,
            flags: a.flags.map(clean)
          }))
        : []
    },
    null,
    2
  );
}

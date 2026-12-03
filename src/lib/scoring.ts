import { getDomain } from 'tldts';
import { rules } from '../rules';
import { domainOf, identifyTrustBoundary, parseReceivedHops } from './trustModel';
import { asciiLookalike, hasInvisibleUnicode, lookalike } from './lookalike';
import type { AnalysisResult, EvidenceQuality, ParsedEmail, Rule, Signal } from '../types';

export const ENGINE_VERSION = '1.2.0';
const weight = { low: 1, medium: 2, high: 3 };
const org = (d: string) => getDomain(d, { allowPrivateDomains: true }) ?? d;
export function analyze(email: ParsedEmail, receiver = ''): AnalysisResult {
  const trust = identifyTrustBoundary(email, receiver);
  const h = email.headers;
  const hops = parseReceivedHops(h);
  const hasListId = h.some((x) => x.key === 'list-id');
  const cvPass = h.some((x) => x.key === 'arc-seal' && /\bcv=pass\b/i.test(x.value));

  const full =
    !!email.fromDomain && h.filter((x) => x.key === 'from').length === 1 && h.some((x) => x.key === 'received');
  const coverage = {
    hasFullHeaders: full,
    recipientAuthResults: trust.hasRecipientAuthResults,
    extractedLinks: email.links.length,
    hasHtmlBody: !!email.safeHtml,
    attachmentsAnalyzed: email.attachments.length > 0,
    dnsLookupPerformed: false
  };
  const signals = new Map<string, Signal>();
  const add = (rule: Rule, detail: string, evidenceQuality: EvidenceQuality = 'reported') => {
    const prev = signals.get(rule.correlationGroup);
    if (
      !prev ||
      weight[rule.severity] > weight[prev.rule.severity] ||
      (rule.severity === prev.rule.severity && evidenceQuality === 'verified')
    )
      signals.set(rule.correlationGroup, { rule, detail, evidenceQuality });
  };
  const seen = new Map<string, Set<string>>();
  for (const r of trust.records) {
    const quality = r.trusted ? 'verified' : 'reported';
    const passed = r.methods.filter((m) => m.result === 'pass' && m.domain && ['spf', 'dkim'].includes(m.method));
    if (
      passed.length &&
      email.fromDomain &&
      passed.every((m) => org(m.domain) !== org(email.fromDomain)) &&
      !r.methods.some((m) => m.method === 'dmarc' && m.result === 'pass' && m.domain === email.fromDomain)
    )
      add(rules.alignment, passed.map((m) => m.domain).join(', '), quality);
    for (const m of r.methods) {
      if (m.method === 'dmarc' && m.domain === email.fromDomain && m.domain && m.result === 'fail')
        add(rules.dmarc, m.domain, quality);
      if (!m.domain) continue;
      const key = m.method + ' ' + m.domain;
      const results = seen.get(key) ?? new Set<string>();
      results.add(m.result);
      seen.set(key, results);
      if (results.has('pass') && results.has('fail')) add(rules.conflict, key);
    }
  }
  if (
    /\b(ceo|cfo|direttore|amministrazione|direzione|director|finance|contabilità|payroll)\b/i.test(email.displayName) &&
    [
      'outlook.com',
      'hotmail.com',
      'live.com',
      'yahoo.com',
      'yahoo.it',
      'icloud.com',
      'me.com',
      'proton.me',
      'protonmail.com',
      'gmx.com',
      'libero.it',
      'virgilio.it',
      'tiscali.it'
    ].includes(email.fromDomain)
  )
    add(rules.bec, email.from);
  if (hasInvisibleUnicode(email.displayName)) {
    add(rules.invisibleChars, email.displayName);
  }
  for (const token of email.displayName.match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/gi) ?? []) {
    const claimed = token.split('@').pop()!.toLowerCase();
    if (email.fromDomain && org(claimed) !== org(email.fromDomain)) {
      add(rules.impersonation, token + ' → ' + email.from);
      break;
    }
  }
  const other = (s: string) => domainOf(s) && email.fromDomain && org(domainOf(s)) !== org(email.fromDomain);
  if (other(email.replyTo)) {
    add(rules.reply, email.replyTo);
    const typo = asciiLookalike(domainOf(email.replyTo), email.fromDomain);
    if (typo) add(rules.typosquat, typo);
  }
  if (other(email.returnPath)) add(rules.bounce, email.returnPath);
  if (full && !h.some((x) => x.key === 'dkim-signature')) add(rules.dkim, 'DKIM-Signature');
  if (/\b(urgente|urgently|immediately|immediato|urgent)\b/i.test(email.subject + ' ' + email.textBody))
    add(rules.urgency, 'Subject / Body');

  if (email.dangerousUris?.length) {
    add(rules.redirect, email.dangerousUris.join(', '));
  }
  for (const link of email.links) {
    if (link.mismatch) add(rules.link, link.label + ' → ' + link.target);
    if (link.nestedHost) add(rules.redirect, link.host + ' → ' + link.nestedHost);
    if (/^\d{1,3}(?:\.\d{1,3}){3}$/.test(link.host) || /^\[[0-9a-f:]+\]$/i.test(link.host))
      add(rules.ipLink, link.target);
    const typo = asciiLookalike(link.host, email.fromDomain);
    if (typo) add(rules.typosquat, typo);
  }
  for (const d of [email.fromDomain, ...email.links.map((l) => l.host)]) {
    const similar = lookalike(d);
    if (similar) add(rules.lookalike, similar);
  }
  const messageIdDomain = /<[^<>@\s]+@([^<>\s]+)>/
    .exec(h.find((x) => x.key === 'message-id')?.value ?? '')?.[1]
    ?.toLowerCase();
  if (
    messageIdDomain &&
    email.fromDomain &&
    !hasListId &&
    org(messageIdDomain) !== org(email.fromDomain) &&
    !(domainOf(email.returnPath) && org(domainOf(email.returnPath)) === org(messageIdDomain))
  )
    add(rules.messageId, messageIdDomain);
  if (email.hiddenText && email.hiddenText.chars >= 40)
    add(rules.hiddenText, `${email.hiddenText.chars} · ${email.hiddenText.sample}`);
  const qrWording = /\b(qr[\s-]?code|codice\s+qr|inquadra|scansiona|scan\s+(?:the|this|to))\b/i;
  if (
    qrWording.test(email.subject + ' ' + email.textBody) &&
    !email.links.length &&
    ((email.imageCount ?? 0) > 0 || email.attachments.some((a) => /^image\/|pdf/i.test(a.type)))
  )
    add(rules.qrCode, 'QR');
  const badHop = hops.find((hop) => hop.deltaSec !== null && hop.deltaSec < -600);
  if (badHop) {
    add(rules.hopAnomaly, `${badHop.by || badHop.from || 'hop'} (${badHop.deltaSec}s)`);
  }
  for (const a of email.attachments) if (a.flags.length) add(rules.file, a.name + ' · ' + a.flags.join(', '));
  const findings = [...signals.values()].sort((a, b) => weight[b.rule.severity] - weight[a.rule.severity]);
  const significant = findings.some((s) => s.rule.severity !== 'low');
  const relevant = trust.records
    .filter((r) => r.trusted)
    .flatMap((r) => r.methods)
    .filter(
      (m) => m.domain && (m.method === 'dmarc' ? m.domain === email.fromDomain : ['spf', 'dkim'].includes(m.method))
    );
  const contradictory =
    relevant.some((m) => m.method === 'dmarc' && m.result === 'pass') &&
    relevant.some((m) => m.method === 'dmarc' && m.result === 'fail');
  const outcome = !full
    ? 'insufficient-data'
    : !contradictory && findings.some((s) => s.rule.severity === 'high' && s.evidenceQuality === 'verified')
      ? 'strong-risk'
      : significant
        ? 'suspicious'
        : !relevant.length
          ? 'insufficient-data'
          : 'no-signal';
  return {
    outcome,
    signals: findings,
    coverage,
    engineVersion: ENGINE_VERSION,
    email,
    auth: trust.records,
    boundary: trust.trustedAuthServId,
    ...(hops.length ? { hops } : {}),
    ...(hasListId || cvPass ? { arcContext: { hasListId, cvPass } } : {})
  };
}

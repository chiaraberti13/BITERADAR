import type { ScenarioClues } from '../content/dailyChallenge';
import { DEFAULT_DATE, type MailContent } from '../content/mailBodies';

const domainOf = (value: string) => /@([a-z0-9.-]+)/i.exec(value)?.[1].toLowerCase() ?? '';

/**
 * Builds a synthetic message source as a real mail program shows it ("Show original"):
 * transport headers, Authentication-Results (RFC 8601 syntax) and the visible headers.
 * Documentation IP ranges (RFC 5737) and `.example` names only.
 */
export function buildSource(clues: ScenarioClues, content?: MailContent, index = 0, lang: 'it' | 'en' = 'en'): string {
  const fromDomain = domainOf(clues.from);
  const headerFrom = /header\.from=([a-z0-9.-]+)/i.exec(clues.auth)?.[1] ?? fromDomain;
  const results = Object.fromEntries(
    [...clues.auth.matchAll(/\b(spf|dkim|dmarc)=([a-z]+)/gi)].map((m) => [m[1].toLowerCase(), m[2].toLowerCase()])
  );
  const viaDomain = (method: string) =>
    new RegExp(method + '=\\w+ \\((?:[a-z.]+=)?([a-z0-9.-]+\\.[a-z]+)', 'i').exec(clues.auth)?.[1]?.toLowerCase();
  const sendingDomain = domainOf(clues.returnPath ?? '') || viaDomain('spf') || fromDomain;
  const dkimDomain = viaDomain('dkim') || fromDomain;
  const auth = Object.keys(results).length
    ? [
        'Authentication-Results: mx.provider.example;',
        results.spf && `  spf=${results.spf} smtp.mailfrom=${sendingDomain};`,
        results.dkim && `  dkim=${results.dkim} header.d=${dkimDomain};`,
        results.dmarc && `  dmarc=${results.dmarc} header.from=${headerFrom}`
      ]
        .filter(Boolean)
        .join('\n')
    : 'Authentication-Results: ' + clues.auth;
  if (!content) {
    return [
      `From: ${clues.from}`,
      clues.replyTo && `Reply-To: ${clues.replyTo}`,
      clues.returnPath && `Return-Path: ${clues.returnPath}`,
      auth
    ]
      .filter(Boolean)
      .join('\n');
  }
  const date = content.date ?? DEFAULT_DATE;
  const ip = `198.51.100.${10 + index}`;
  const id = (index * 7919 + 104729).toString(16);
  const bounce = clues.returnPath ?? `<${/<([^>]+)>/.exec(clues.from)?.[1] ?? clues.from}>`;
  const signed = results.dkim === 'pass' || results.dkim === 'fail';
  return [
    'Delivered-To: you@recipient.example',
    `Received: from out.${sendingDomain} (out.${sendingDomain} [${ip}])`,
    `  by mx.provider.example with ESMTPS id ${id}; ${date}`,
    `Return-Path: ${bounce}`,
    auth,
    signed &&
      `DKIM-Signature: v=1; a=rsa-sha256; c=relaxed/relaxed; d=${dkimDomain}; s=mail2026;\n  h=from:to:subject:date:message-id; bh=${id}Qk4=; b=${id}${id}...`,
    `From: ${clues.from}`,
    clues.replyTo && `Reply-To: ${clues.replyTo}`,
    'To: you@recipient.example',
    `Subject: ${content.subject[lang]}`,
    `Date: ${date}`,
    `Message-ID: <${id}@${sendingDomain}>`,
    /newsletter|lista|list/i.test(content.footer?.en ?? '') &&
      `List-Unsubscribe: <mailto:unsubscribe@${sendingDomain}>`,
    'MIME-Version: 1.0',
    `Content-Type: ${content.attachment ? 'multipart/mixed; boundary="b1_' + id + '"' : 'multipart/alternative; boundary="b1_' + id + '"'}`
  ]
    .filter(Boolean)
    .join('\n');
}

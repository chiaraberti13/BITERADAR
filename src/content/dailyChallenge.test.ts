import { expect, it } from 'vitest';
import { SCENARIOS, BEC_SCENARIOS } from './dailyChallenge';

it('gives each built-in case its own evidence limit, next step and reassessment in both languages', () => {
  expect(SCENARIOS).toHaveLength(103);
  for (const lang of ['it', 'en'] as const) {
    for (const field of ['whatYouCannotConclude', 'safeAction', 'reassess'] as const) {
      const texts = SCENARIOS.map((s) => s[field]?.[lang].trim());
      expect(texts.every(Boolean)).toBe(true);
      expect(new Set(texts).size).toBe(SCENARIOS.length);
    }
  }
  expect(SCENARIOS.find((s) => s.id === 'BR-09')).toMatchObject({
    answer: 'verify-elsewhere',
    safeActionChoice: 'report'
  });
});

it('gives every chat case a bilingual, synthetic conversation and no email fields', () => {
  const chats = SCENARIOS.filter((s) => s.chat);
  expect(chats.filter((s) => s.chat?.channel === 'sms').length).toBeGreaterThanOrEqual(5);
  expect(chats.filter((s) => s.chat?.channel === 'whatsapp').length).toBeGreaterThanOrEqual(5);
  for (const s of chats) {
    const c = s.chat!;
    expect(s.clues, s.id + ' has no email clues').toBeUndefined();
    expect(c.messages.length, s.id).toBeGreaterThan(0);
    expect(c.sender.facts.length, s.id + ' facts').toBeGreaterThan(0);
    for (const m of c.messages) {
      expect(m.text.it.trim() && m.text.en.trim(), s.id + ' text parity').toBeTruthy();
      if (m.link) {
        const host = /^https:\/\/([^/]+)/.exec(m.link.href)?.[1] ?? '';
        expect(host.endsWith('.example'), s.id + ' uses reserved names only: ' + host).toBe(true);
      }
      if (m.voice) expect(m.voice.transcript.it && m.voice.transcript.en, s.id + ' transcript').toBeTruthy();
    }
    expect(c.replyNote.it && c.replyNote.en && c.context.it && c.context.en, s.id).toBeTruthy();
  }
});

it('selects dedicated payment cases without changing the daily catalogue', () => {
  expect(BEC_SCENARIOS).toHaveLength(6);
  expect(BEC_SCENARIOS.every((s) => s.guideSlug === 'payments' && !!s.clues)).toBe(true);
  expect(BEC_SCENARIOS.some((s) => s.answer === 'verify-elsewhere')).toBe(true);
  expect(new Set(BEC_SCENARIOS.map((s) => s.id)).size).toBe(6);
});

it('keeps email under 60% of Spot the Phish and mixes answers inside the chat channels', () => {
  const email = SCENARIOS.filter((s) => !s.chat && !s.guideSlug?.includes('qr'));
  expect(email.length / SCENARIOS.length).toBeLessThan(0.6);
  const chats = SCENARIOS.filter((s) => s.chat);
  for (const ch of ['sms', 'whatsapp', 'messenger', 'telegram'] as const) {
    const inCh = chats.filter((s) => s.chat?.channel === ch);
    expect(inCh.length, ch).toBeGreaterThanOrEqual(6);
    for (const a of ['legitimate', 'phishing', 'verify-elsewhere'] as const)
      expect(
        inCh.some((s) => s.answer === a),
        ch + ' has ' + a
      ).toBe(true);
  }
});

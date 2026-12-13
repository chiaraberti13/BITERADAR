import { describe, expect, it } from 'vitest';
import { INBOX_THREADS } from './phoneInbox';

describe('phone inbox benign threads (AN-20)', () => {
  it('has both benign threads with stable ids', () => {
    expect(INBOX_THREADS.map((t) => t.id)).toEqual(['bank', 'friend']);
  });

  it('every bilingual field is present and non-empty in IT and EN', () => {
    for (const t of INBOX_THREADS) {
      for (const field of [t.contact, t.sub, t.preview, t.note]) {
        expect(field.it.trim().length).toBeGreaterThan(0);
        expect(field.en.trim().length).toBeGreaterThan(0);
      }
      expect(t.messages.length).toBeGreaterThan(0);
      for (const m of t.messages) {
        expect(m.it.trim().length).toBeGreaterThan(0);
        expect(m.en.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it('is inert: no clickable http(s) links in benign content', () => {
    for (const t of INBOX_THREADS) {
      const all = [t.preview, t.note, ...t.messages].flatMap((b) => [b.it, b.en]).join(' ');
      expect(all).not.toMatch(/https?:\/\//i);
    }
  });

  it('uses only synthetic, non-clickable times', () => {
    for (const t of INBOX_THREADS) expect(t.time).toMatch(/^\d{2}:\d{2}$/);
  });
});

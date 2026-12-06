import { describe, expect, it } from 'vitest';
import { SOC_TICKETS } from './scenarios';
import {
  buildReport,
  initialState,
  reduce,
  replay,
  reportJson,
  reportMarkdown,
  scoreTicket,
  type SocAction
} from './engine';

const reduceClosed = (s: ReturnType<typeof replay>) =>
  reduce(s, { type: 'close', ticket: 'T-101', reason: 'benign-verified' });

const good102: SocAction[] = [
  { type: 'open', ticket: 'T-102' },
  { type: 'collect', ticket: 'T-102', evidence: 'e-102-a' },
  { type: 'collect', ticket: 'T-102', evidence: 'e-102-b' },
  { type: 'verify', ticket: 'T-102' },
  { type: 'classify', ticket: 'T-102', verdict: 'suspicious', confidence: 'high', gaps: false },
  { type: 'respond', ticket: 'T-102', action: 'block-domain' },
  { type: 'respond', ticket: 'T-102', action: 'purge-mail' },
  { type: 'escalate', ticket: 'T-102' },
  { type: 'close', ticket: 'T-102', reason: 'reported' }
];

describe('SOC triage engine', () => {
  it('uses only synthetic identities and keeps catalogs bilingual', () => {
    expect(SOC_TICKETS).toHaveLength(3);
    for (const t of SOC_TICKETS) {
      expect(t.from + t.replyTo + t.directory.contact).not.toMatch(/@(?!.*\.example)/);
      for (const text of [t.subject, t.body, t.priorityReason, t.debrief, t.directory.result])
        expect(text.it && text.en).toBeTruthy();
      for (const e of t.evidence) expect(e.observation.it && e.observation.en && e.limit.it && e.limit.en).toBeTruthy();
    }
  });

  it('applies only actions allowed in the current state', () => {
    let s = initialState();
    s = reduce(s, { type: 'collect', ticket: 'T-101', evidence: 'e-101-a' });
    expect(s.rejected).toBe(1);
    expect(s.tickets['T-101'].collected).toEqual([]);
    s = reduce(s, { type: 'open', ticket: 'T-101' });
    s = reduce(s, { type: 'close', ticket: 'T-101', reason: 'reported' });
    expect(s.tickets['T-101'].status).toBe('investigating');
    s = reduce(s, { type: 'collect', ticket: 'T-101', evidence: 'e-102-a' });
    expect(s.tickets['T-101'].collected).toEqual([]);
    expect(s.rejected).toBe(3);
  });

  it('replays deterministically', () => {
    expect(replay(good102)).toEqual(replay(good102));
    expect(replay(good102).timeline.map((x) => x.at)[0]).toBe('2026-12-06T09:01:00Z');
  });

  it('scores a correct path with a visible denominator and leaves non-applicable items unevaluated', () => {
    const s = replay(good102);
    const score = scoreTicket(SOC_TICKETS[1], s.tickets['T-102']);
    expect(score).toMatchObject({ earned: 5, max: 5 });
    expect(score.items.find((i) => i.id === 'gaps')?.points).toBeNull();
    const idle = scoreTicket(SOC_TICKETS[0], initialState().tickets['T-101']);
    expect(idle).toMatchObject({ earned: 0, max: 0 });
  });

  it('penalizes a wrong verdict and overconfidence on insufficient data', () => {
    const s = replay([
      { type: 'open', ticket: 'T-103' },
      { type: 'collect', ticket: 'T-103', evidence: 'e-103-a' },
      { type: 'classify', ticket: 'T-103', verdict: 'suspicious', confidence: 'high', gaps: false },
      { type: 'close', ticket: 'T-103', reason: 'reported' }
    ]);
    const score = scoreTicket(SOC_TICKETS[2], s.tickets['T-103']);
    expect(score.items.find((i) => i.id === 'verdict')?.points).toBe(0);
    expect(score.items.find((i) => i.id === 'calibration')?.points).toBe(0);
    expect(score.items.find((i) => i.id === 'gaps')?.points).toBe(0);
  });

  it('penalizes containment actions on a benign ticket', () => {
    const s = replay([
      { type: 'open', ticket: 'T-101' },
      { type: 'collect', ticket: 'T-101', evidence: 'e-101-a' },
      { type: 'classify', ticket: 'T-101', verdict: 'benign', confidence: 'medium', gaps: false },
      { type: 'respond', ticket: 'T-101', action: 'block-domain' },
      { type: 'respond', ticket: 'T-101', action: 'block-domain' }
    ]);
    expect(s.tickets['T-101'].responses).toEqual(['block-domain']);
    expect(s.rejected).toBe(1);
    const closed = reduceClosed(s);
    expect(scoreTicket(SOC_TICKETS[0], closed.tickets['T-101']).items.find((i) => i.id === 'response')?.points).toBe(0);
  });

  it('exports a redacted, schema-tagged report with defanged IOCs and no free text', () => {
    const s = replay(good102);
    const json = JSON.parse(reportJson(s, 'T-102', 'en'));
    expect(json).toMatchObject({ schema: 'biteradar.soc-ticket.v2', iocs: ['vend0r-pay[.]example'], status: 'closed' });
    expect(JSON.stringify(json)).not.toMatch(/https?:|@/);
    expect(buildReport(s, 'T-102', 'it').evidence[0].observation).toMatch(/Reply-To/);
    expect(reportMarkdown(s, 'T-102', 'en')).toContain('vend0r-pay[.]example');
    expect(() => buildReport(s, 'X', 'en')).toThrow();
  });
});

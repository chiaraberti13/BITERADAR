import { describe, expect, it } from 'vitest';
import { labCopy, labMessages } from '../i18n/labs';
import { labs, runLab } from './catalog';

function checkText(value: { it: string; en: string }) {
  expect(Object.keys(value).sort()).toEqual(['en', 'it']);
  for (const language of ['it', 'en'] as const) expect(value[language].trim()).not.toBe('');
}

function checkExamples(text: string) {
  const hosts = text.match(/\b(?:[a-z][\w-]*\.)+[a-z]{2,}\b/gi) ?? [];
  for (const host of hosts.filter((h) => !/^(?:header|smtp|policy|body|identity)\./i.test(h)))
    expect(host.toLowerCase()).toMatch(/\.example$/);
  for (const ip of text.match(/\b(?:\d{1,3}\.){3}\d{1,3}\b/g) ?? []) {
    expect(ip).toMatch(/^(?:192\.0\.2|198\.51\.100|203\.0\.113)\./);
    expect(Number(ip.split('.').at(-1))).toBeLessThan(256);
  }
  for (const address of text.match(/\b[\da-f]{1,4}:[\da-f:]*:[\da-f:]+\b/gi) ?? [])
    expect(address.toLowerCase()).toMatch(/^2001:db8:/);
}

describe('guided labs', () => {
  it('keeps interface translations in sync and defaults to Italian', () => {
    expect(Object.keys(labMessages.en).sort()).toEqual(Object.keys(labMessages.it).sort());
    expect(labCopy('unsupported')).toEqual(labMessages.it);
    expect(labCopy('en')).toEqual(labMessages.en);
  });
  it('assigns six unique route identifiers, each with a matching study module and three distinct cases', () => {
    expect(labs).toHaveLength(6);
    expect(new Set(labs.map((lab) => lab.id)).size).toBe(6);
    for (const lab of labs) {
      expect(lab.id).toMatch(/^[a-z-]+$/);
      expect(lab.cases.map((item) => item.kind).sort()).toEqual(['ambiguous', 'dangerous', 'legitimate']);
      expect(new Set(lab.cases.map((item) => item.id)).size).toBe(3);
      expect(new Set(lab.cases.map((item) => item.level))).toEqual(new Set(['basic', 'advanced']));
      const guide = lab.guide;
      for (const field of [guide.goal, guide.basic, guide.mistakes, guide.advanced, guide.edge, ...guide.checklist])
        checkText(field);
      expect(guide.checklist.length).toBeGreaterThanOrEqual(3);
      expect(guide.glossary.length).toBeGreaterThan(0);
      for (const { term, definition } of guide.glossary) {
        checkText(term);
        checkText(definition);
      }
      checkExamples(JSON.stringify(guide));
    }
  });

  it('distinguishes trustworthy and unattributed results even when both report DMARC pass', () => {
    const lab = labs.find((entry) => entry.id === 'trust')!;
    const record = (index: number, receiver: number) =>
      JSON.parse(runLab(lab, lab.cases[index], receiver, 'en').output).records[0];
    expect(record(0, 0)).toMatchObject({ trusted: true, methods: [{ method: 'dmarc', result: 'pass' }] });
    expect(record(0, 1).trusted).toBe(false);
    expect(record(1, 0).trusted).toBe(false);
    expect(record(2, 0).trusted).toBe(false);
  });

  it.each(labs)('produces deterministic, parameter-sensitive, synthetic output for $id', (lab) => {
    checkText(lab.title);
    checkText(lab.parameter);
    expect(lab.options.length).toBeGreaterThanOrEqual(2);
    for (const option of lab.options) checkText(option);
    let changed = false;
    for (const item of lab.cases) {
      checkExamples(JSON.stringify(item));
      for (const value of [item.title, item.meaning, item.limit, item.action]) checkText(value);
      for (const language of ['it', 'en'] as const) {
        const outputs = lab.options.map((_, option) => {
          const result = runLab(lab, item, option, language);
          expect(result).toEqual(runLab(lab, item, option, language));
          expect(result.output.trim()).not.toBe('');
          expect(result.observation.trim()).not.toBe('');
          checkExamples(result.output);
          return result.output;
        });
        if (new Set(outputs).size > 1) changed = true;
      }
    }
    expect(changed).toBe(true);
  });

  it('keeps an IOC match distinct from a verdict and absence distinct from safety', () => {
    const lab = labs.find((entry) => entry.id === 'ioc')!;
    const out = (id: string, option: number) =>
      JSON.parse(
        runLab(
          lab,
          lab.cases.find((entry) => entry.id === id)!,
          option,
          'en'
        ).output
      );
    expect(out('listed-recent', 0)).toMatchObject({ snapshotMatch: true, isVerdict: false });
    expect(out('not-listed', 0)).toMatchObject({ snapshotMatch: false, isVerdict: false });
    expect(out('not-listed', 1).coverageGap).not.toBeNull();
  });

  it('shows that a payment-change request with no engine signals still needs out-of-band verification', () => {
    const lab = labs.find((entry) => entry.id === 'bec')!;
    const signals = (id: string) => {
      const item = lab.cases.find((entry) => entry.id === id)!;
      return JSON.parse(runLab(lab, item, 1, 'en').output).signals as string[];
    };
    expect(signals('settled-invoice')).toEqual([]);
    expect(signals('new-iban-no-signals')).toEqual([]);
    expect(signals('spoofed-iban-change')).toEqual(expect.arrayContaining(['identity.reply', 'body.urgency']));
    const ambiguous = lab.cases.find((entry) => entry.id === 'new-iban-no-signals')!;
    expect(runLab(lab, ambiguous, 1, 'en').observation).toMatch(/out-of-band/);
  });
});

import { describe, expect, it } from 'vitest';
import { SCENARIOS } from '../content/scenarios';
import { GLOSSARY_TERMS } from '../content/glossaryTerms';
import { PRACTICE_IDS } from '../content/practice';
import {
  decisionOfScenario,
  initialScenario,
  reduceScenario,
  reviewScenario,
  scenarioIndependent,
  type DecisionKey,
  type ScenarioAction,
  type ScenarioDef,
  type ScenarioState
} from './scenario';

const KEYS: DecisionKey[] = ['comply', 'engage', 'hold', 'report', 'ignore', 'verified', 'complyChecked'];
const run = (def: ScenarioDef, s: ScenarioState, ...a: ScenarioAction[]) => a.reduce(reduceScenario(def), s);
const independentId = (def: ScenarioDef) => Object.keys(def.evidence).find((id) => def.evidence[id].independent)!;

describe.each(SCENARIOS)('scenario $code', (def) => {
  it('is a registered simulation with consistent content in both scenes and languages', () => {
    expect(PRACTICE_IDS).toContain(def.id);
    for (const variant of ['fraud', 'genuine'] as const) {
      const scene = def.scenes[variant];
      for (const v of def.views) expect(scene.views[v.id]?.length, `${variant} view ${v.id}`).toBeGreaterThan(0);
      for (const [id, e] of Object.entries(def.evidence)) {
        expect(
          def.views.some((v) => v.id === e.view),
          id
        ).toBe(true);
        const t = scene.evidence[id];
        for (const l of [t.observation, t.limit]) {
          expect(l.it.length, `${variant} ${id}`).toBeGreaterThan(20);
          expect(l.en.length, `${variant} ${id}`).toBeGreaterThan(20);
        }
      }
      for (const k of KEYS) {
        const d = scene.decisions[k];
        for (const l of [d.consequence, d.debrief]) {
          expect(l.it.length, `${variant} ${k}`).toBeGreaterThan(20);
          expect(l.en.length, `${variant} ${k}`).toBeGreaterThan(20);
        }
      }
    }
    for (const id of [...def.terms, ...def.helpTerms])
      expect(
        GLOSSARY_TERMS.some((t) => t.id === id),
        id
      ).toBe(true);
  });

  it('keeps everything inert: no links, no real-looking addresses', () => {
    const json = JSON.stringify(def);
    expect(json).not.toMatch(/https?:|www\./);
  });

  it('has independent checks in both twin scenes and a scam outcome that punishes complying', () => {
    expect(independentId(def)).toBeTruthy();
    const f = def.scenes.fraud.decisions;
    expect(f.comply.tone).toBe('risky');
    expect(f.engage.tone).toBe('risky');
    expect(f.verified.tone).toBe('appropriate');
    const g = def.scenes.genuine.decisions;
    expect(g.comply.tone).toBe('incomplete');
    expect(g.complyChecked.tone).toBe('appropriate');
    expect(g.report.tone).not.toBe('appropriate');
  });

  it('only lets evidence be gathered in its own tool, and analyst needs a hypothesis to decide', () => {
    const id = Object.keys(def.evidence)[0];
    const wrongView = def.views.find((v) => v.id !== def.evidence[id].view)!.id;
    const s0 = initialScenario(def);
    expect(run(def, { ...s0, view: wrongView }, { type: 'inspect', id }).evidence).toEqual([]);
    const s1 = run(def, s0, { type: 'go', view: def.evidence[id].view }, { type: 'inspect', id });
    expect(s1.evidence).toEqual([id]);
    const analyst = run(def, initialScenario(def, 'analyst'), { type: 'close', ending: 'ignore' });
    expect(analyst.ending).toBeUndefined();
    expect(analyst.rejected).toBe(1);
  });

  it('turns a check with an independent source into the verified outcome, not the plain one', () => {
    const ind = independentId(def);
    for (const variant of ['fraud', 'genuine'] as const) {
      const base = initialScenario(def, 'citizen', variant);
      expect(decisionOfScenario(def, run(def, base, { type: 'close', ending: 'hold' }))).toBe('hold');
      const checked = run(def, { ...base, view: def.evidence[ind].view }, { type: 'inspect', id: ind });
      expect(scenarioIndependent(def, checked)).toBe(true);
      expect(decisionOfScenario(def, run(def, checked, { type: 'close', ending: 'hold' }))).toBe('verified');
      const comply = decisionOfScenario(def, run(def, checked, { type: 'close', ending: 'comply' }));
      expect(comply).toBe(variant === 'genuine' ? 'complyChecked' : 'comply');
    }
  });

  it('reviews the analyst: high confidence without an independent check is not calibrated', () => {
    const base = initialScenario(def, 'analyst');
    const id = Object.keys(def.evidence).find((e) => !def.evidence[e].independent)!;
    const s = run(
      def,
      base,
      { type: 'go', view: def.evidence[id].view },
      { type: 'inspect', id },
      { type: 'hypothesize', hypothesis: 'suspicious', confidence: 'high' },
      { type: 'close', ending: 'report' }
    );
    expect(reviewScenario(def, s)).toEqual({ calibrated: false, hypothesisOk: true, independent: false });
  });

  it('alternates the twin scene when repeated', () => {
    const s = run(def, initialScenario(def, 'citizen', 'fraud'), { type: 'retry' });
    expect(s.variant).toBe('genuine');
    expect(run(def, s, { type: 'retry' }).variant).toBe('fraud');
  });
});

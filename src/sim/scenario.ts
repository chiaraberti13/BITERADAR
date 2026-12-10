import type { Localized } from '../types';
import type { PracticeId } from '../content/practice';
import type { Confidence, Hypothesis, SimMode, Tone } from './br001';
import type { SceneVariant } from './variant';

/**
 * Data-driven engine for the tool-based scenes added after BR-012 (BR-013…). A scenario declares its tools
 * (views), the evidence each tool can yield, the available decisions and, for each twin (scam / genuine),
 * what the person sees and what each decision leads to. Everything is invented and inert.
 */
export type { Confidence, Hypothesis, SimMode, Tone };
export type EndingId = 'comply' | 'engage' | 'hold' | 'report' | 'ignore';
/** `verified`: stopped and checked with a source the sender does not control; `complyChecked`: acted after checking. */
export type DecisionKey = EndingId | 'verified' | 'complyChecked';
export type DecisionText = { tone: Tone; consequence: Localized; debrief: Localized };

export interface Line {
  from?: Localized;
  text: Localized;
}
export interface EvidenceDef {
  view: string;
  /** Label of the button that gathers this evidence. */
  label: Localized;
  title: Localized;
  /** A check with a source the sender does not control. */
  independent?: boolean;
  analystOnly?: boolean;
}
export interface SceneData {
  views: Record<string, Line[]>;
  evidence: Record<string, { observation: Localized; limit: Localized }>;
  decisions: Record<DecisionKey, DecisionText>;
}
export interface ScenarioDef {
  id: PracticeId;
  code: string;
  title: Localized;
  tools: Localized;
  intro: Localized;
  analystNote: Localized;
  concepts: Localized;
  frame: string;
  views: { id: string; label: Localized; heading: Localized }[];
  evidence: Record<string, EvidenceDef>;
  endings: Record<EndingId, Localized>;
  terms: string[];
  helpTerms: string[];
  independentLabel: { yes: [string, string]; no: [string, string] };
  scenes: Record<SceneVariant, SceneData>;
}

export interface ScenarioState {
  mode: SimMode;
  variant: SceneVariant;
  view: string;
  evidence: string[];
  hypothesis?: Hypothesis;
  confidence?: Confidence;
  ending?: EndingId;
  rejected: number;
}

export type ScenarioAction =
  | { type: 'mode'; mode: SimMode }
  | { type: 'go'; view: string }
  | { type: 'inspect'; id: string }
  | { type: 'close'; ending: EndingId }
  | { type: 'hypothesize'; hypothesis: Hypothesis; confidence: Confidence }
  | { type: 'retry' };

export const initialScenario = (
  def: ScenarioDef,
  mode: SimMode = 'citizen',
  variant: SceneVariant = 'fraud'
): ScenarioState => ({ mode, variant, view: def.views[0].id, evidence: [], rejected: 0 });

export const canCloseScenario = (s: ScenarioState) => !s.ending && (s.mode === 'citizen' || s.hypothesis !== undefined);
export const scenarioIndependent = (def: ScenarioDef, s: ScenarioState) =>
  s.evidence.some((id) => def.evidence[id]?.independent);

export function reduceScenario(def: ScenarioDef) {
  return (s: ScenarioState, a: ScenarioAction): ScenarioState => {
    const reject = { ...s, rejected: s.rejected + 1 };
    if (a.type === 'mode') return initialScenario(def, a.mode, s.variant);
    // "Repeat" alternates the twin scene so the answer cannot be memorised.
    if (a.type === 'retry') return initialScenario(def, s.mode, s.variant === 'fraud' ? 'genuine' : 'fraud');
    if (s.ending) return reject;
    switch (a.type) {
      case 'go':
        return def.views.some((v) => v.id === a.view) ? { ...s, view: a.view } : reject;
      case 'inspect': {
        const e = def.evidence[a.id];
        if (!e || e.view !== s.view || (e.analystOnly && s.mode !== 'analyst')) return reject;
        return s.evidence.includes(a.id) ? s : { ...s, evidence: [...s.evidence, a.id] };
      }
      case 'close':
        return canCloseScenario(s) ? { ...s, ending: a.ending } : reject;
      case 'hypothesize':
        return s.mode === 'analyst' && s.evidence.length > 0
          ? { ...s, hypothesis: a.hypothesis, confidence: a.confidence }
          : reject;
    }
  };
}

export function decisionOfScenario(def: ScenarioDef, s: ScenarioState): DecisionKey | null {
  if (!s.ending) return null;
  const independent = scenarioIndependent(def, s);
  if ((s.ending === 'hold' || s.ending === 'report') && independent) return 'verified';
  if (s.ending === 'comply' && independent && s.variant === 'genuine') return 'complyChecked';
  return s.ending;
}

export function reviewScenario(def: ScenarioDef, s: ScenarioState) {
  if (s.mode !== 'analyst' || !s.ending) return null;
  const independent = scenarioIndependent(def, s);
  return {
    calibrated: s.confidence !== 'high' || independent,
    hypothesisOk:
      s.variant === 'genuine'
        ? s.hypothesis === 'legitimate' || s.hypothesis === 'insufficient'
        : s.hypothesis === 'suspicious' || s.hypothesis === 'insufficient',
    independent
  };
}

/** Shorthand for the content files. */
export const decision = (
  tone: Tone,
  itConsequence: string,
  enConsequence: string,
  itDebrief: string,
  enDebrief: string
): DecisionText => ({
  tone,
  consequence: { it: itConsequence, en: enConsequence },
  debrief: { it: itDebrief, en: enDebrief }
});

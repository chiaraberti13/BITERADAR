import type { Confidence, Hypothesis, SimMode } from './br001';
import type { SceneVariant } from './variant';

/**
 * Shared core of the interactive scenes (AN-23). The scenes of BR-009, BR-010, BR-011 … used to carry copies of
 * the same reducer: mode switch, "repeat" alternating the twin scene, rejected actions once closed, evidence
 * gathered in a view, hypothesis only in analyst mode, and the closing decision gated on the analyst's
 * hypothesis. A scene now declares its rules as data; only what is truly specific (a link preview sheet, say)
 * stays in its own `extra` handler.
 */
export interface SceneState<View extends string, Evidence extends string, Ending extends string> {
  mode: SimMode;
  variant: SceneVariant;
  view: View;
  evidence: Evidence[];
  hypothesis?: Hypothesis;
  confidence?: Confidence;
  ending?: Ending;
  rejected: number;
}

/** Gathering one piece of evidence: only in `view`, optionally after another one, optionally analyst only. */
export interface InspectRule<View extends string, Evidence extends string> {
  kind: 'inspect';
  view: View;
  evidence: Evidence;
  requires?: Evidence;
  analystOnly?: boolean;
}
/** Closing the matter: only in `view`, optionally after some evidence; `gated` needs the analyst's hypothesis. */
export interface EndRule<View extends string, Evidence extends string, Ending extends string> {
  kind: 'end';
  ending: Ending;
  view: View;
  requires?: Evidence;
  gated?: boolean;
}
export type Rule<View extends string, Evidence extends string, Ending extends string> =
  InspectRule<View, Evidence> | EndRule<View, Evidence, Ending>;

export type CoreAction<View extends string> =
  | { type: 'mode'; mode: SimMode }
  | { type: 'go'; view: View }
  | { type: 'hypothesize'; hypothesis: Hypothesis; confidence: Confidence }
  | { type: 'retry' };

export const baseScene = <View extends string>(mode: SimMode, variant: SceneVariant, view: View) => ({
  mode,
  variant,
  view,
  evidence: [] as never[],
  rejected: 0
});

/** Analysts must state a hypothesis before closing; citizens close freely. */
export const hypothesisReady = (s: { mode: SimMode; hypothesis?: Hypothesis }) =>
  s.mode === 'citizen' || s.hypothesis !== undefined;

export function createSceneReducer<
  View extends string,
  Evidence extends string,
  Ending extends string,
  S extends SceneState<View, Evidence, Ending>,
  A extends { type: string }
>(config: {
  initial: (mode: SimMode, variant: SceneVariant) => S;
  rules: Record<string, Rule<View, Evidence, Ending>>;
  /** Extra state reset when changing view (e.g. a closed preview sheet). */
  onGo?: (s: S) => S;
  /** Scene-specific actions: return `undefined` to say "not mine". */
  extra?: (s: S, a: A, reject: S) => S | undefined;
}) {
  return (s: S, a: A | CoreAction<View>): S => {
    const reject = { ...s, rejected: s.rejected + 1 };
    const act = a as CoreAction<View> | A;
    if (act.type === 'mode') return config.initial((act as { mode: SimMode }).mode, s.variant);
    // "Repeat" alternates the twin scene so the answer cannot be memorised.
    if (act.type === 'retry') return config.initial(s.mode, s.variant === 'fraud' ? 'genuine' : 'fraud');
    if (s.ending) return reject;
    if (act.type === 'go') {
      const next = { ...s, view: (act as { view: View }).view };
      return config.onGo ? config.onGo(next) : next;
    }
    if (act.type === 'hypothesize') {
      const h = act as { hypothesis: Hypothesis; confidence: Confidence };
      return s.mode === 'analyst' && s.evidence.length > 0
        ? { ...s, hypothesis: h.hypothesis, confidence: h.confidence }
        : reject;
    }
    const rule = config.rules[act.type];
    if (rule) {
      if (s.view !== rule.view || (rule.requires && !s.evidence.includes(rule.requires))) return reject;
      if (rule.kind === 'inspect') {
        if (rule.analystOnly && s.mode !== 'analyst') return reject;
        return s.evidence.includes(rule.evidence) ? s : { ...s, evidence: [...s.evidence, rule.evidence] };
      }
      return !rule.gated || hypothesisReady(s) ? { ...s, ending: rule.ending } : reject;
    }
    return config.extra?.(s, act as A, reject) ?? reject;
  };
}

/** Analyst review shared by the scenes: confidence calibration, hypothesis stays a hypothesis, independent check. */
export function reviewScene(
  s: { mode: SimMode; variant: SceneVariant; hypothesis?: Hypothesis; confidence?: Confidence; ending?: string },
  independent: boolean
) {
  if (s.mode !== 'analyst' || !s.ending) return null;
  return {
    calibrated: s.confidence !== 'high' || independent,
    hypothesisOk:
      s.variant === 'genuine'
        ? s.hypothesis === 'legitimate' || s.hypothesis === 'insufficient'
        : s.hypothesis === 'suspicious' || s.hypothesis === 'insufficient',
    independent
  };
}

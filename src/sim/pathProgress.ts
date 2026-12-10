import type { ExerciseId } from '../assessment/ids';
import { SCENE_STAGE, STAGES, type LearningPath, type Stage } from '../content/paths';
import type { PracticeId } from '../content/practice';

export interface StageProgress {
  stage: Stage;
  total: number;
  tried: number;
}

export interface PathProgress {
  stages: StageProgress[];
  /** Highest stage completed with every lower stage of the path completed too; undefined until the first one is. */
  reached: Stage | undefined;
  synthesisTotal: number;
  synthesisAnswered: number;
  /** Answered correctly on the first attempt. */
  synthesisAlone: number;
}

/** Progress of one path from what the device stores; nothing is inferred beyond "tried" and "first attempt". */
export function pathProgress(
  path: LearningPath,
  practice: Partial<Record<PracticeId, unknown>>,
  assessment: Partial<Record<ExerciseId, { first: boolean } | undefined>>
): PathProgress {
  const stages = STAGES.map((stage) => {
    const scenes = path.scenes.filter((s) => SCENE_STAGE[s] === stage);
    return { stage, total: scenes.length, tried: scenes.filter((s) => practice[s]).length };
  }).filter((s) => s.total > 0);
  let reached: Stage | undefined;
  for (const s of stages) {
    if (s.tried < s.total) break;
    reached = s.stage;
  }
  const answered = path.synthesis.filter((id) => assessment[id]);
  return {
    stages,
    reached,
    synthesisTotal: path.synthesis.length,
    synthesisAnswered: answered.length,
    synthesisAlone: answered.filter((id) => assessment[id]?.first).length
  };
}

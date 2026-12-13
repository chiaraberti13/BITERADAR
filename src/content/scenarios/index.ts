import type { ScenarioDef } from '../../sim/scenario';
import { BR013 } from './br013';
import { BR014 } from './br014';
import { BR015 } from './br015';
import { BR016 } from './br016';
import { BR018 } from './br018';

/** Data-driven scenes, played by `ScenarioSim`. */
export const SCENARIOS: ScenarioDef[] = [BR013, BR014, BR015, BR016, BR018];
export const scenarioById = (id: string | undefined) => SCENARIOS.find((d) => d.id === id);

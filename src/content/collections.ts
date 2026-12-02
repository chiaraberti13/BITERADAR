import type { Scenario } from './dailyChallenge';
import type { Localized } from '../types';
function validLocalized(v: unknown, maxLen = 4000): boolean {
  if (!v || typeof v !== 'object') return false;
  const row = v as Record<string, unknown>;
  return ['it', 'en'].every((l) => typeof row[l] === 'string' && row[l].length > 0 && row[l].length <= maxLen);
}

function validClues(c: unknown): boolean {
  if (c === undefined) return true;
  if (!c || typeof c !== 'object') return false;
  const row = c as Record<string, unknown>;
  return (
    typeof row.from === 'string' &&
    row.from.length > 0 &&
    row.from.length <= 512 &&
    typeof row.auth === 'string' &&
    row.auth.length > 0 &&
    row.auth.length <= 512 &&
    ['replyTo', 'returnPath', 'link', 'attachment'].every(
      (k) => row[k] === undefined || (typeof row[k] === 'string' && (row[k] as string).length <= 512)
    ) &&
    validLocalized(row.context, 1000)
  );
}

export function validScenario(s: unknown): s is Scenario {
  if (!s || typeof s !== 'object') return false;
  const row = s as Record<string, unknown>;
  return (
    typeof row.id === 'string' &&
    row.id.length > 0 &&
    row.id.length <= 64 &&
    [1, 2, 3].includes(Number(row.level)) &&
    typeof row.level === 'number' &&
    ['legitimate', 'phishing', 'verify-elsewhere'].includes(String(row.answer)) &&
    (row.safeActionChoice === undefined ||
      row.safeActionChoice === 'proceed' ||
      row.safeActionChoice === 'report' ||
      row.safeActionChoice === 'verify') &&
    (row.guideSlug === undefined || (typeof row.guideSlug === 'string' && row.guideSlug.length <= 128)) &&
    (row.reassess === undefined || validLocalized(row.reassess)) &&
    validClues(row.clues) &&
    ['title', 'observed', 'whyItMatters', 'safeAction', 'whatYouCannotConclude'].every((k) => validLocalized(row[k]))
  );
}

export function validSet(data: unknown): data is Scenario[] {
  return (
    Array.isArray(data) &&
    data.length > 0 &&
    data.length <= 80 &&
    data.every(validScenario) &&
    new Set(data.map((s) => s.id)).size === data.length
  );
}
export interface Collection {
  title: Localized;
  scenarios: Scenario[];
}
export const collections = Object.values(
  import.meta.glob<Collection>('../../community/sets/*.json', { eager: true, import: 'default' })
);

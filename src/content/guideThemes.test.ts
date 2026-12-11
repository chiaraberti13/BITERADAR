import { expect, it } from 'vitest';
import { GUIDE_THEMES } from './guideThemes';
import guides from './guides.json';

it('puts every guide in exactly one theme, with bilingual titles', () => {
  const slugs = GUIDE_THEMES.flatMap((t) => t.slugs);
  expect(new Set(slugs).size).toBe(slugs.length);
  expect([...slugs].sort()).toEqual((guides as { slug: string }[]).map((g) => g.slug).sort());
  for (const t of GUIDE_THEMES) expect(t.title.it && t.title.en && t.lead.it && t.lead.en).toBeTruthy();
});

import { expect, it } from 'vitest';
import guides from './guides.json';
import { GUIDE_TITLES } from './guideTitles';

it('GUIDE_TITLES matches the guide corpus exactly', () => {
  expect(Object.keys(GUIDE_TITLES).sort()).toEqual(guides.map((g) => g.slug).sort());
  for (const g of guides) expect(GUIDE_TITLES[g.slug]).toEqual({ it: g.title.it, en: g.title.en });
});

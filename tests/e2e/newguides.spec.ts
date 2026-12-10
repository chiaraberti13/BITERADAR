import { expect, test } from './fixtures';
import { audit } from './helpers';

// AN-29: the three guides that teach the everyday and SOC vocabulary (and the glossary terms that point to them).
const guides: [string, string, string][] = [
  ['malware-and-device-hygiene', 'Virus, trojan, spyware', 'Trojan'],
  ['blackmail-money-mules-and-identity-theft', 'Ricatti online, prestanome', 'Sextortion'],
  ['from-alert-to-incident-soc-cases', 'Dal segnale all’incidente', 'Escalation']
];

for (const [slug, title, term] of guides) {
  test(`guide ${slug}: renders, passes axe at 390 px and its terms link back`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto(`/#guide/${slug}`);
    await expect(page.getByRole('heading', { level: 1 })).toContainText(title);
    await expect(page.locator('.guide-example').first()).toBeVisible();
    expect((await audit(page)).violations).toEqual([]);
    await page.goto('/#glossary');
    await page.getByLabel('Cerca un termine').fill(term);
    await expect(page.getByRole('link', { name: new RegExp(title.split(',')[0]!) }).first()).toBeVisible();
  });
}

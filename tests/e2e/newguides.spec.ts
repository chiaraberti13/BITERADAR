import { expect, test } from './fixtures';
import { audit } from './helpers';

// AN-29: the three guides that teach the everyday and SOC vocabulary (and the glossary terms that point to them).
const guides: [string, string, string][] = [
  ['malware-and-device-hygiene', 'Virus, trojan, spyware', 'Trojan'],
  ['blackmail-money-mules-and-identity-theft', 'Ricatti online, prestanome', 'Sextortion'],
  ['from-alert-to-incident-soc-cases', 'Dal segnale all’incidente', 'Escalation'],
  ['reconstructing-a-mail-incident', 'Ricostruire un incidente di posta', 'Catena di custodia']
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

test('glossary basic terms show a plain sentence, the technical text and an everyday example (AN-33)', async ({
  page
}) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto('/#glossary/phishing');
  const entry = page.locator('#term-phishing');
  await expect(entry).toContainText('Un messaggio che finge di venire da qualcuno di cui ti fidi');
  await expect(entry).toContainText('In termini tecnici:');
  await expect(entry).toContainText('Un esempio:');
  // Advanced terms keep the technical definition only.
  await page.goto('/#glossary/dkim');
  await expect(page.locator('#term-dkim')).not.toContainText('Un esempio:');
  expect((await audit(page)).violations).toEqual([]);
  await page.getByRole('button', { name: 'EN' }).first().click();
  await page.goto('/#glossary/phishing');
  await expect(page.locator('#term-phishing')).toContainText('In technical terms:');
});

import { expect, test } from './fixtures';
import { audit } from './helpers';

const watchNetwork = (page: import('@playwright/test').Page) => {
  const external: string[] = [];
  page.on('request', (r) => {
    if (!/^(http:\/\/127\.0\.0\.1|data:|blob:)/.test(r.url())) external.push(r.url());
  });
  return external;
};

test('QR in an email BR-007: image code, sender details, risky open, IT intranet, report, analyst, EN, no network, axe', async ({
  page
}) => {
  const external = watchNetwork(page);
  await page.setViewportSize({ width: 1100, height: 1100 });
  await page.goto('/#sim/br-007');
  await expect(page.locator('.mm-ribbon')).toContainText('BR-007');
  const scene = page.getByRole('group', { name: 'Scena simulata' });
  const result = page.getByRole('status').last();
  // The message looks credible and offers no link: only an image code.
  await expect(scene).toContainText('Codice QR di rinnovo (immagine)');
  // Risky: scan with the work phone and open the previewed address.
  await scene.getByRole('button', { name: 'Telefono aziendale' }).click();
  await scene.getByRole('button', { name: 'Inquadra il codice dello schermo' }).click();
  await expect(scene).toContainText('northwind-demo-mfa-rinnovo.example');
  await scene.getByRole('button', { name: 'Apri il collegamento' }).click();
  await expect(result).toContainText('potenzialmente rischiosa');
  // "Repeat" alternates the twin scene: a genuine IT campaign whose code leads to the official portal.
  await page.getByRole('button', { name: 'Ripeti simulazione' }).click();
  await scene.getByRole('button', { name: 'Telefono aziendale' }).click();
  await scene.getByRole('button', { name: 'Inquadra il codice dello schermo' }).click();
  await expect(scene).toContainText('accesso.northwind-demo.example/mfa');
  await scene.getByRole('button', { name: 'Apri il collegamento' }).click();
  await expect(result).toContainText('Decisione appropriata');
  expect((await audit(page)).violations).toEqual([]);
  // Fraud scene again: check on the official portal after reading the IT rule.
  await page.getByRole('button', { name: 'Ripeti simulazione' }).click();
  await scene.getByRole('button', { name: 'Intranet IT' }).click();
  await scene.getByRole('button', { name: 'Leggi gli avvisi dell’IT' }).click();
  await expect(scene).toContainText('Non chiederemo mai di inquadrare codici QR');
  await scene.getByRole('button', { name: 'Controlla la verifica dal portale ufficiale' }).click();
  await expect(result).toContainText('Decisione appropriata');
  // Genuine scene: deleting a message that IT requested is prudent but incomplete.
  await page.getByRole('button', { name: 'Ripeti simulazione' }).click();
  await scene.getByRole('button', { name: 'Elimina l’email' }).click();
  await expect(result).toContainText('prudente, ma incompleta');
  // Fraud scene: report without observing is incomplete.
  await page.getByRole('button', { name: 'Ripeti simulazione' }).click();
  await scene.getByRole('button', { name: 'Segnala phishing' }).click();
  await expect(result).toContainText('prudente, ma incompleta');
  // Genuine scene: even after reading the sender, reporting an IT campaign is incomplete.
  await page.getByRole('button', { name: 'Ripeti simulazione' }).click();
  await scene.getByRole('button', { name: 'Dettagli del mittente' }).click();
  await expect(scene).toContainText('il dominio dell’azienda');
  await scene.getByRole('button', { name: 'Segnala phishing' }).click();
  await expect(result).toContainText('prudente, ma incompleta');
  // AN-30: the word "phishing" in the outcome explains itself on demand, by keyboard too.
  const word = result.getByRole('button', { name: 'phishing' });
  await expect(word).toHaveAttribute('aria-expanded', 'false');
  await word.focus();
  await page.keyboard.press('Enter');
  await expect(word).toHaveAttribute('aria-expanded', 'true');
  await expect(result.getByRole('note')).toContainText(/phishing/i);
  await expect(result.getByRole('link', { name: 'Apri nel glossario' })).toHaveAttribute('href', '#glossary/phishing');
  expect((await audit(page)).violations).toEqual([]);
  await page.keyboard.press('Escape');
  await expect(word).toHaveAttribute('aria-expanded', 'false');
  await expect(result.getByRole('note')).toHaveCount(0);
  // Fraud scene: after observing the sender, reporting is appropriate.
  await page.getByRole('button', { name: 'Ripeti simulazione' }).click();
  await scene.getByRole('button', { name: 'Dettagli del mittente' }).click();
  await expect(scene).toContainText('SPF, DKIM e DMARC');
  await scene.getByRole('button', { name: 'Segnala phishing' }).click();
  await expect(result).toContainText('Decisione appropriata');
  // Close one genuine scene to come back to the fraud scene for the analyst part.
  await page.getByRole('button', { name: 'Ripeti simulazione' }).click();
  await scene.getByRole('button', { name: 'Elimina l’email' }).click();
  await page.getByRole('button', { name: 'Ripeti simulazione' }).click();
  // Analyst: domain age only after the scan; hypothesis gate; independent check missing.
  await page.getByRole('button', { name: 'Guarda come un analista' }).click();
  await scene.getByRole('button', { name: 'Telefono aziendale' }).click();
  await scene.getByRole('button', { name: 'Inquadra il codice dello schermo' }).click();
  await scene.getByRole('button', { name: 'Età dominio' }).click();
  await expect(scene).toContainText('registrato 2 giorni fa');
  await scene.getByRole('button', { name: 'Annulla' }).click();
  await scene.getByRole('button', { name: 'Posta' }).click();
  await expect(scene.getByRole('button', { name: 'Segnala phishing' })).toBeDisabled();
  await page.getByRole('button', { name: 'Registra l’ipotesi' }).click();
  await scene.getByRole('button', { name: 'Segnala phishing' }).click();
  await expect(page.getByText('Manca il confronto con la regola ufficiale dell’IT')).toBeVisible();
  await page.getByRole('button', { name: 'EN' }).first().click();
  await expect(page.getByRole('button', { name: 'Repeat simulation' })).toBeVisible();
  expect(external).toEqual([]);
});

import { expect, test } from '@playwright/test';

test('guide practice reveals the local solution on demand in both languages', async ({ page }) => {
  await page.goto('/#guide');
  await page.getByRole('button', { name: /^Base/ }).click();
  await page.getByRole('link', { name: /Come leggere gli header originali/ }).click();
  const beginner = page.getByRole('region', { name: 'Caso pratico' });
  await expect(beginner).toBeVisible();
  const beginnerSolution = beginner.getByText(/^Chiedi il file originale/);
  await expect(beginnerSolution).toBeHidden();
  await beginner.getByText('Confronta la tua risposta').press('Enter');
  await expect(beginnerSolution).toBeVisible();

  await page.goto('/#guide/authentication');
  await page.getByRole('button', { name: 'Switch to English' }).click();
  const advanced = page.getByRole('region', { name: 'Practice case' });
  const advancedSolution = advanced.getByText(/^No\. DMARC requires/);
  await expect(advancedSolution).toBeHidden();
  await advanced.getByText('Compare your answer').press('Enter');
  await expect(advancedSolution).toBeVisible();

  await page.goto('/learn/en/authentication/');
  const staticSolution = page.getByText(/^No\. DMARC requires/);
  await expect(staticSolution).toBeHidden();
  await page.getByText('Compare your answer').press('Enter');
  await expect(staticSolution).toBeVisible();
});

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

test('forensic exercise separates delivery evidence from today’s DNS in both guide formats', async ({ page }) => {
  await page.goto('/#guide/forensic-triage');
  const practice = page.getByRole('region', { name: 'Caso pratico' });
  await expect(practice.getByText('Lunedì 18 maggio, 09:14 UTC')).toBeVisible();
  await expect(practice.getByText('Oggi, 20 maggio, 11:05 UTC')).toBeVisible();
  await expect(practice.getByText(/v=DMARC1; p=reject/)).toBeVisible();
  await expect(practice.getByRole('listitem')).toHaveCount(2);
  const solution = practice.getByText(/^Scegli la seconda frase/);
  await expect(solution).toBeHidden();
  await practice.getByText('Confronta la tua risposta').press('Enter');
  await expect(solution).toBeVisible();
  await practice.getByRole('link', { name: 'SPF, DKIM, DMARC, allineamento e ruolo di ARC' }).click();
  await expect(page.getByRole('heading', { name: 'SPF, DKIM, DMARC, allineamento e ruolo di ARC' })).toBeVisible();

  await page.goto('/learn/en/forensic-triage/');
  await expect(page.getByRole('heading', { name: 'Key concepts' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Common myths vs reality' })).toBeVisible();
  await expect(page.getByText('Monday 18 May, 09:14 UTC')).toBeVisible();
  await expect(page.getByText('Today, 20 May, 11:05 UTC')).toBeVisible();
  await expect(page.getByText(/v=DMARC1; p=reject/)).toBeVisible();
  await expect(page.getByRole('listitem').filter({ hasText: /The receiver reported dmarc=fail/ })).toBeVisible();
  const staticSolution = page.getByText(/^Choose the second statement/);
  await expect(staticSolution).toBeHidden();
  await page.getByText('Compare your answer').press('Enter');
  await expect(staticSolution).toBeVisible();
  await expect(page.getByRole('link', { name: 'SPF, DKIM, DMARC, alignment and the role of ARC' })).toHaveAttribute(
    'href',
    '/learn/en/authentication/'
  );
});

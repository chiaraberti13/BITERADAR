import { expect, test } from './fixtures';
import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';

test('HTML and printed PDF preserve the redacted preview', async ({ page }, info) => {
  test.skip(info.project.name !== 'chromium', 'page.pdf is Chromium-only');
  await page.goto('/#analyzer');
  await page.getByRole('button', { name: 'Testo', exact: true }).click();
  await page
    .getByLabel('Email grezza o header originali')
    .fill(
      [
        'Authentication-Results: in1-smtp.messagingengine.com; dmarc=pass header.from=riva.example',
        'Received: from relay.example by in1-smtp.messagingengine.com',
        'From: sender@riva.example',
        'To: private@lab.example',
        'Subject: KEEP-214 CASE-PRIVATE',
        '',
        'EXCLUDED-BODY'
      ].join('\r\n')
    );
  await page.getByRole('button', { name: 'Analizza messaggio' }).click();
  await page.getByRole('button', { name: 'Report', exact: true }).click();
  await page.getByLabel('Mittente, oggetto e destinatari').check();
  const preview = page.getByLabel('Anteprima modificabile');
  await preview.evaluate((node: HTMLTextAreaElement) => {
    const start = node.value.indexOf('CASE-PRIVATE');
    node.focus();
    node.setSelectionRange(start, start + 'CASE-PRIVATE'.length);
  });
  await page.getByRole('button', { name: 'Oscura selezione' }).click();
  const expected = await preview.inputValue();
  expect(expected).toContain('KEEP-214 [OSCURATO]');
  expect(expected).not.toMatch(/CASE-PRIVATE|EXCLUDED-BODY|private@lab/);
  await expect(page.getByLabel('Traccia di consegna')).toBeDisabled();
  await page.getByRole('button', { name: 'Messaggio', exact: true }).click();
  await expect(preview).toBeHidden();
  await page.getByRole('button', { name: /EN · English/ }).click();
  await page.getByRole('button', { name: 'Report', exact: true }).click();
  const editedPreview = page.getByLabel('Editable preview');
  await expect(editedPreview).toHaveValue(expected);
  await expect(editedPreview).toHaveAttribute('lang', 'it');
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'HTML' }).click();
  const html = await readFile((await (await pending).path())!, 'utf8');
  const exported = await page.evaluate(
    (source) => new DOMParser().parseFromString(source, 'text/html').querySelector('pre')?.textContent,
    html
  );
  expect(exported).toBe(expected);
  expect(html).toContain('<html lang="it">');
  const path = info.outputPath('report.pdf');
  await page.pdf({ path, format: 'A4', displayHeaderFooter: false });
  const pdf = execFileSync('pdftotext', ['-layout', path, '-'], { encoding: 'utf8' });
  const normalize = (s: string) => s.replace(/\s+/g, ' ').trim();
  expect(normalize(pdf)).toBe(normalize(expected));
  await page.getByRole('button', { name: 'Reset preview and discard manual edits' }).click();
  await expect(editedPreview).toBeFocused();
  await expect(editedPreview).toHaveAttribute('lang', 'en');
  await expect(page.getByLabel('Delivery trace')).toBeEnabled();
});

test('IOC JSON has its own editable preview and downloads only reviewed bytes', async ({ page }) => {
  await page.goto('/#analyzer');
  await page.getByRole('button', { name: 'Testo', exact: true }).click();
  await page
    .getByLabel('Email grezza o header originali')
    .fill(
      [
        'Authentication-Results: in1-smtp.messagingengine.com; dmarc=pass header.from=riva.example',
        'Received: from relay.example by in1-smtp.messagingengine.com',
        'From: sender@riva.example',
        'To: private@lab.example',
        'Subject: test IOC',
        '',
        'https://news.example/CASE-PRIVATE?secret=123'
      ].join('\r\n')
    );
  await page.getByRole('button', { name: 'Analizza messaggio' }).click();
  await page.getByRole('button', { name: 'Report', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Scarica IOC JSON' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Anteprima IOC JSON' }).click();
  const preview = page.getByRole('textbox', { name: 'Anteprima IOC JSON modificabile' });
  expect(await preview.inputValue()).not.toContain('secret=123');
  await preview.evaluate((node: HTMLTextAreaElement) => {
    const start = node.value.indexOf('CASE-PRIVATE');
    node.focus();
    node.setSelectionRange(start, start + 'CASE-PRIVATE'.length);
  });
  await page.getByRole('button', { name: 'Oscura selezione JSON' }).click();
  const reviewed = await preview.inputValue();
  expect(reviewed).not.toContain('CASE-PRIVATE');
  expect(JSON.parse(reviewed).links[0].target).toContain('[REDACTED]');
  await expect(page.getByRole('checkbox', { name: 'Indicatori' })).toBeDisabled();

  await page.getByRole('button', { name: 'Messaggio', exact: true }).click();
  await page.getByRole('button', { name: /EN · English/ }).click();
  await page.getByRole('button', { name: 'Report', exact: true }).click();
  const translatedPreview = page.getByRole('textbox', { name: 'Editable IOC JSON preview' });
  await expect(translatedPreview).toHaveValue(reviewed);
  await translatedPreview.fill('{invalid');
  await expect(page.getByRole('button', { name: 'Download IOC JSON' })).toBeDisabled();
  await translatedPreview.fill(reviewed);

  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download IOC JSON' }).click();
  expect(await readFile((await (await pending).path())!, 'utf8')).toBe(reviewed);
  await page.getByRole('button', { name: 'Reset JSON and discard manual edits' }).click();
  await page.getByRole('checkbox', { name: 'Indicators' }).uncheck();
  expect(JSON.parse(await translatedPreview.inputValue()).links).toEqual([]);
});

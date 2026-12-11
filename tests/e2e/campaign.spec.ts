import { expect, test } from './fixtures';
import { SCENARIOS } from '../../src/content/dailyChallenge';

const actionLabels = {
  proceed: 'Prosegui dal canale ufficiale già verificato',
  report: 'Interrompi e segnala tramite il canale previsto',
  verify: 'Sospendi e verifica con un canale separato'
};
const fallback = { legitimate: 'proceed', phishing: 'report', 'verify-elsewhere': 'verify' } as const;

function actionFor(scenario: (typeof SCENARIOS)[number] & { safeActionChoice?: keyof typeof actionLabels }) {
  return scenario.safeActionChoice ?? fallback[scenario.answer];
}

test('campaign uses nine distinct cases and scores the pre-test and post-test separately', async ({ page }) => {
  await page.goto('/#game');
  await page.getByRole('button', { name: 'Campagna', exact: true }).click();
  const card = page.locator('.game-card');
  const seen = new Set<string>();
  const labels = {
    legitimate: 'Legittima',
    phishing: 'Phishing',
    'verify-elsewhere': 'Dati insufficienti'
  };

  for (let i = 0; i < 9; i++) {
    const phase = i < 3 ? 'Pre-test' : i < 6 ? 'Allenamento' : 'Post-test';
    await expect(card.locator('small')).toHaveText(phase + ' · ' + (i + 1) + '/9');
    const title = await card.getByRole('heading', { level: 2 }).innerText();
    const scenario = SCENARIOS.find((item) => item.title.it === title);
    if (!scenario || seen.has(scenario.id)) throw Error('Scenario inatteso o ripetuto: ' + title);
    seen.add(scenario.id);
    const correct = labels[scenario.answer];
    const wrong = correct === 'Phishing' ? 'Legittima' : 'Phishing';
    await card.getByRole('button', { name: i === 0 || i >= 6 ? correct : wrong, exact: true }).click();
    await expect(card.getByRole('button', { name: /Prossimo caso|Vedi risultato/ })).toHaveCount(0);
    const action = actionFor(scenario);
    const wrongAction = action === 'verify' ? 'report' : 'verify';
    await card.getByRole('button', { name: actionLabels[i < 3 || i === 6 ? action : wrongAction] }).click();
    if (i >= 3 && i < 6) await card.getByRole('button', { name: /Abbastanza/ }).click();
    await expect(card.getByRole('heading', { name: /Risposta motivata/ })).toHaveCount(i >= 3 && i < 6 ? 1 : 0);
    await card.getByRole('button', { name: i === 8 ? /Vedi risultato/ : /Prossimo caso/ }).click();
  }

  await expect(card).toContainText('Pre-test: Giudizio 1/3 · Azione 3/3');
  await expect(card).toContainText('Allenamento: Giudizio 0/3 · Azione 0/3');
  await expect(card).toContainText('Post-test: Giudizio 3/3 · Azione 1/3');
  await expect(card.locator('.score')).toHaveText('Giudizio 4/9 · Azione 4/9');
  await card.getByText('Rivedi i casi della sessione', { exact: true }).click();
  await expect(card.getByText(SCENARIOS[20].whatYouCannotConclude.it).first()).toBeVisible();
  await card.getByRole('button', { name: 'Ricomincia' }).click();
  await expect(card.locator('small')).toHaveText('Pre-test · 1/9');
  await expect(card.getByRole('button', { name: 'Legittima', exact: true })).toBeEnabled();
});

test('practice offers level-specific guidance and replays only the missed cases', async ({ page }) => {
  test.slow(); // plays a whole level; WebKit under load needs the longer budget
  await page.goto('/#game');
  const card = page.locator('.game-card');
  await card.getByText('Come orientarti', { exact: true }).click();
  await expect(card.getByText('Quale azione ti chiede il messaggio?')).toBeVisible();

  for (const [i, scenario] of SCENARIOS.filter((scenario) => scenario.level === 1).entries()) {
    await expect(card.getByRole('heading', { level: 2 })).toHaveText(scenario.title.it);
    const labels = {
      legitimate: 'Legittima',
      phishing: 'Phishing',
      'verify-elsewhere': 'Dati insufficienti'
    };
    await card.getByRole('button', { name: labels[scenario.answer], exact: true }).click();
    const action = actionFor(scenario);
    const wrongAction = action === 'verify' ? 'report' : 'verify';
    await card.getByRole('button', { name: actionLabels[i === 0 ? wrongAction : action] }).click();
    await card.getByRole('button', { name: /Abbastanza/ }).click();
    await card.getByRole('button', { name: /Prossimo caso|Vedi risultato/ }).click();
  }

  await card.getByRole('button', { name: 'Riprova i casi sbagliati (1)' }).click();
  await expect(card.locator('small')).toHaveText('Scenario · 1/1');
  await expect(card.getByRole('heading', { level: 2 })).toHaveText(SCENARIOS[0].title.it);

  await page.getByRole('button', { name: 'Allenamento', exact: true }).click();
  await page.getByRole('combobox', { name: /Difficoltà/ }).selectOption('3');
  await card.getByText('Traccia di analisi', { exact: true }).click();
  await expect(card.getByText('Esplicita il limite dell’evidenza e scegli un controllo indipendente.')).toBeVisible();
});

test('after the decision the game asks for confidence and names the calibration gap and the consequence', async ({
  page
}) => {
  await page.goto('/#game');
  const card = page.locator('.game-card');
  const scenario = SCENARIOS.filter((s) => s.level === 1)[0]!;
  const labels = { legitimate: 'Legittima', phishing: 'Phishing', 'verify-elsewhere': 'Dati insufficienti' };
  const wrong = scenario.answer === 'phishing' ? 'legitimate' : 'phishing';
  await card.getByRole('button', { name: labels[wrong], exact: true }).click();
  await card.getByRole('button', { name: actionLabels[actionFor(scenario)] }).click();
  await expect(card.getByRole('heading', { name: 'Quanto sei sicuro della tua decisione?' })).toBeVisible();
  await expect(card.getByRole('heading', { name: /Risposta motivata/ })).toHaveCount(0);
  await card.getByRole('button', { name: /Molto: sono convinto/ }).click();
  await expect(card.getByText('Che cosa sarebbe successo con la tua scelta:')).toBeVisible();
  await expect(card.locator('.calibration')).toContainText('Eri molto sicuro');
});

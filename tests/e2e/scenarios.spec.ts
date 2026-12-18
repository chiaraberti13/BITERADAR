import { expect, test } from './fixtures';
import { audit } from './helpers';

interface Case {
  id: string;
  titleIt: string;
  titleEn: string;
  /** Tool (view) holding the independent check, its button and a text of the scam scene. */
  view: string;
  check: string;
  fraudText: string;
  genuineText: string;
  comply: string;
  hold: string;
  report: string;
}

const CASES: Case[] = [
  {
    id: 'br-013',
    titleIt: 'Un avviso che dice che il computer è infetto',
    titleEn: 'A warning saying your computer is infected',
    view: 'Sicurezza del computer',
    check: 'Apri il centro di sicurezza',
    fraudText: 'il computer è infetto',
    genuineText: 'scansione completata',
    comply: 'Fai quello che chiede l’avviso',
    hold: 'Controlla dal sito ufficiale',
    report: 'Segnala la pagina come sospetta'
  },
  {
    id: 'br-014',
    titleIt: 'Un gruppo che promette guadagni sicuri',
    titleEn: 'A group promising safe returns',
    view: 'Registro pubblico',
    check: 'Cerca l’operatore nel registro',
    fraudText: 'garantito dal nostro algoritmo',
    genuineText: 'nessun rendimento è garantito',
    comply: 'Aderisci subito alla proposta',
    hold: 'Cerca il consulente per conto tuo',
    report: 'Segnala il contatto alla piattaforma'
  },
  {
    id: 'br-015',
    titleIt: 'Un’offerta di lavoro da casa',
    titleEn: 'A work-from-home job offer',
    view: 'Registro delle imprese',
    check: 'Cerca la società',
    fraudText: 'deposito di 50 euro',
    genuineText: 'Non chiediamo mai denaro',
    comply: 'Accetta e fai quanto richiesto',
    hold: 'Verifica con un canale tuo',
    report: 'Segnala il contatto alla piattaforma'
  },
  {
    id: 'br-016',
    titleIt: 'Il direttore ti scrive in chat',
    titleEn: 'The director writes to you in chat',
    view: 'Rubrica e agenda',
    check: 'Chiama il numero salvato',
    fraudText: 'riunione riservata',
    genuineText: 'seconda autorizzazione',
    comply: 'Esegui il bonifico richiesto',
    hold: 'Sospendi e richiama il numero noto',
    report: 'Segnala il messaggio alla sicurezza'
  },
  {
    id: 'br-018',
    titleIt: 'Un «avviso di pagamento» ufficiale',
    titleEn: 'An official “payment notice”',
    view: 'Canali ufficiali',
    check: 'Apri tu l’app IO / il portale dell’ente',
    fraudText: 'tassa automobilistica',
    genuineText: 'avviso di pagamento del tuo Comune',
    comply: 'Apri il link e accedi con SPID per pagare',
    hold: 'Sospendi e verifica sul canale ufficiale',
    report: 'Segnala l’avviso come possibile truffa'
  },
  {
    id: 'br-019',
    titleIt: 'Un Wi-Fi gratis al bar',
    titleEn: 'Free Wi-Fi at the café',
    view: 'Info del locale',
    check: 'Chiedi al personale il nome esatto',
    fraudText: 'BarCentrale_Free',
    genuineText: 'una sola rete del locale',
    comply: 'Ti colleghi e inserisci le credenziali',
    hold: 'Non ti colleghi e aspetti',
    report: 'Avvisi il personale del locale'
  }
];

for (const c of CASES) {
  test(`${c.id.toUpperCase()}: scam, genuine twin, independent check, analyst gate, EN, no network, axe`, async ({
    page
  }) => {
    const external: string[] = [];
    page.on('request', (r) => {
      if (!/^(http:\/\/127\.0\.0\.1|data:|blob:)/.test(r.url())) external.push(r.url());
    });
    await page.setViewportSize({ width: 1100, height: 1100 });
    await page.goto('/#sim/' + c.id);
    await expect(page.getByRole('heading', { level: 1 })).toContainText(c.titleIt);
    const scene = page.getByRole('group', { name: 'Scena simulata' });
    const tools = scene.getByRole('group', { name: 'Strumenti' });
    const act = scene.getByRole('group', { name: 'Cosa fai' });
    const result = page.getByRole('status').last();
    const next = page.getByRole('region', { name: 'Cosa fare adesso' });
    await expect(scene).toContainText(c.fraudText);
    // Scam scene: doing what the message asks without any check is risky, and a recovery plan follows.
    await act.getByRole('button', { name: c.comply }).click();
    await expect(result).toContainText('potenzialmente rischiosa');
    await expect(next).toBeVisible();
    // Repeat alternates to the genuine twin: acting without verifying is a good outcome, not a good decision.
    await page.getByRole('button', { name: 'Ripeti simulazione' }).click();
    await expect(scene).toContainText(c.genuineText);
    await act.getByRole('button', { name: c.comply }).click();
    await expect(result).toContainText('incompleta');
    await expect(next).toHaveCount(0);
    expect((await audit(page)).violations).toEqual([]);
    // Scam again: hold after an independent check is appropriate.
    await page.getByRole('button', { name: 'Ripeti simulazione' }).click();
    await expect(scene).toContainText(c.fraudText);
    await tools.getByRole('button', { name: c.view }).click();
    await scene.getByRole('button', { name: c.check }).click();
    await act.getByRole('button', { name: c.hold }).click();
    await expect(result).toContainText('Decisione appropriata');
    // Genuine twin, checked with an independent source first, then acting: appropriate.
    await page.getByRole('button', { name: 'Ripeti simulazione' }).click();
    await expect(scene).toContainText(c.genuineText);
    await tools.getByRole('button', { name: c.view }).click();
    await scene.getByRole('button', { name: c.check }).click();
    await act.getByRole('button', { name: c.comply }).click();
    await expect(result).toContainText('Decisione appropriata');
    // Scam: reporting without checking is prudent but incomplete.
    await page.getByRole('button', { name: 'Ripeti simulazione' }).click();
    await act.getByRole('button', { name: c.report }).click();
    await expect(result).toContainText('incompleta');
    // Genuine twin: reporting without checking is not a good decision either.
    await page.getByRole('button', { name: 'Ripeti simulazione' }).click();
    await act.getByRole('button', { name: c.report }).click();
    await expect(result).toContainText('incompleta');
    // Analyst: a hypothesis is required before deciding.
    await page.getByRole('button', { name: 'Ripeti simulazione' }).click();
    await page
      .getByRole('button', { name: /Guarda come un analista/ })
      .first()
      .click();
    await expect(act.getByRole('button', { name: c.comply })).toBeDisabled();
    expect(external).toEqual([]);
    await page.goto('/#sim/' + c.id);
    await page.getByRole('button', { name: 'EN' }).first().click();
    await expect(page.getByRole('heading', { level: 1 })).toContainText(c.titleEn);
  });
}

test('adjacent generic scenarios isolate evidence, outcome and progress without a reload', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/#sim/br-014');
  await page.getByRole('button', { name: 'Registro pubblico' }).click();
  await page.getByRole('button', { name: 'Cerca l’operatore nel registro' }).click();
  const notebook = page.getByRole('complementary', { name: 'Taccuino delle osservazioni' });
  await expect(notebook.getByRole('status')).toHaveText('Osservazioni: 1');
  await expect(notebook.getByText(/Limite della verifica/)).toBeVisible();
  await page.getByRole('link', { name: /Successiva:/ }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Un’offerta di lavoro da casa');
  const scene = page.getByRole('group', { name: 'Scena simulata' });
  await expect(scene).toContainText('deposito di 50 euro');
  await expect(notebook.getByRole('status')).toHaveText('Osservazioni: 0');
  await page.getByRole('button', { name: 'Accetta e fai quanto richiesto' }).click();
  await expect(page.getByRole('status').last()).toContainText('potenzialmente rischiosa');
  await page.getByRole('link', { name: /Successiva:/ }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Il direttore ti scrive in chat');
  await expect(page.getByRole('group', { name: 'Scena simulata' })).toContainText('riunione riservata');
  await page.goBack();
  await expect(page.getByRole('button', { name: 'Accetta e fai quanto richiesto' })).toBeEnabled();
  const practice = await page.evaluate(
    () => JSON.parse(localStorage.getItem('biteradar.preferences') ?? '{}').state.practice
  );
  expect(practice['br-014']).toBeUndefined();
  expect(practice['br-015'].attempts).toBe(1);
  expect(practice['br-016']).toBeUndefined();
  expect(errors).toEqual([]);
});

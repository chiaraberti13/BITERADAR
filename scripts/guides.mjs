import { mkdir, readFile, writeFile } from 'node:fs/promises';
const guides = JSON.parse(await readFile('src/content/guides.json', 'utf8'));
const { cases: practiceCases, labels: practiceLabels } = JSON.parse(
  await readFile('src/content/guide-practice.json', 'utf8')
);
if (Object.keys(practiceCases).length !== guides.length || guides.some(({ slug }) => !practiceCases[slug])) {
  throw Error('Every guide must have exactly one practice case');
}
const escape = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const style = (await readFile('dist/index.html', 'utf8')).match(/<link[^>]+href="(\/assets\/[^"]+\.css)"/)?.[1];
if (!style) throw Error('Missing built stylesheet');
const levelLabel = {
  base: { it: 'Base', en: 'Beginner' },
  intermediate: { it: 'Intermedio', en: 'Intermediate' },
  advanced: { it: 'Avanzato', en: 'Advanced' }
};
for (const guide of guides)
  for (const lang of ['it', 'en']) {
    const title = escape(guide.title[lang]);
    const dir = 'dist/learn/' + lang + '/' + guide.slug;
    const other = lang === 'en' ? 'it' : 'en';
    await mkdir(dir, { recursive: true });
    const badge = '<p class="level-badge level-' + guide.level + '">' + escape(levelLabel[guide.level][lang]) + '</p>';
    const audience = guide.audience ? '<p class="guide-audience">' + escape(guide.audience[lang]) + '</p>' : '';
    const goal = '<p class="guide-goal">' + escape(guide.goal[lang]) + '</p>';
    const contents = guide.sections
      .map(
        (p) =>
          (p.heading ? '<h2 class="guide-step-title">' + escape(p.heading[lang]) + '</h2>' : '') +
          '<p>' +
          escape(p[lang]) +
          '</p>' +
          (p.pro ? '<p class="guide-pro">' + escape(p.pro[lang]) + '</p>' : '')
      )
      .join('');
    const practice = practiceCases[guide.slug];
    const exercise =
      '<section><h2>' +
      escape(practiceLabels.title[lang]) +
      '</h2><p>' +
      escape(practice.scenario[lang]) +
      '</p><p><strong>' +
      escape(practice.question[lang]) +
      '</strong></p><details><summary>' +
      escape(practiceLabels.solution[lang]) +
      '</summary><p>' +
      escape(practice.solution[lang]) +
      '</p></details></section>';
    const checklist =
      guide.checklist && guide.checklist[lang]?.length
        ? '<ul class="guide-checklist">' +
          guide.checklist[lang].map((item) => '<li>' + escape(item) + '</li>').join('') +
          '</ul>'
        : '';
    const sourceText = guide.sourceLabel ? escape(guide.sourceLabel) : lang === 'it' ? 'Fonte' : 'Source';
    await writeFile(
      dir + '/index.html',
      '<!doctype html><html lang="' +
        lang +
        '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' +
        title +
        ' · BiteRadar</title><meta name="description" content="' +
        escape(guide.goal[lang]) +
        '"><link rel="stylesheet" href="' +
        style +
        '"></head><body><main><header class="intro"><a href="/#guide">BiteRadar</a><h1>' +
        title +
        '</h1></header><article class="card guide-card">' +
        badge +
        audience +
        goal +
        contents +
        exercise +
        checklist +
        '<a href="' +
        escape(guide.source) +
        '" rel="noreferrer">' +
        sourceText +
        '</a></article><a href="/#analyzer">' +
        (lang === 'it' ? 'Apri analizzatore' : 'Open analyzer') +
        '</a> · <a hreflang="' +
        other +
        '" href="/learn/' +
        other +
        '/' +
        guide.slug +
        '/">' +
        other.toUpperCase() +
        '</a></main></body></html>'
    );
  }

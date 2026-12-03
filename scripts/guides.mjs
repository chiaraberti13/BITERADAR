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
          (p.example
            ? '<figure class="guide-example"><figcaption>' +
              escape(p.example.title[lang]) +
              '</figcaption><pre tabindex="0"><code>' +
              escape(p.example.code) +
              '</code></pre><p>' +
              escape(p.example.note[lang]) +
              '</p></figure>'
            : '') +
          (p.pro ? '<p class="guide-pro">' + escape(p.pro[lang]) + '</p>' : '')
      )
      .join('');
    const terms = guide.keyTerms.length
      ? '<section><h2>' +
        (lang === 'it' ? 'Concetti chiave' : 'Key concepts') +
        '</h2><dl class="guide-terms">' +
        guide.keyTerms
          .map(
            ({ term, def }) =>
              '<div class="guide-term-card"><dt>' + escape(term) + '</dt><dd>' + escape(def[lang]) + '</dd></div>'
          )
          .join('') +
        '</dl></section>'
      : '';
    const myths = guide.myths.length
      ? '<section><h2>' +
        (lang === 'it' ? 'Errori comuni e falsi miti' : 'Common myths vs reality') +
        '</h2><div class="guide-myths">' +
        guide.myths
          .map(
            ({ myth, reality }) =>
              '<div class="guide-myth-item"><p class="myth-claim">' +
              escape(myth[lang]) +
              '</p><p class="myth-reality">' +
              escape(reality[lang]) +
              '</p></div>'
          )
          .join('') +
        '</div></section>'
      : '';
    const practice = practiceCases[guide.slug];
    const evidence = practice.evidence
      ? '<h3>' +
        escape(practiceLabels.evidence[lang]) +
        '</h3><dl>' +
        practice.evidence
          .map(
            ({ label, value }) => '<div><dt>' + escape(label[lang]) + '</dt><dd>' + escape(value[lang]) + '</dd></div>'
          )
          .join('') +
        '</dl>'
      : '';
    const options = practice.options
      ? '<ol class="guide-checklist list-decimal">' +
        practice.options.map((option) => '<li>' + escape(option[lang]) + '</li>').join('') +
        '</ol>'
      : '';
    const related = guides.find((topic) => topic.slug === practice.relatedGuide);
    const relatedLink = related
      ? '<a href="/learn/' + lang + '/' + escape(related.slug) + '/">' + escape(related.title[lang]) + '</a>'
      : '';
    const analyzerExample = practice.analyzerExample
      ? '<p>' +
        escape(practice.analyzerExample.prompt[lang]) +
        '</p><a href="/#analyzer/sample/' +
        escape(practice.analyzerExample.id) +
        '">' +
        escape(practiceLabels.analyzerExample[lang]) +
        '</a>'
      : '';
    const exercise =
      '<section><h2>' +
      escape(practiceLabels.title[lang]) +
      '</h2><p>' +
      escape(practice.scenario[lang]) +
      '</p>' +
      evidence +
      '<p><strong>' +
      escape(practice.question[lang]) +
      '</strong></p>' +
      options +
      '<details><summary>' +
      escape(practiceLabels.solution[lang]) +
      '</summary><p>' +
      escape(practice.solution[lang]) +
      '</p>' +
      relatedLink +
      '</details>' +
      analyzerExample +
      '</section>';
    const checklist =
      guide.checklist && guide.checklist[lang]?.length
        ? '<ul class="guide-checklist">' +
          guide.checklist[lang].map((item) => '<li>' + escape(item) + '</li>').join('') +
          '</ul>'
        : '';
    const references = guide.references?.length
      ? '<section><h2>' +
        (lang === 'it' ? 'Riferimenti tecnici' : 'Technical references') +
        '</h2><ul class="guide-checklist guide-refs">' +
        guide.references
          .map((r) => '<li><a href="' + escape(r.url) + '" rel="noreferrer">' + escape(r.label) + '</a></li>')
          .join('') +
        '</ul></section>'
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
        terms +
        contents +
        exercise +
        myths +
        checklist +
        references +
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

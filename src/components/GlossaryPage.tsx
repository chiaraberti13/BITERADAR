import { useStore } from '../store';
import { EcosystemGlossary, sourceExpansion } from './EcosystemGlossary';
import { LEARNING_TEXT } from '../i18n/ui/learning';
import { simText } from '../i18n/simText';
import type { Language } from '../types';
import { GLOSSARY_TERMS } from '../content/glossaryTerms';
import { isDeepDive, DEEP_DIVE_LABEL } from '../content/deepDive';
import guides from '../content/guides.json';
type Level = 'base' | 'intermediate' | 'advanced';
const guideList = guides as { slug: string; level: Level; title: Record<Language, string> }[];
const titles = new Map(guideList.map((g) => [g.slug, g.title]));
const levelOf = new Map(guideList.map((g) => [g.slug, g.level]));
const termIndex = new Map(GLOSSARY_TERMS.map((e) => [e.id, e]));
const levelName: Record<Level, { it: string; en: string }> = {
  base: { it: 'Base', en: 'Basic' },
  intermediate: { it: 'Intermedio', en: 'Intermediate' },
  advanced: { it: 'Avanzato', en: 'Advanced' }
};

export function GlossaryPage({ lang, term }: { lang: Language; term?: string }) {
  const it = lang === 'it',
    t = simText(LEARNING_TEXT, lang);
  const glossarySaved = useStore((s) => s.glossarySaved);
  const setGlossarySaved = useStore((s) => s.setGlossarySaved);
  return (
    <EcosystemGlossary
      key={term ?? 'all'}
      lang={lang}
      project="biteradar"
      saved={glossarySaved}
      onSavedChange={setGlossarySaved}
      focusId={term}
      description={
        it
          ? 'Minacce digitali, tecniche di inganno e strumenti di analisi.'
          : 'Digital threats, deception techniques and analysis tools.'
      }
      entries={GLOSSARY_TERMS.map((e) => ({
        id: e.id,
        anchor: 'term-' + e.id,
        term: e.term,
        definition: e.plain?.[lang] ?? e.definition[lang],
        expansion: e.name ?? sourceExpansion(e.term),
        area: levelName[e.level ?? levelOf.get(e.guide) ?? 'base'][lang],
        category: isDeepDive(e.guide) ? DEEP_DIVE_LABEL[lang] : undefined,
        tip: e.example?.[lang],
        keywords: e.definition[lang] + ' ' + (e.differs?.[lang] ?? ''),
        details: (
          <>
            {e.plain && (
              <p>
                <strong>{it ? 'In termini tecnici' : 'In technical terms'}:</strong> {e.definition[lang]}
              </p>
            )}
            {e.differs && (
              <p>
                <strong>{it ? 'Da non confondere' : 'Do not confuse'}:</strong> {e.differs[lang]}
              </p>
            )}
            {!!e.related?.length && (
              <p>
                {it ? 'Vedi anche' : 'See also'}:{' '}
                {e.related.map((id) => (
                  <span key={id}>
                    <a href={'#glossary/' + id}>{termIndex.get(id)?.term ?? id}</a>
                    {' · '}
                  </span>
                ))}
              </p>
            )}
            <a href={'#guide/' + e.guide}>
              {it ? 'Guida' : 'Guide'}: {titles.get(e.guide)?.[lang] ?? e.guide}
            </a>
          </>
        )
      }))}
      extra={
        <details className="eco-controls gl-compare">
          <summary>{t('compare-concepts')}</summary>
          <p>{t('compare-hint')}</p>
          <div className="eco-grid">
            {['spf', 'dkim', 'dmarc'].map((id) => {
              const e = termIndex.get(id);
              return (
                e && (
                  <div className="eco-card" key={id}>
                    <a href={'#glossary/' + id}>
                      <strong>{e.term}</strong>
                    </a>
                    <p>{e.definition[lang]}</p>
                  </div>
                )
              );
            })}
          </div>
        </details>
      }
    />
  );
}

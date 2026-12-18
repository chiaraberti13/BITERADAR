import { useEffect, useRef, useState } from 'react';
import type { Language } from '../types';
import { currentNode, pathTone, type Pick, type Story } from '../sim/story';
import type { Tone } from '../sim/br001';
import { simText } from '../i18n/simText';
import { STORY_PLAYER_TEXT } from '../i18n/sim/storyPlayer';

const TONE = {
  appropriate: { it: 'Decisione appropriata', en: 'Appropriate decision' },
  incomplete: { it: 'Decisione prudente, ma incompleta', en: 'Prudent, but incomplete' },
  risky: { it: 'Decisione potenzialmente rischiosa', en: 'Potentially risky decision' }
} as const;

/** Plays a chain of decisions: each choice shows its consequence and may lead to the next moment. */
export function StoryPlayer({ story, lang, onEnd }: { story: Story; lang: Language; onEnd?: (tone: Tone) => void }) {
  const t = simText(STORY_PLAYER_TEXT, lang);
  const [picks, setPicks] = useState<Pick[]>([]);
  const [looked, setLooked] = useState<string[]>([]);
  const nodeId = currentNode(story, picks);
  const node = nodeId ? story.nodes[nodeId] : null;
  const activeStep = useRef<HTMLDivElement>(null);
  const endStep = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (picks.length > 0) (nodeId ? activeStep.current : endStep.current)?.focus();
  }, [nodeId, picks.length]);
  useEffect(() => {
    if (picks.length > 0 && !nodeId) onEnd?.(pathTone(story, picks));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nodeId, picks.length]);
  return (
    <div className="story">
      {node && nodeId && (
        <div
          key={nodeId}
          ref={activeStep}
          className="story-now"
          tabIndex={-1}
          role="group"
          aria-label={node.channel[lang]}
        >
          <div className="story-current">
            <span className="ds-badge">
              {t('current-step')} {picks.length + 1}
            </span>
            <strong>{node.channel[lang]}</strong>
          </div>
          <p>{node.situation[lang]}</p>
          {node.checks && (
            <p>
              {node.checks.map((c, i) => {
                const key = nodeId + ':' + i;
                return (
                  <span key={key}>
                    <button
                      type="button"
                      className="ds-btn ds-btn--sm"
                      onClick={() => setLooked((l) => (l.includes(key) ? l : [...l, key]))}
                    >
                      {c.label[lang]}
                    </button>{' '}
                  </span>
                );
              })}
            </p>
          )}
          {node.checks?.map((c, i) =>
            looked.includes(nodeId + ':' + i) ? (
              <p key={i} role="status">
                {c.result[lang]}
              </p>
            ) : null
          )}
          <p>
            {node.options.map((o, i) => (
              <span key={i}>
                <button
                  type="button"
                  className="ds-btn ds-btn--sm"
                  onClick={() => setPicks((p) => [...p, { node: nodeId, option: i }])}
                >
                  {o.label[lang]}
                </button>{' '}
              </span>
            ))}
          </p>
        </div>
      )}
      {!node && picks.length > 0 && (
        <p role="status" tabIndex={-1} ref={endStep}>
          <strong>{t('end-of-the-story')}:</strong> {TONE[pathTone(story, picks)][lang]}.
        </p>
      )}
      {picks.length > 0 && (
        <section className="story-history" aria-label={t('history')}>
          <h2>{t('history')}</h2>
          <ol className="story-steps">
            {picks.map((p, i) => {
              const n = story.nodes[p.node];
              const o = n.options[p.option];
              return (
                <li key={i}>
                  <strong>{n.channel[lang]}</strong>: {n.situation[lang]}
                  <br />
                  <em>
                    {t('you-chose')}: {o.label[lang]}
                  </em>{' '}
                  · <span>{TONE[o.tone][lang]}</span>
                  <p>{o.consequence[lang]}</p>
                  <p>{o.debrief[lang]}</p>
                </li>
              );
            })}
          </ol>
        </section>
      )}
    </div>
  );
}

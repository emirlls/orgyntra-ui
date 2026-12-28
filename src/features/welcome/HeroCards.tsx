import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import type { Theme } from '@/features/insights/insightApi';
import { sentimentFills } from '@/features/insights/ThemeSubject';
import { cx } from '@/shared/ui/cx';
import { Rosette } from '@/shared/ui/Rosette';

type Card = Pick<Theme, 'topic' | 'sentiment' | 'commentCount'> & { key: 'flex' | 'career' | 'tools' | 'teamwork'; summary?: boolean };

const Cards: Card[] = [
  { key: 'flex', topic: 'WorkLifeBalance', sentiment: 'Positive', commentCount: 9, summary: true },
  { key: 'career', topic: 'Career', sentiment: 'Negative', commentCount: 6 },
  { key: 'tools', topic: 'Tools', sentiment: 'Negative', commentCount: 4 },
  { key: 'teamwork', topic: 'Teamwork', sentiment: 'Positive', commentCount: 7, summary: true },
];

/** What the analysis finds, at a glance: two staggered columns, on a small screen one row to swipe. */
export function HeroCards() {
  const { t } = useTranslation();
  return (
    <div>
      <p className="mb-4 font-medium text-white/85">{t('welcome.ai.examples')}</p>
      <ul
        aria-label={t('welcome.ai.examples')}
        tabIndex={0}
        className="-mx-6 flex snap-x scroll-px-6 gap-4 overflow-x-auto px-6 pb-3 lg:mx-0 lg:block lg:columns-2 lg:overflow-visible lg:px-0 lg:pb-10"
      >
        {Cards.map(({ key, summary, topic, sentiment, commentCount }, index) => (
          <li
            key={key}
            className={cx('appear w-64 shrink-0 snap-start break-inside-avoid rounded-2xl bg-surface p-5 text-ink shadow-[0_20px_50px_-20px] shadow-black/50 lg:mb-4 lg:w-auto', index > 1 && 'lg:translate-y-10')}
            style={{ '--delay': `${0.25 + index * 0.14}s` } as CSSProperties}
          >
            <div className="flex items-center gap-3">
              <Rosette count={commentCount} fill={sentimentFills[sentiment]} className="size-10" />
              <p className="text-sm leading-snug text-muted">
                <span className="block font-medium text-ink">{t(`surveys.topics.${topic}`)}</span>
                {t(`insights.sentiment.${sentiment}`)}, {t('reports.answers', { count: commentCount })}
              </p>
            </div>
            <p className="mt-3 font-display text-lg leading-snug font-semibold text-balance">{t(`welcome.sample.${key}Title`)}</p>
            {summary && <p className="mt-1.5 text-[0.9375rem] leading-snug">{t(`welcome.sample.${key}Text`)}</p>}
          </li>
        ))}
      </ul>
    </div>
  );
}

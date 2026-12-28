import { useTranslation } from 'react-i18next';
import { cx } from '@/shared/ui/cx';
import type { Sentiment, Theme } from './insightApi';

const marks: Record<Sentiment, string> = { Negative: 'bg-negative', Neutral: 'bg-neutral', Positive: 'bg-positive' };
export const sentimentFills: Record<Sentiment, string> = { Negative: 'fill-negative', Neutral: 'fill-neutral', Positive: 'fill-positive' };

/** What a theme is about, how people speak of it and how many answers do. */
export function ThemeSubject({ theme: { topic, sentiment, commentCount } }: { theme: Pick<Theme, 'topic' | 'sentiment' | 'commentCount'> }) {
  const { t } = useTranslation();
  return (
    <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
      <span className="font-medium text-ink">{t(`surveys.topics.${topic}`)}</span>
      <span className="flex items-center gap-2"><span className={cx('size-3 rounded-sm', marks[sentiment])} aria-hidden />{t(`insights.sentiment.${sentiment}`)}</span>
      <span>{t('insights.comments', { count: commentCount })}</span>
    </p>
  );
}

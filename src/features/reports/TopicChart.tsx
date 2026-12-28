import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { useNumbers } from '@/shared/i18n/numbers';
import { cx } from '@/shared/ui/cx';
import { useSeen } from '@/shared/ui/useSeen';
import type { TopicResult } from './reportApi';

const Parts = ['negative', 'neutral', 'positive'] as const;
const fills = { negative: 'bg-negative text-white', neutral: 'bg-neutral text-ink', positive: 'bg-positive text-white' };

/** One bar per topic, the best first: what share is unhappy, undecided and happy. */
export function TopicChart({ topics }: { topics: TopicResult[] }) {
  const { t } = useTranslation();
  const { share, score } = useNumbers();
  const seen = useSeen<HTMLUListElement>();
  const sorted = [...topics].sort((a, b) => b.average - a.average);
  const total = (topic: TopicResult) => topic.negative + topic.neutral + topic.positive;
  return (
    <>
      <ul className="mb-5 flex flex-wrap gap-x-6 gap-y-1 text-sm" aria-hidden>
        {Parts.map((part) => <li key={part} className="flex items-center gap-2"><span className={cx('size-3 rounded-sm', fills[part])} />{t(`reports.${part}`)}</li>)}
      </ul>
      <ul {...seen} className="space-y-4">
        {sorted.map((topic, index) => (
          <li key={topic.topic} className="grid items-center gap-x-6 gap-y-1.5 sm:grid-cols-[15rem_1fr]">
            <span className="flex items-baseline justify-between gap-3">
              <span className="font-medium">{t(`surveys.topics.${topic.topic}`)}</span>
              <span className="font-semibold tabular-nums">{score(topic.average)}</span>
            </span>
            <div
              role="img"
              aria-label={Parts.map((part) => `${t(`reports.${part}`)}: ${share(topic[part], total(topic))}`).join(', ')}
              className="grow flex h-7 gap-0.5"
              style={{ '--delay': `${index * 0.05}s` } as CSSProperties}
            >
              {Parts.filter((part) => topic[part] > 0).map((part) => (
                <span
                  key={part}
                  className={cx('group relative flex min-w-1 items-center justify-center text-sm font-medium first:rounded-l-md last:rounded-r-md', fills[part])}
                  style={{ flex: `${topic[part]} 1 0` }}
                >
                  {topic[part] / total(topic) >= 0.12 && share(topic[part], total(topic))}
                  <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1.5 hidden -translate-x-1/2 rounded-md bg-ink px-2.5 py-1 whitespace-nowrap text-white group-hover:block">
                    {t('reports.answers', { count: topic[part] })}, {share(topic[part], total(topic))}
                  </span>
                </span>
              ))}
            </div>
          </li>
        ))}
      </ul>
      <details className="mt-5">
        <summary className="w-fit cursor-pointer rounded font-semibold text-cobalt-700">{t('reports.asTable')}</summary>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left">
            <thead className="border-b border-line text-sm text-muted">
              <tr>
                <th scope="col" className="py-2 pr-4 font-medium">{t('surveys.topic')}</th>
                <th scope="col" className="py-2 pl-4 text-right font-medium">{t('reports.average')}</th>
                {Parts.map((part) => <th key={part} scope="col" className="py-2 pl-4 text-right font-medium">{t(`reports.${part}`)}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {sorted.map((topic) => (
                <tr key={topic.topic}>
                  <th scope="row" className="py-2 pr-4 font-medium">{t(`surveys.topics.${topic.topic}`)}</th>
                  <td className="py-2 pl-4 text-right tabular-nums">{score(topic.average)}</td>
                  {Parts.map((part) => <td key={part} className="py-2 pl-4 text-right tabular-nums">{topic[part]}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </>
  );
}

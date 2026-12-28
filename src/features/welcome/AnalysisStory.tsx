import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { Theme } from '@/features/insights/insightApi';
import { Rosette } from '@/shared/ui/Rosette';

const Found = [
  { key: 'teamwork', topic: 'Teamwork', count: 7, fill: 'fill-positive-light', sentiment: 'Positive' },
  { key: 'career', topic: 'Career', count: 6, fill: 'fill-negative-light', sentiment: 'Negative' },
] as const satisfies { key: string; topic: Theme['topic']; count: number; fill: string; sentiment: Theme['sentiment'] }[];

/** What the analysis does, shown with petals: single answers find each other, the lone ones stay out. */
export function AnalysisStory() {
  const { t } = useTranslation();
  return (
    <>
      <h2 className="max-w-3xl text-3xl leading-tight font-semibold sm:text-4xl">{t('welcome.ai.title')}</h2>
      <p className="mt-4 max-w-2xl text-lg text-white/85">{t('welcome.ai.text')}</p>
      <ul className="mt-14 grid gap-x-10 gap-y-14 md:grid-cols-3">
        {Found.map(({ key, topic, count, fill, sentiment }) => (
          <Group key={key} flower={<Rosette gather count={count} fill={fill} className="size-44" />} title={t(`welcome.sample.${key}Title`)} text={t(`welcome.sample.${key}Text`)}>
            <p className="mt-3 text-sm text-white/75">{[t(`surveys.topics.${topic}`), t(`insights.sentiment.${sentiment}`), t('reports.answers', { count })].join(', ')}</p>
          </Group>
        ))}
        <Group flower={<LonePetals />} title={t('welcome.ai.loneTitle')} text={t('welcome.ai.loneText')} />
      </ul>
      <ul className="mt-14 grid gap-x-10 gap-y-4 border-t border-white/20 pt-6 text-white/85 md:grid-cols-3">
        {(['own', 'people', 'scores'] as const).map((key) => <li key={key}>{t(`welcome.ai.${key}`)}</li>)}
      </ul>
    </>
  );
}

const Group = ({ flower, title, text, children }: { flower: ReactNode; title: string; text: string; children?: ReactNode }) => (
  <li>
    {flower}
    <h3 className="mt-6 text-xl font-semibold">{title}</h3>
    <p className="mt-2 text-white/85">{text}</p>
    {children}
  </li>
);

const LonePetals = () => (
  <svg viewBox="-50 -50 100 100" className="size-44 overflow-visible" aria-hidden>
    {['translate(-26 -4) rotate(-38)', 'translate(20 34) rotate(64)'].map((place) => (
      <path key={place} d="M0 -4C-17 -18 -17 -34 0 -48C17 -34 17 -18 0 -4Z" transform={place} className="fill-white/35" />
    ))}
  </svg>
);

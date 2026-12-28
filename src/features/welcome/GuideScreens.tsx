import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { QuestionField } from '@/features/answers/QuestionField';
import type { Answer } from '@/features/answers/answerApi';
import { ThemeSubject } from '@/features/insights/ThemeSubject';
import type { ThemeStatus } from '@/features/insights/insightApi';
import { ThemeStatusBadge } from '@/features/insights/ThemeStatusBadge';
import type { TopicResult } from '@/features/reports/reportApi';
import { TopicChart } from '@/features/reports/TopicChart';
import { StatusBadge } from '@/features/surveys/StatusBadge';
import type { Question } from '@/features/surveys/surveyApi';
import { Button } from '@/shared/ui/Button';

/*
 * The parts of the real screens with made-up answers, not pictures of them: they follow the language and
 * every later change of the product.
 */

const Topics: TopicResult[] = [
  { topic: 'Teamwork', average: 4.3, negative: 2, neutral: 5, positive: 34 },
  { topic: 'WorkLifeBalance', average: 4.1, negative: 3, neutral: 7, positive: 31 },
  { topic: 'Management', average: 3.2, negative: 11, neutral: 13, positive: 17 },
  { topic: 'Career', average: 2.6, negative: 20, neutral: 12, positive: 9 },
];

/** A window on one screen of the product. */
function Screen({ title, note, children }: { title: string; note?: ReactNode; children: ReactNode }) {
  return (
    <div className="overflow-hidden rounded-2xl bg-glaze shadow-[0_24px_60px_-28px] shadow-cobalt-900/45">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 bg-cobalt-900 px-5 py-3 text-white">
        <p className="font-display font-semibold">{title}</p>
        {note}
      </div>
      <div className="p-5 sm:p-6">{children}</div>
    </div>
  );
}

export function CompanyScreen() {
  const { t } = useTranslation();
  return (
    <Screen title={t('nav.departments')}>
      <ul className="divide-y divide-line">
        {(['software', 'sales', 'support'] as const).map((key, index) => (
          <li key={key} className="flex justify-between gap-4 py-3 first:pt-0 last:pb-0">
            <span className="font-medium">{t(`welcome.sample.${key}`)}</span>
            <span className="text-muted">{t('members.count', { count: [15, 10, 9][index] })}</span>
          </li>
        ))}
      </ul>
    </Screen>
  );
}

export function SurveyScreen() {
  const { t } = useTranslation();
  const questions = [
    { text: t('welcome.sample.scale'), kind: 'Scale', topic: 'Culture' },
    { text: t('welcome.sample.yesNo'), kind: 'YesNo', topic: 'Engagement' },
    { text: t('welcome.sample.written'), kind: 'Text', topic: null },
  ] as const;
  return (
    <Screen title={t('welcome.sample.survey')} note={<StatusBadge status="Published" />}>
      <p className="font-semibold">{t('surveys.invitedCount', { count: 46 })}, {t('surveys.responseCount', { count: 41 })}</p>
      <ol className="mt-3 divide-y divide-line border-t border-line">
        {questions.map(({ text, kind, topic }, index) => (
          <li key={kind} className="flex gap-3 py-3 last:pb-0">
            <span className="font-semibold text-muted">{index + 1}</span>
            <span>
              <span className="block font-medium">{text}</span>
              <span className="block text-sm text-muted">{[t(`surveys.kinds.${kind}`), topic && t(`surveys.topics.${topic}`)].filter(Boolean).join(', ')}</span>
            </span>
          </li>
        ))}
      </ol>
    </Screen>
  );
}

/** Can be tried out; nothing is kept or sent. */
export function AnswerScreen() {
  const { t } = useTranslation();
  const [answers, setAnswers] = useState<Record<string, Partial<Answer>>>({ scale: { number: 4 } });
  const questions: Question[] = [
    { id: 'scale', kind: 'Scale', topic: 'Culture', text: t('welcome.sample.scale'), isRequired: true, options: [] },
    { id: 'yesNo', kind: 'YesNo', topic: 'Engagement', text: t('welcome.sample.yesNo'), isRequired: true, options: [] },
  ];
  return (
    <Screen title={t('welcome.sample.survey')}>
      <div className="space-y-7 [&>fieldset:first-child]:border-t-0 [&>fieldset:first-child]:pt-0">
        {questions.map((question, index) => (
          <QuestionField
            key={question.id}
            question={question}
            number={index + 1}
            missing={false}
            answer={{ questionId: question.id, number: null, optionIds: [], text: null, ...answers[question.id] }}
            onChange={(change) => setAnswers((all) => ({ ...all, [question.id]: { ...all[question.id], ...change } }))}
          />
        ))}
      </div>
      <p className="mt-6 text-sm text-muted">{t('welcome.tryIt')}</p>
    </Screen>
  );
}

export function ReportScreen() {
  const { t } = useTranslation();
  return (
    <Screen title={t('reports.topics')}>
      <TopicChart topics={Topics} />
    </Screen>
  );
}

/** A draft that can be decided about, as in the real review. */
export function ThemesScreen() {
  const { t } = useTranslation();
  const [status, setStatus] = useState<ThemeStatus>('Draft');
  const isPublished = status === 'Published';
  return (
    <Screen title={t('insights.reviewTitle')} note={<ThemeStatusBadge status={status} />}>
      <h4 className="font-display text-lg font-semibold">{t('welcome.sample.toolsTitle')}</h4>
      <p className="mt-1 mb-2.5">{t('welcome.sample.toolsText')}</p>
      <ThemeSubject theme={{ topic: 'Tools', sentiment: 'Negative', commentCount: 4 }} />
      <div className="mt-5 flex flex-wrap gap-3">
        <Button disabled={isPublished} onClick={() => setStatus('Published')}>{t('insights.publish')}</Button>
        <Button look="secondary" disabled={status === 'Rejected'} onClick={() => setStatus('Rejected')}>{t(isPublished ? 'insights.withdraw' : 'insights.reject')}</Button>
      </div>
      <p className="mt-6 text-sm text-muted">{t('welcome.tryIt')}</p>
    </Screen>
  );
}

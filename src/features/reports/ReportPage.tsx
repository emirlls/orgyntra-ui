import { TriangleAlert } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router';
import { ReportThemes } from '@/features/insights/ReportThemes';
import { formatDateTime } from '@/shared/i18n/dates';
import { useNumbers } from '@/shared/i18n/numbers';
import { ErrorState, Loading, Message } from '@/shared/ui/states';
import { DepartmentTable } from './DepartmentTable';
import { QuestionResults } from './QuestionResults';
import { useReport, type Report } from './reportApi';
import { TopicChart } from './TopicChart';

export function ReportPage() {
  const report = useReport(useParams().reportId!);
  if (report.isPending) return <Loading />;
  if (report.isError && !report.data) return <ErrorState error={report.error} onRetry={() => void report.refetch()} />;
  return <Results report={report.data} />;
}

function Results({ report }: { report: Report }) {
  const { t, i18n } = useTranslation();
  const { share } = useNumbers();
  const { title, endsAt, invitedCount, responseCount, topics, questions, departments } = report;
  return (
    <>
      <Link to="/reports" className="text-sm font-semibold text-cobalt-700 underline underline-offset-4">{t('reports.back')}</Link>
      <h1 className="mt-3 text-3xl font-semibold break-words">{title}</h1>
      <p className="mt-2 text-muted">{t('surveys.endDate', { date: formatDateTime(endsAt, i18n.language) })}</p>
      {responseCount === 0 ? (
        <div className="mt-8"><Message title={t('reports.nobodyTitle')} text={t('reports.nobodyText', { count: invitedCount })} /></div>
      ) : (
        <>
          <p className="mt-6 flex flex-wrap gap-x-5 text-lg">
            <strong className="font-semibold">{t('surveys.responseCount', { count: responseCount })}</strong>
            {invitedCount > 0 && <span className="text-muted">{t('reports.participation', { share: share(responseCount, invitedCount) })}</span>}
          </p>
          {report.isParticipationLow && (
            <p className="mt-4 flex max-w-3xl gap-3 rounded-xl bg-coral/10 p-4">
              <TriangleAlert className="mt-0.5 size-5 shrink-0 text-coral-700" aria-hidden />
              {t('reports.low')}
            </p>
          )}
          {topics.length > 0 && <Section title={t('reports.topics')} text={t('reports.topicsText')}><TopicChart topics={topics} /></Section>}
          {report.analysis && (
            <Section title={t('insights.title')} text={t('insights.text')}>
              <ReportThemes surveyId={report.id} analysis={report.analysis} themes={report.themes} toReview={report.themesToReview} />
            </Section>
          )}
          <Section title={t('reports.departments')} text={t(departments ? 'reports.departmentsText' : 'reports.noDepartments')}>
            {departments && <DepartmentTable departments={departments} />}
          </Section>
          <Section title={t('surveys.questions')}><QuestionResults questions={questions} /></Section>
        </>
      )}
    </>
  );
}

const Section = ({ title, text, children }: { title: string; text?: string; children: ReactNode }) => (
  <section className="mt-12">
    <h2 className="text-2xl font-semibold">{title}</h2>
    {text && <p className="mt-1 max-w-2xl text-muted">{text}</p>}
    {children && <div className="mt-5">{children}</div>}
  </section>
);

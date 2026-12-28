import { TriangleAlert } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router';
import { ReportThemes } from '@/features/insights/ReportThemes';
import { formatDateTime } from '@/shared/i18n/dates';
import { useNumbers } from '@/shared/i18n/numbers';
import { Banner } from '@/shared/ui/Banner';
import { ErrorState, Loading, Message } from '@/shared/ui/states';
import { DepartmentTable } from './DepartmentTable';
import { QuestionResults } from './QuestionResults';
import { useReport, type Report } from './reportApi';
import { ReportSections, type ReportSection } from './ReportSections';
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
  const { title, endsAt, invitedCount, responseCount } = report;
  return (
    <>
      <Link to="/reports" className="mb-4 inline-block rounded text-sm font-semibold text-cobalt-700 underline underline-offset-4">{t('reports.back')}</Link>
      <Banner title={title}>
        <p className="mt-2 text-white/80">{t('surveys.endDate', { date: formatDateTime(endsAt, i18n.language) })}</p>
        {responseCount > 0 && (
          <div className="mt-7 max-w-sm">
            <p className="flex flex-wrap justify-between gap-x-5 text-lg">
              <strong className="font-semibold">{t('surveys.responseCount', { count: responseCount })}</strong>
              {invitedCount > 0 && <span>{t('reports.participation', { share: share(responseCount, invitedCount) })}</span>}
            </p>
            {invitedCount > 0 && (
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/20" aria-hidden>
                <div className="grow h-full rounded-full bg-turquoise" style={{ width: `${Math.min(100, (responseCount / invitedCount) * 100)}%`, flex: 'none' }} />
              </div>
            )}
          </div>
        )}
      </Banner>
      {responseCount === 0 ? (
        <div className="mt-8"><Message title={t('reports.nobodyTitle')} text={t('reports.nobodyText', { count: invitedCount })} /></div>
      ) : (
        <>
          {report.isParticipationLow && (
            <p className="mt-6 flex max-w-3xl gap-3 rounded-xl bg-coral/10 p-4">
              <TriangleAlert className="mt-0.5 size-5 shrink-0 text-coral-700" aria-hidden />
              {t('reports.low')}
            </p>
          )}
          <Sections report={report} />
        </>
      )}
    </>
  );
}

function Sections({ report: { id, topics, questions, departments, analysis, themes, themesToReview } }: { report: Report }) {
  const { t } = useTranslation();
  const sections: (ReportSection | false)[] = [
    topics.length > 0 && { id: 'topics', label: t('reports.topics'), title: t('reports.topics'), text: t('reports.topicsText'), content: <TopicChart topics={topics} /> },
    analysis !== null && {
      id: 'analysis', label: t('insights.name'), title: t('insights.title'), text: t('insights.text'), highlighted: true,
      content: <ReportThemes surveyId={id} analysis={analysis} themes={themes} toReview={themesToReview} />,
    },
    {
      id: 'departments', label: t('reports.departments'), title: t('reports.departments'), text: t(departments ? 'reports.departmentsText' : 'reports.noDepartments'),
      content: departments && <DepartmentTable departments={departments} />,
    },
    { id: 'questions', label: t('surveys.questions'), title: t('surveys.questions'), content: <QuestionResults questions={questions} /> },
  ];
  return <ReportSections sections={sections.filter((section) => section !== false)} />;
}

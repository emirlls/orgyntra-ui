import { Check, ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { useMe } from '@/features/auth/meApi';
import { useCan } from '@/features/company/companyApi';
import { useMembers, useUnits } from '@/features/people/peopleApi';
import { useReports } from '@/features/reports/reportApi';
import { ReportList } from '@/features/reports/ReportList';
import { useMySurveys } from '@/features/surveys/surveyApi';
import { Permissions } from '@/shared/domain/permissions';
import { formatDateTime } from '@/shared/i18n/dates';
import { Banner } from '@/shared/ui/Banner';
import { buttonClass } from '@/shared/ui/Button';
import { ErrorState, Loading, Message } from '@/shared/ui/states';

export function HomePage() {
  const { t } = useTranslation();
  const { data: me } = useMe();
  const manage = useCan(Permissions.managePeople);
  const viewReports = useCan(Permissions.viewReports);
  return (
    <>
      <div className="mb-8"><Banner title={t('home.hello', { name: me?.name ?? '' })}><Waiting /></Banner></div>
      {manage && <Setup />}
      <OpenSurveys />
      {viewReports && <LatestReports />}
    </>
  );
}

/** Room for the line is kept, so the page does not jump once it is known. */
function Waiting() {
  const { t } = useTranslation();
  const waiting = useMySurveys().data?.filter((survey) => !survey.hasAnswered).length;
  return <p className="mt-3 min-h-7 text-lg text-white/85">{waiting !== undefined && t('home.waiting', { count: waiting })}</p>;
}

/** Surveys this member may answer now. */
function OpenSurveys() {
  const { t, i18n } = useTranslation();
  const surveys = useMySurveys();
  if (surveys.isPending) return <Loading />;
  if (surveys.isError) return <ErrorState error={surveys.error} onRetry={() => void surveys.refetch()} />;
  if (surveys.data.length === 0) return <Message title={t('home.emptyTitle')} text={t('home.emptyText')} />;
  return (
    <section>
      <h2 className="mb-3 text-xl font-semibold">{t('home.openSurveys')}</h2>
      <ul className="space-y-3">
        {surveys.data.map((survey) => (
          <li key={survey.id} className="flex flex-wrap items-center gap-x-6 gap-y-4 rounded-xl border border-line bg-white p-5">
            <div className="min-w-0 flex-1 basis-64">
            <h3 className="text-lg font-semibold break-words">{survey.title}</h3>
            {survey.description && <p className="mt-1 max-w-2xl break-words whitespace-pre-line">{survey.description}</p>}
            <p className="mt-2 text-sm text-muted">{t('surveys.ends', { date: formatDateTime(survey.endsAt, i18n.language) })}</p>
            {survey.hasAnswered && <p className="mt-2 flex items-center gap-1.5 text-sm font-medium text-cobalt-700"><Check className="size-5" aria-hidden />{t('home.answered')}</p>}
            </div>
            <Link to={`/my-surveys/${survey.id}`} aria-label={`${t(survey.hasAnswered ? 'answers.update' : 'home.answer')}: ${survey.title}`} className={buttonClass(survey.hasAnswered ? 'secondary' : 'primary')}>
              {t(survey.hasAnswered ? 'answers.update' : 'home.answer')}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Only once there is a report; a failure here is no reason to disturb the rest of the page. */
function LatestReports() {
  const { t } = useTranslation();
  const latest = useReports().data?.pages[0]?.items.slice(0, 3) ?? [];
  if (latest.length === 0) return null;
  return (
    <section className="mt-10">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="text-xl font-semibold">{t('home.latestReports')}</h2>
        <Link to="/reports" className="font-semibold text-cobalt-700 underline underline-offset-4">{t('reports.back')}</Link>
      </div>
      <ReportList reports={latest} />
    </section>
  );
}

/** What a new company still lacks; gone once everything is there. */
function Setup() {
  const { t } = useTranslation();
  const departments = useUnits('departments');
  const teams = useUnits('teams');
  const members = useMembers({});
  if (!departments.data || !teams.data || !members.data) return null;

  const steps = [
    { to: '/departments', key: 'departments', done: departments.data.length > 0 },
    { to: '/teams', key: 'teams', done: teams.data.length > 0 },
    { to: '/members', key: 'members', done: (members.data.pages[0]?.totalCount ?? 0) > 1 },
  ] as const;
  if (steps.every((step) => step.done)) return null;

  return (
    <section className="mb-8 rounded-xl bg-cobalt-50 p-6">
      <h2 className="text-xl font-semibold">{t('home.setupTitle')}</h2>
      <p className="mt-1 text-muted">{t('home.setupText')}</p>
      <ul className="mt-4 divide-y divide-cobalt-100">
        {steps.map(({ to, key, done }) => (
          <li key={key}>
            <Link to={to} className="flex items-center gap-4 rounded py-3.5">
              <span className="flex-1">
                <span className="block font-semibold">{t(`home.${key}`)}</span>
                <span className="block text-sm text-muted">{t(`home.${key}Text`)}</span>
              </span>
              {done ? (
                <span className="flex items-center gap-1.5 text-sm font-medium text-cobalt-700"><Check className="size-5" aria-hidden />{t('home.done')}</span>
              ) : (
                <ChevronRight className="size-5 text-cobalt-700" aria-hidden />
              )}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

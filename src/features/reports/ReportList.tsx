import { ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { formatDateTime } from '@/shared/i18n/dates';
import { useNumbers } from '@/shared/i18n/numbers';
import type { ReportListItem } from './reportApi';

export function ReportList({ reports }: { reports: ReportListItem[] }) {
  const { t, i18n } = useTranslation();
  const { share } = useNumbers();
  return (
    <ul className="divide-y divide-line rounded-xl border border-line bg-white px-4 sm:px-5">
      {reports.map(({ id, title, endsAt, invitedCount, responseCount, themesToReview }) => (
        <li key={id}>
          <Link to={`/reports/${id}`} className="group flex flex-wrap items-center gap-x-4 gap-y-1 rounded py-4 transition-colors hover:text-cobalt-700">
            <span className="min-w-0 flex-1 basis-56">
              <span className="block truncate font-semibold">{title}</span>
              <span className="block text-sm text-muted">{t('surveys.endDate', { date: formatDateTime(endsAt, i18n.language) })}</span>
            </span>
            {themesToReview > 0 && <span className="rounded-full bg-cobalt-700 px-3 py-0.5 text-sm font-medium text-white">{t('insights.toReview', { count: themesToReview })}</span>}
            <span className="text-sm text-muted">{t('reports.participation', { share: share(responseCount, invitedCount) })}</span>
            <ChevronRight className="hidden size-5 text-cobalt-700 transition-transform group-hover:translate-x-1 sm:block" aria-hidden />
          </Link>
        </li>
      ))}
    </ul>
  );
}

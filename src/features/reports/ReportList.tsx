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
    <ul className="divide-y divide-line border-y border-line">
      {reports.map(({ id, title, endsAt, invitedCount, responseCount }) => (
        <li key={id}>
          <Link to={`/reports/${id}`} className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded px-2 py-3.5 hover:bg-cobalt-50">
            <span className="min-w-0 flex-1 basis-56">
              <span className="block truncate font-semibold">{title}</span>
              <span className="block text-sm text-muted">{t('surveys.endDate', { date: formatDateTime(endsAt, i18n.language) })}</span>
            </span>
            <span className="text-sm text-muted">{t('reports.participation', { share: share(responseCount, invitedCount) })}</span>
            <ChevronRight className="size-5 text-cobalt-700" aria-hidden />
          </Link>
        </li>
      ))}
    </ul>
  );
}

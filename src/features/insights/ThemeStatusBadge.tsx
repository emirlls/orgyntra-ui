import { useTranslation } from 'react-i18next';
import { cx } from '@/shared/ui/cx';
import type { ThemeStatus } from './insightApi';

const looks: Record<ThemeStatus, string> = {
  Draft: 'border border-line bg-white text-muted',
  Published: 'bg-cobalt-700 text-white',
  Rejected: 'bg-line/60 text-ink',
};

export function ThemeStatusBadge({ status }: { status: ThemeStatus }) {
  const { t } = useTranslation();
  return <span className={cx('rounded-full px-3 py-0.5 text-sm font-medium', looks[status])}>{t(`insights.status.${status}`)}</span>;
}

import { useTranslation } from 'react-i18next';
import type { SurveyStatus } from '@/shared/domain/surveys';
import { cx } from '@/shared/ui/cx';

const looks: Record<SurveyStatus, string> = {
  Draft: 'border border-line bg-white text-muted',
  Published: 'bg-cobalt-700 text-white',
  Closed: 'bg-line/60 text-ink',
};

export function StatusBadge({ status }: { status: SurveyStatus }) {
  const { t } = useTranslation();
  return <span className={cx('inline-block rounded-full px-3 py-0.5 text-sm font-medium whitespace-nowrap', looks[status])}>{t(`surveys.status.${status}`)}</span>;
}

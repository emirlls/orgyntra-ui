import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/ui/Button';
import { ErrorState, Loading, Message, PageHeader } from '@/shared/ui/states';
import { useReports } from './reportApi';
import { ReportList } from './ReportList';

export function ReportsPage() {
  const { t } = useTranslation();
  const reports = useReports();
  const items = reports.data?.pages.flatMap((page) => page.items) ?? [];
  return (
    <>
      <PageHeader title={t('reports.title')} text={t('reports.text')} />
      {reports.isPending ? (
        <Loading />
      ) : reports.isError ? (
        <ErrorState error={reports.error} onRetry={() => void reports.refetch()} />
      ) : items.length === 0 ? (
        <Message title={t('reports.emptyTitle')} text={t('reports.emptyText')} />
      ) : (
        <ReportList reports={items} />
      )}
      {reports.hasNextPage && (
        <Button look="secondary" className="mt-4" busy={reports.isFetchingNextPage} onClick={() => void reports.fetchNextPage()}>{t('members.more')}</Button>
      )}
    </>
  );
}

import { useTranslation } from 'react-i18next';
import { formatDateTime } from '@/shared/i18n/dates';
import { Button } from '@/shared/ui/Button';
import { ErrorState, Loading, Message, PageHeader } from '@/shared/ui/states';
import { useAuditLog, usePlatformAuditLog, type AuditEntry } from './auditApi';

export function AuditLogPage() {
  const { t } = useTranslation();
  return <LogPage text={t('audit.text')} log={useAuditLog()} />;
}

export function PlatformAuditLogPage() {
  const { t } = useTranslation();
  return <LogPage text={t('audit.platformText')} log={usePlatformAuditLog()} />;
}

function LogPage({ text, log }: { text: string; log: ReturnType<typeof useAuditLog> }) {
  const { t } = useTranslation();
  const entries = log.data?.pages.flatMap((page) => page.items) ?? [];
  return (
    <>
      <PageHeader title={t('audit.title')} text={text} />
      {log.isPending ? (
        <Loading />
      ) : log.isError ? (
        <ErrorState error={log.error} onRetry={() => void log.refetch()} />
      ) : entries.length === 0 ? (
        <Message title={t('audit.emptyTitle')} text={t('audit.emptyText')} />
      ) : (
        <ol className="divide-y divide-line rounded-2xl border border-line bg-surface px-4 sm:px-5">
          {entries.map((entry) => <Entry key={entry.id} entry={entry} />)}
        </ol>
      )}
      {log.hasNextPage && (
        <Button look="secondary" className="mt-4" busy={log.isFetchingNextPage} onClick={() => void log.fetchNextPage()}>{t('members.more')}</Button>
      )}
    </>
  );
}

function Entry({ entry: { action, actor, actorName, occurredAt, subject, person, role } }: { entry: AuditEntry }) {
  const { t, i18n } = useTranslation();
  const names = { subject, person: person || t('audit.someone'), role: role && t(`roles.${role}`) };
  return (
    <li className="gap-x-6 py-3 sm:grid sm:grid-cols-[1fr_auto]">
      <p className="min-w-0 font-medium break-words">{t(`audit.actions.${action}`, names)}</p>
      <time dateTime={occurredAt} className="text-sm text-muted sm:row-span-2">{formatDateTime(occurredAt, i18n.language)}</time>
      <p className="text-sm text-muted">{actor === 'Person' ? actorName || t('audit.someone') : t(`audit.actors.${actor}`)}</p>
    </li>
  );
}

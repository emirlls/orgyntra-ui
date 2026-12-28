import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { errorText } from '@/shared/api/errors';
import { formatDateTime } from '@/shared/i18n/dates';
import { Button } from '@/shared/ui/Button';
import { ConfirmDialog } from '@/shared/ui/Dialog';
import { InviteAdminDialog } from './CompanyDialogs';
import { useReopen, useSuspend, type PlatformCompany } from './platformApi';

export function CompanyRow({ company: { id, name, creationTime, suspendedAt, memberCount, surveyCount, responseCount } }: { company: PlatformCompany }) {
  const { t, i18n } = useTranslation();
  const [dialog, setDialog] = useState<'suspend' | 'invite'>();
  const suspend = useSuspend(id);
  const reopen = useReopen(id);
  const close = () => setDialog(undefined);
  const onError = (error: unknown) => toast.error(errorText(error));

  return (
    <li className="flex flex-wrap items-center gap-x-6 gap-y-3 py-4">
      <div className="min-w-0 flex-1 basis-64">
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="font-semibold break-words">{name}</span>
          {suspendedAt && <span className="rounded-full bg-line/60 px-3 py-0.5 text-sm font-medium">{t('platform.suspended')}</span>}
        </p>
        <p className="text-sm text-muted">
          {t(suspendedAt ? 'platform.suspendedAt' : 'platform.openedAt', { date: formatDateTime(suspendedAt ?? creationTime, i18n.language) })}
        </p>
        <p className="mt-1 flex flex-wrap gap-x-4 text-sm">
          {memberCount === 0 ? <span>{t('platform.nobody')}</span> : <span>{t('platform.memberCount', { count: memberCount })}</span>}
          <span>{t('platform.surveyCount', { count: surveyCount })}</span>
          <span>{t('platform.responseCount', { count: responseCount })}</span>
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        {memberCount === 0 && !suspendedAt && (
          <Button look="quiet" aria-label={t('platform.inviteOf', { name })} onClick={() => setDialog('invite')}>{t('platform.invite')}</Button>
        )}
        {suspendedAt ? (
          <Button look="secondary" aria-label={t('platform.reopenOf', { name })} busy={reopen.isPending} onClick={() => reopen.mutate(undefined, { onSuccess: () => toast.success(t('platform.reopened')), onError })}>
            {t('platform.reopen')}
          </Button>
        ) : (
          <Button look="secondary" aria-label={t('platform.suspendOf', { name })} onClick={() => setDialog('suspend')}>{t('platform.suspend')}</Button>
        )}
      </div>
      {dialog === 'invite' && <InviteAdminDialog companyId={id} name={name} onClose={close} />}
      {dialog === 'suspend' && (
        <ConfirmDialog
          title={t('platform.suspendTitle', { name })}
          text={t('platform.suspendText')}
          action={t('platform.suspend')}
          busy={suspend.isPending}
          onClose={close}
          onConfirm={() => suspend.mutate(undefined, { onSuccess: () => { toast.success(t('platform.suspendDone')); close(); }, onError })}
        />
      )}
    </li>
  );
}

import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { errorText } from '@/shared/api/errors';
import { Button } from '@/shared/ui/Button';
import type { IssuedLink } from './InviteDialog';
import { useCancelInvitation, useInvitations, useRenewInvitation } from './peopleApi';

export function PendingInvitations({ onIssued }: { onIssued: (link: IssuedLink) => void }) {
  const { t, i18n } = useTranslation();
  const invitations = useInvitations(true);
  const renew = useRenewInvitation();
  const cancel = useCancelInvitation();
  const onError = (error: unknown) => toast.error(errorText(error));
  if (!invitations.data?.length) return null;

  return (
    <section className="mb-10 rounded-xl bg-cobalt-50 px-5 py-4">
      <h2 className="text-lg font-semibold">{t('invitations.title')}</h2>
      <ul className="mt-2 divide-y divide-cobalt-100">
        {invitations.data.map((invitation) => (
          <li key={invitation.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-2.5">
            <span className="min-w-0 flex-1 basis-56">
              <span className="block truncate font-medium">{invitation.email}</span>
              <span className="block text-sm text-muted">
                {t(`roles.${invitation.role}`)},{' '}
                {invitation.isExpired ? (
                  <strong className="font-semibold text-coral-700">{t('invitations.expired')}</strong>
                ) : (
                  t('invitations.expires', { date: new Date(invitation.expiresAt).toLocaleDateString(i18n.language, { day: 'numeric', month: 'long' }) })
                )}
              </span>
            </span>
            <span className="-ml-4 flex sm:ml-0">
              <Button look="quiet" disabled={renew.isPending} onClick={() => renew.mutate(invitation.id, { onSuccess: ({ token }) => onIssued({ email: invitation.email, token }), onError })}>
                {t('invitations.renew')}
              </Button>
              <Button look="quiet" disabled={cancel.isPending} onClick={() => cancel.mutate(invitation.id, { onSuccess: () => toast.success(t('invitations.cancelled')), onError })}>
                {t('invitations.cancel')}
              </Button>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

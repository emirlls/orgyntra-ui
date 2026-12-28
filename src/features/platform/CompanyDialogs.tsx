import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { z } from 'zod';
import { companySchema, email } from '@/features/auth/schemas';
import { Button } from '@/shared/ui/Button';
import { Dialog, DialogActions } from '@/shared/ui/Dialog';
import { Input } from '@/shared/ui/Field';
import { FormError } from '@/shared/ui/states';
import { useInviteAdmin, useOpenCompany } from './platformApi';

const openSchema = z.object({ companyName: companySchema.shape.companyName, email });
const inviteSchema = z.object({ email });

/** The company exists at once; its first administrator joins by the link in the e-mail. */
export function OpenCompanyDialog({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation();
  const open = useOpenCompany();
  const form = useForm<z.infer<typeof openSchema>>({ resolver: zodResolver(openSchema), defaultValues: { companyName: '', email: '' } });
  const { errors } = form.formState;
  const submit = form.handleSubmit((input) =>
    open.mutate({ name: input.companyName, email: input.email }, {
      onSuccess: () => {
        toast.success(t('invitations.sent', { email: input.email }));
        onClose();
      },
    }));
  return (
    <Dialog title={t('platform.openTitle')} text={t('platform.openText')} onClose={onClose}>
      <form noValidate className="space-y-5" onSubmit={submit}>
        <Input label={t('auth.companyName')} autoFocus error={errors.companyName && t(errors.companyName.message!)} {...form.register('companyName')} />
        <Input label={t('platform.adminEmail')} type="email" autoComplete="off" error={errors.email && t(errors.email.message!)} {...form.register('email')} />
        <FormError error={open.error} />
        <DialogActions>
          <Button look="secondary" onClick={onClose}>{t('common.cancel')}</Button>
          <Button type="submit" busy={open.isPending}>{t('platform.openAction')}</Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}

export function InviteAdminDialog({ companyId, name, onClose }: { companyId: string; name: string; onClose: () => void }) {
  const { t } = useTranslation();
  const invite = useInviteAdmin(companyId);
  const form = useForm<z.infer<typeof inviteSchema>>({ resolver: zodResolver(inviteSchema), defaultValues: { email: '' } });
  const { errors } = form.formState;
  const submit = form.handleSubmit((input) =>
    invite.mutate(input.email, {
      onSuccess: () => {
        toast.success(t('invitations.sent', { email: input.email }));
        onClose();
      },
    }));
  return (
    <Dialog title={t('platform.inviteTitle', { name })} text={t('platform.inviteText')} onClose={onClose}>
      <form noValidate className="space-y-5" onSubmit={submit}>
        <Input label={t('platform.adminEmail')} type="email" autoComplete="off" autoFocus error={errors.email && t(errors.email.message!)} {...form.register('email')} />
        <FormError error={invite.error} />
        <DialogActions>
          <Button look="secondary" onClick={onClose}>{t('common.cancel')}</Button>
          <Button type="submit" busy={invite.isPending}>{t('invitations.create')}</Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { email as emailSchema } from '@/features/auth/schemas';
import type { Role } from '@/shared/domain/people';
import { Button } from '@/shared/ui/Button';
import { Dialog, DialogActions } from '@/shared/ui/Dialog';
import { Input } from '@/shared/ui/Field';
import { FormError } from '@/shared/ui/states';
import { RoleSelect, UnitSelect } from './MemberFields';
import { useInvite } from './peopleApi';

export function InviteDialog({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<Role>('Employee');
  const [departmentId, setDepartmentId] = useState<string | null>(null);
  const [teamId, setTeamId] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string>();
  const invite = useInvite();

  return (
    <Dialog title={t('invitations.formTitle')} text={t('invitations.formText')} onClose={onClose}>
      <form
        noValidate
        className="space-y-5"
        onSubmit={(event) => {
          event.preventDefault();
          const checked = emailSchema.safeParse(email);
          setEmailError(checked.success ? undefined : t('validation.email'));
          if (checked.success) {
            invite.mutate({ email: checked.data, role, departmentId, teamId }, {
              onSuccess: () => {
                toast.success(t('invitations.sent', { email: checked.data }));
                onClose();
              },
            });
          }
        }}
      >
        <Input label={t('auth.email')} type="email" autoComplete="off" autoFocus value={email} error={emailError} onChange={(event) => setEmail(event.target.value)} />
        <RoleSelect value={role} onChange={setRole} />
        <div className="grid gap-5 sm:grid-cols-2">
          <UnitSelect kind="departments" value={departmentId} onChange={setDepartmentId} />
          <UnitSelect kind="teams" value={teamId} onChange={setTeamId} />
        </div>
        <FormError error={invite.error} />
        <DialogActions>
          <Button look="secondary" onClick={onClose}>{t('common.cancel')}</Button>
          <Button type="submit" busy={invite.isPending}>{t('invitations.create')}</Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}

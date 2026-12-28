import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { errorText } from '@/shared/api/errors';
import { fullName } from '@/shared/domain/people';
import { Button } from '@/shared/ui/Button';
import { ConfirmDialog, Dialog, DialogActions } from '@/shared/ui/Dialog';
import { FormError } from '@/shared/ui/states';
import { RoleSelect, UnitSelect } from './MemberFields';
import { useRemoveMember, useUpdateMember, type Member } from './peopleApi';

export function EditMemberDialog({ member, onClose }: { member: Member; onClose: () => void }) {
  const { t } = useTranslation();
  const [role, setRole] = useState(member.role);
  const [departmentId, setDepartmentId] = useState(member.departmentId);
  const [removing, setRemoving] = useState(false);
  const update = useUpdateMember();
  const remove = useRemoveMember();
  const name = fullName(member);

  if (removing) {
    return (
      <ConfirmDialog
        title={t('members.removeTitle', { name })}
        text={t('members.removeText')}
        action={t('members.remove')}
        busy={remove.isPending}
        onClose={onClose}
        onConfirm={() =>
          remove.mutate(member.id, {
            onSuccess: () => {
              toast.success(t('members.removed'));
              onClose();
            },
            onError: (error) => toast.error(errorText(error)),
          })
        }
      />
    );
  }
  return (
    <Dialog title={name} text={member.email} onClose={onClose}>
      <form
        className="space-y-5"
        onSubmit={(event) => {
          event.preventDefault();
          update.mutate({ id: member.id, role, departmentId }, {
            onSuccess: () => {
              toast.success(t('common.saved'));
              onClose();
            },
          });
        }}
      >
        <RoleSelect value={role} onChange={setRole} />
        <UnitSelect kind="departments" value={departmentId} onChange={setDepartmentId} />
        <FormError error={update.error} />
        <DialogActions>
          <Button look="quiet" className="mr-auto text-coral-700" onClick={() => setRemoving(true)}>{t('members.remove')}</Button>
          <Button type="submit" busy={update.isPending}>{t('common.save')}</Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}

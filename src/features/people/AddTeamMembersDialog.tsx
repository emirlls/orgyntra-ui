import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Button } from '@/shared/ui/Button';
import { Dialog, DialogActions } from '@/shared/ui/Dialog';
import { FormError } from '@/shared/ui/states';
import { MemberPicker } from './MemberPicker';
import { useAddTeamMembers, type Unit } from './peopleApi';

export function AddTeamMembersDialog({ team, onClose }: { team: Unit; onClose: () => void }) {
  const { t } = useTranslation();
  const [chosen, setChosen] = useState<string[]>([]);
  const add = useAddTeamMembers(team.id);

  return (
    <Dialog title={t('teams.addTitle', { team: team.name })} onClose={onClose}>
      <MemberPicker chosen={chosen} onChange={setChosen} isIn={(member) => member.teamIds.includes(team.id)} />
      <div className="mt-4"><FormError error={add.error} /></div>
      <DialogActions>
        <Button look="secondary" onClick={onClose}>{t('common.cancel')}</Button>
        <Button
          busy={add.isPending}
          disabled={chosen.length === 0}
          onClick={() =>
            add.mutate(chosen, {
              onSuccess: () => {
                toast.success(t('teams.added'));
                onClose();
              },
            })
          }
        >
          {chosen.length === 0 ? t('teams.addNone') : t('teams.add', { count: chosen.length })}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

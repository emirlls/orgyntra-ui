import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { fullName } from '@/shared/domain/people';
import { Button } from '@/shared/ui/Button';
import { Dialog, DialogActions } from '@/shared/ui/Dialog';
import { Input } from '@/shared/ui/Field';
import { FormError, Loading } from '@/shared/ui/states';
import { useAddTeamMembers, useMembers, type Unit } from './peopleApi';
import { useDebounced } from './useDebounced';

export function AddTeamMembersDialog({ team, onClose }: { team: Unit; onClose: () => void }) {
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
  const [chosen, setChosen] = useState<string[]>([]);
  const members = useMembers({ filter: useDebounced(search.trim()) || undefined });
  const add = useAddTeamMembers(team.id);
  const candidates = members.data?.pages.flatMap((page) => page.items).filter((member) => !member.teamIds.includes(team.id));

  return (
    <Dialog title={t('teams.addTitle', { team: team.name })} onClose={onClose}>
      <Input label={t('members.search')} type="search" value={search} onChange={(event) => setSearch(event.target.value)} />
      <div className="mt-4 h-64 overflow-y-auto border-y border-line">
        {!candidates ? (
          <div className="py-4"><Loading /></div>
        ) : candidates.length === 0 && !members.hasNextPage ? (
          <p className="py-8 text-center text-muted">{t('teams.noMatch')}</p>
        ) : (
          <ul>
            {candidates.map((member) => (
              <li key={member.id}>
                <label className="flex cursor-pointer items-center gap-3 rounded px-2 py-2.5 hover:bg-cobalt-50">
                  <input
                    type="checkbox"
                    className="size-5 accent-cobalt-700"
                    checked={chosen.includes(member.id)}
                    onChange={(event) => setChosen(event.target.checked ? [...chosen, member.id] : chosen.filter((id) => id !== member.id))}
                  />
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{fullName(member)}</span>
                    <span className="block truncate text-sm text-muted">{member.email}</span>
                  </span>
                </label>
              </li>
            ))}
          </ul>
        )}
        {members.hasNextPage && (
          <Button look="quiet" className="w-full" busy={members.isFetchingNextPage} onClick={() => void members.fetchNextPage()}>{t('members.more')}</Button>
        )}
      </div>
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

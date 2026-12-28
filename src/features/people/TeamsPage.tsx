import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { NavLink, useNavigate, useParams } from 'react-router';
import { toast } from 'sonner';
import { useCan } from '@/features/company/companyApi';
import { errorText } from '@/shared/api/errors';
import { fullName } from '@/shared/domain/people';
import { Permissions } from '@/shared/domain/permissions';
import { Button } from '@/shared/ui/Button';
import { cx } from '@/shared/ui/cx';
import { ErrorState, Loading, Message, PageHeader } from '@/shared/ui/states';
import { AddTeamMembersDialog } from './AddTeamMembersDialog';
import { useMembers, useRemoveTeamMember, useUnits, type Unit } from './peopleApi';
import { DeleteUnitDialog, UnitNameDialog } from './UnitDialogs';

export function TeamsPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { teamId } = useParams();
  const manage = useCan(Permissions.managePeople);
  const teams = useUnits('teams');
  const [creating, setCreating] = useState(false);
  const selected = teams.data?.find((team) => team.id === teamId);
  const create = manage && <Button onClick={() => setCreating(true)}>{t('teams.create')}</Button>;

  return (
    <>
      <PageHeader title={t('teams.title')} text={t('teams.text')}>{teams.data?.length ? create : null}</PageHeader>
      {teams.isPending ? (
        <Loading />
      ) : teams.isError ? (
        <ErrorState error={teams.error} onRetry={() => void teams.refetch()} />
      ) : teams.data.length === 0 ? (
        <Message title={t('teams.emptyTitle')} text={t('teams.emptyText')}>{create}</Message>
      ) : (
        <div className="grid gap-8 md:grid-cols-[16rem_1fr]">
          <nav aria-label={t('teams.title')}>
            <ul className="space-y-1">
              {teams.data.map((team) => (
                <li key={team.id}>
                  <NavLink
                    to={`/teams/${team.id}`}
                    className={({ isActive }) => cx('flex items-center justify-between gap-3 rounded-md px-3 py-2.5', isActive ? 'bg-cobalt-100 font-semibold text-cobalt-900' : 'hover:bg-cobalt-50')}
                  >
                    <span className="truncate">{team.name}</span>
                    <span className="text-sm text-muted">{team.memberCount}</span>
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
          {selected ? (
            <TeamDetails key={selected.id} team={selected} manage={manage} />
          ) : (
            <Message title={t(teamId && !teams.isFetching ? 'teams.missing' : 'teams.chooseTitle')} text={t('teams.chooseText')} />
          )}
        </div>
      )}
      {creating && <UnitNameDialog kind="teams" onClose={() => setCreating(false)} onSaved={(id) => void navigate(`/teams/${id}`)} />}
    </>
  );
}

function TeamDetails({ team, manage }: { team: Unit; manage: boolean }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const members = useMembers({ teamId: team.id });
  const remove = useRemoveTeamMember(team.id);
  const [dialog, setDialog] = useState<'rename' | 'delete' | 'add'>();
  const close = () => setDialog(undefined);
  const people = members.data?.pages.flatMap((page) => page.items) ?? [];

  return (
    <section aria-labelledby="team-name" className="min-w-0">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 id="team-name" className="min-w-0 text-2xl font-semibold break-words">{team.name}</h2>
        {manage && (
          <div className="flex flex-wrap gap-1">
            <Button look="quiet" onClick={() => setDialog('rename')}>{t('common.rename')}</Button>
            <Button look="quiet" onClick={() => setDialog('delete')}>{t('common.delete')}</Button>
            <Button look="secondary" onClick={() => setDialog('add')}>{t('teams.addMembers')}</Button>
          </div>
        )}
      </div>
      {members.isPending ? (
        <Loading />
      ) : members.isError ? (
        <ErrorState error={members.error} onRetry={() => void members.refetch()} />
      ) : people.length === 0 ? (
        <Message title={t('teams.nobodyTitle')} text={t('teams.nobodyText')} />
      ) : (
        <ul className="divide-y divide-line rounded-xl border border-line bg-white px-4 sm:px-5">
          {people.map((member) => (
            <li key={member.id} className="flex items-center gap-3 py-2.5">
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{fullName(member)}</span>
                <span className="block truncate text-sm text-muted">{member.email}</span>
              </span>
              {manage && (
                <Button
                  look="quiet"
                  aria-label={t('teams.removeOf', { name: fullName(member) })}
                  disabled={remove.isPending}
                  onClick={() =>
                    remove.mutate(member.id, {
                      onSuccess: () => toast.success(t('teams.removed')),
                      onError: (error) => toast.error(errorText(error)),
                    })
                  }
                >
                  {t('teams.remove')}
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
      {members.hasNextPage && (
        <Button look="secondary" className="mt-4" busy={members.isFetchingNextPage} onClick={() => void members.fetchNextPage()}>{t('members.more')}</Button>
      )}
      {dialog === 'rename' && <UnitNameDialog kind="teams" unit={team} onClose={close} />}
      {dialog === 'delete' && <DeleteUnitDialog kind="teams" unit={team} onClose={close} onDeleted={() => void navigate('/teams', { replace: true })} />}
      {dialog === 'add' && <AddTeamMembersDialog team={team} onClose={close} />}
    </section>
  );
}

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useCan } from '@/features/company/companyApi';
import { fullName } from '@/shared/domain/people';
import { Permissions } from '@/shared/domain/permissions';
import { Button } from '@/shared/ui/Button';
import { controlClass } from '@/shared/ui/Field';
import { ErrorState, Loading, Message, PageHeader } from '@/shared/ui/states';
import { EditMemberDialog } from './EditMemberDialog';
import { InvitationLinkDialog, InviteDialog, type IssuedLink } from './InviteDialog';
import { PendingInvitations } from './PendingInvitations';
import { useMembers, useUnits, type Member } from './peopleApi';
import { useDebounced } from './useDebounced';

export function MembersPage() {
  const { t } = useTranslation();
  const manage = useCan(Permissions.managePeople);
  const [search, setSearch] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [teamId, setTeamId] = useState('');
  const [inviting, setInviting] = useState(false);
  const [link, setLink] = useState<IssuedLink>();
  const [editing, setEditing] = useState<Member>();
  const departments = useUnits('departments');
  const teams = useUnits('teams');
  const members = useMembers({ filter: useDebounced(search.trim()) || undefined, departmentId: departmentId || undefined, teamId: teamId || undefined });
  const people = members.data?.pages.flatMap((page) => page.items) ?? [];
  const nameOf = (units: typeof teams.data, id: string | null) => units?.find((unit) => unit.id === id)?.name;

  return (
    <>
      <PageHeader title={t('members.title')} text={t('members.text')}>
        {manage && <Button onClick={() => setInviting(true)}>{t('members.invite')}</Button>}
      </PageHeader>
      {manage && <PendingInvitations onIssued={setLink} />}

      <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_13rem_13rem]">
        <input type="search" className={controlClass} aria-label={t('members.search')} placeholder={t('members.search')} value={search} onChange={(event) => setSearch(event.target.value)} />
        <select className={controlClass} aria-label={t('members.department')} value={departmentId} onChange={(event) => setDepartmentId(event.target.value)}>
          <option value="">{t('members.allDepartments')}</option>
          {departments.data?.map((unit) => <option key={unit.id} value={unit.id}>{unit.name}</option>)}
        </select>
        <select className={controlClass} aria-label={t('members.team')} value={teamId} onChange={(event) => setTeamId(event.target.value)}>
          <option value="">{t('members.allTeams')}</option>
          {teams.data?.map((unit) => <option key={unit.id} value={unit.id}>{unit.name}</option>)}
        </select>
      </div>

      {members.isPending ? (
        <Loading />
      ) : members.isError ? (
        <ErrorState error={members.error} onRetry={() => void members.refetch()} />
      ) : people.length === 0 ? (
        <Message title={t('members.noneTitle')} text={t('members.noneText')} />
      ) : (
        <>
          <p className="mb-2 text-sm text-muted" role="status">{t('members.count', { count: members.data.pages[0]?.totalCount ?? 0 })}</p>
          <ul className="divide-y divide-line border-y border-line">
            {people.map((member) => (
              <li key={member.id} className="grid grid-cols-[1fr_auto] items-center gap-x-4 py-3 md:grid-cols-[1.3fr_1fr_1fr_5.5rem]">
                <span className="min-w-0">
                  <span className="block truncate font-medium">{fullName(member)}</span>
                  <span className="block truncate text-sm text-muted">{member.email}</span>
                </span>
                <span className="row-start-2 min-w-0 text-sm md:row-start-auto">
                  <span className="block md:text-base">{t(`roles.${member.role}`)}</span>
                  <span className="block truncate text-muted">{nameOf(departments.data, member.departmentId) ?? t('members.noDepartment')}</span>
                </span>
                <span className="row-start-3 min-w-0 text-sm text-muted md:row-start-auto">
                  {member.teamIds.map((id) => nameOf(teams.data, id)).filter(Boolean).join(', ') || t('members.noTeam')}
                </span>
                {manage && (
                  <Button look="quiet" className="col-start-2 row-start-1 md:col-start-auto md:row-start-auto" aria-label={t('members.editOf', { name: fullName(member) })} onClick={() => setEditing(member)}>
                    {t('common.edit')}
                  </Button>
                )}
              </li>
            ))}
          </ul>
          {members.hasNextPage && (
            <Button look="secondary" className="mt-4" busy={members.isFetchingNextPage} onClick={() => void members.fetchNextPage()}>{t('members.more')}</Button>
          )}
        </>
      )}

      {inviting && (
        <InviteDialog
          onClose={() => setInviting(false)}
          onIssued={(issued) => {
            setInviting(false);
            setLink(issued);
          }}
        />
      )}
      {link && (
        <InvitationLinkDialog
          link={link}
          onClose={() => setLink(undefined)}
          onAnother={() => {
            setLink(undefined);
            setInviting(true);
          }}
        />
      )}
      {editing && <EditMemberDialog member={editing} onClose={() => setEditing(undefined)} />}
    </>
  );
}

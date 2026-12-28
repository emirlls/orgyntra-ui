import { Copy } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { MemberPicker } from '@/features/people/MemberPicker';
import { useUnits } from '@/features/people/peopleApi';
import { errorText } from '@/shared/api/errors';
import { fullName } from '@/shared/domain/people';
import { Button } from '@/shared/ui/Button';
import { Dialog, DialogActions } from '@/shared/ui/Dialog';
import { controlClass, Input } from '@/shared/ui/Field';
import { ErrorState, FormError, Loading } from '@/shared/ui/states';
import { joinUrl, useInvitees, useInviteToSurvey, useRemoveInvitee, useRemoveLink, useRenewLink, type Invitees } from './surveyApi';
import { useSurveyContext } from './SurveyPage';

const onError = (error: unknown) => toast.error(errorText(error));

export function InviteesTab() {
  const { t } = useTranslation();
  const { survey } = useSurveyContext();
  const invitees = useInvitees(survey.id);
  if (invitees.isPending) return <Loading />;
  if (invitees.isError) return <ErrorState error={invitees.error} onRetry={() => void invitees.refetch()} />;

  const { invitedCount, responseCount, linkCount } = invitees.data;
  const isClosed = survey.status === 'Closed';
  return (
    <>
      <p className="text-lg font-semibold" role="status">{t(isClosed ? 'surveys.wereInvited' : 'surveys.invitedCount', { count: invitedCount })}{survey.status !== 'Draft' && `, ${t('surveys.responseCount', { count: responseCount })}`}</p>
      <p className="mt-1 max-w-2xl text-muted">{t(isClosed ? 'surveys.closedInvitees' : 'surveys.inviteesText')}</p>
      <div className="mt-8 space-y-10">
        <Everyone id={survey.id} invitees={invitees.data} locked={isClosed} />
        <Teams id={survey.id} invitees={invitees.data} locked={isClosed} />
        <People id={survey.id} invitees={invitees.data} locked={isClosed} />
        {!isClosed && <InviteLink id={survey.id} code={invitees.data.inviteCode} count={linkCount} />}
      </div>
    </>
  );
}

interface PartProps {
  id: string;
  invitees: Invitees;
  locked: boolean;
}

function Everyone({ id, invitees: { everyoneId }, locked }: PartProps) {
  const { t } = useTranslation();
  const invite = useInviteToSurvey(id);
  const remove = useRemoveInvitee(id);
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-xl bg-cobalt-50 p-4">
      <input
        type="checkbox"
        className="mt-0.5 size-5 shrink-0 accent-cobalt-700"
        checked={everyoneId !== null}
        disabled={locked || invite.isPending || remove.isPending}
        onChange={() => (everyoneId ? remove.mutate(everyoneId, { onError }) : invite.mutate({ everyone: true }, { onError }))}
      />
      <span>
        <span className="block font-semibold">{t('surveys.everyone')}</span>
        <span className="block text-muted">{t('surveys.everyoneText')}</span>
      </span>
    </label>
  );
}

function Teams({ id, invitees, locked }: PartProps) {
  const { t } = useTranslation();
  const teams = useUnits('teams');
  const invite = useInviteToSurvey(id);
  const free = teams.data?.filter((team) => invitees.teams.every((invited) => invited.teamId !== team.id)) ?? [];
  return (
    <Part
      title={t('nav.teams')}
      text={t('surveys.teamsText')}
      action={
        !locked && free.length > 0 && (
          <select
            aria-label={t('surveys.addTeam')}
            className={`${controlClass} sm:w-56`}
            value=""
            disabled={invite.isPending}
            onChange={(event) => invite.mutate({ teamIds: [event.target.value] }, { onError })}
          >
            <option value="" disabled>{t('surveys.addTeam')}</option>
            {free.map((team) => <option key={team.id} value={team.id}>{team.name}</option>)}
          </select>
        )
      }
    >
      {invitees.teams.map((team) => <Invited key={team.id} surveyId={id} id={team.id} name={team.name} locked={locked} />)}
    </Part>
  );
}

function People({ id, invitees, locked }: PartProps) {
  const { t } = useTranslation();
  const [adding, setAdding] = useState(false);
  return (
    <Part title={t('surveys.people')} text={t('surveys.peopleText')} action={!locked && <Button look="secondary" onClick={() => setAdding(true)}>{t('teams.addMembers')}</Button>}>
      {invitees.members.map((member) => <Invited key={member.id} surveyId={id} id={member.id} name={fullName(member)} note={member.email} locked={locked} />)}
      {adding && <AddPeopleDialog id={id} invitees={invitees} onClose={() => setAdding(false)} />}
    </Part>
  );
}

function AddPeopleDialog({ id, invitees, onClose }: { id: string; invitees: Invitees; onClose: () => void }) {
  const { t } = useTranslation();
  const [chosen, setChosen] = useState<string[]>([]);
  const invite = useInviteToSurvey(id);
  return (
    <Dialog title={t('surveys.addPeople')} onClose={onClose}>
      <MemberPicker chosen={chosen} onChange={setChosen} isIn={(member) => invitees.members.some((invited) => invited.memberId === member.id)} />
      <div className="mt-4"><FormError error={invite.error} /></div>
      <DialogActions>
        <Button look="secondary" onClick={onClose}>{t('common.cancel')}</Button>
        <Button
          busy={invite.isPending}
          disabled={chosen.length === 0}
          onClick={() =>
            invite.mutate({ memberIds: chosen }, {
              onSuccess: () => {
                toast.success(t('surveys.invited'));
                onClose();
              },
            })
          }
        >
          {chosen.length === 0 ? t('teams.addNone') : t('surveys.invite', { count: chosen.length })}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

function InviteLink({ id, code, count }: { id: string; code: string | null; count: number }) {
  const { t } = useTranslation();
  const renew = useRenewLink(id);
  const remove = useRemoveLink(id);
  const busy = renew.isPending || remove.isPending;
  const create = () => renew.mutate(undefined, { onError });
  const copy = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      toast.success(t('surveys.copied'));
    } catch {
      toast.error(t('surveys.copyFailed'));
    }
  };

  return (
    <Part title={t('surveys.link')} text={t('surveys.linkText')} action={!code && <Button look="secondary" busy={busy} onClick={create}>{t('surveys.createLink')}</Button>}>
      {code && (
        <li className="py-4">
          <div className="flex flex-wrap items-end gap-3">
            <div className="min-w-0 flex-1 basis-64"><Input label={t('surveys.linkLabel')} readOnly value={joinUrl(code)} onFocus={(event) => event.target.select()} /></div>
            <Button onClick={() => void copy(joinUrl(code))}><Copy className="size-5" aria-hidden />{t('surveys.copy')}</Button>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-x-2">
            <span className="mr-auto text-sm text-muted">{t('surveys.linkCount', { count })}</span>
            <Button look="quiet" disabled={busy} onClick={create}>{t('surveys.renewLink')}</Button>
            <Button look="quiet" disabled={busy} onClick={() => remove.mutate(undefined, { onError })}>{t('surveys.removeLink')}</Button>
          </div>
        </li>
      )}
    </Part>
  );
}

const Part = ({ title, text, action, children }: { title: string; text: string; action: ReactNode; children: ReactNode }) => (
  <section>
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 className="text-xl font-semibold">{title}</h2>
        <p className="mt-1 max-w-xl text-muted">{text}</p>
      </div>
      {action}
    </div>
    <ul className="mt-3 divide-y divide-line border-t border-line">{children}</ul>
  </section>
);

function Invited({ surveyId, id, name, note, locked }: { surveyId: string; id: string; name: string; note?: string; locked: boolean }) {
  const { t } = useTranslation();
  const remove = useRemoveInvitee(surveyId);
  return (
    <li className="flex items-center gap-3 py-2.5">
      <span className="min-w-0 flex-1">
        <span className="block truncate font-medium">{name}</span>
        {note && <span className="block truncate text-sm text-muted">{note}</span>}
      </span>
      {!locked && <Button look="quiet" aria-label={t('surveys.uninviteOf', { name })} disabled={remove.isPending} onClick={() => remove.mutate(id, { onError })}>{t('surveys.uninvite')}</Button>}
    </li>
  );
}

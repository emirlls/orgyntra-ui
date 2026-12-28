import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, NavLink, Outlet, useBlocker, useNavigate, useOutletContext, useParams } from 'react-router';
import { toast } from 'sonner';
import { errorText } from '@/shared/api/errors';
import { formatDateTime } from '@/shared/i18n/dates';
import { Button } from '@/shared/ui/Button';
import { cx } from '@/shared/ui/cx';
import { ConfirmDialog } from '@/shared/ui/Dialog';
import { ErrorState, Loading } from '@/shared/ui/states';
import { MoveEndDialog, PublishDialog } from './PublishDialogs';
import { StatusBadge } from './StatusBadge';
import { useCloseSurvey, useDeleteSurvey, useSurvey, type Survey } from './surveyApi';

interface Context {
  survey: Survey;
  /** The editor says whether it holds something unsaved. */
  setDirty: (dirty: boolean) => void;
}

export const useSurveyContext = () => useOutletContext<Context>();

export function SurveyPage() {
  const surveyId = useParams().surveyId!;
  const survey = useSurvey(surveyId);
  if (survey.isPending) return <Loading />;
  if (survey.isError && !survey.data) return <ErrorState error={survey.error} onRetry={() => void survey.refetch()} />;
  return <Details key={surveyId} survey={survey.data} />;
}

function Details({ survey }: { survey: Survey }) {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [dirty, setDirty] = useState(false);
  const [dialog, setDialog] = useState<'publish' | 'end' | 'close' | 'delete'>();
  const deleted = useRef(false);
  const close = useCloseSurvey(survey.id);
  const remove = useDeleteSurvey(survey.id);
  const blocker = useBlocker(({ currentLocation, nextLocation }) => dirty && !deleted.current && currentLocation.pathname !== nextLocation.pathname);
  const dismiss = () => setDialog(undefined);
  const onError = (error: unknown) => {
    toast.error(errorText(error));
    dismiss();
  };

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  return (
    <>
      <Link to="/surveys" className="text-sm font-semibold text-cobalt-700 underline underline-offset-4">{t('surveys.back')}</Link>
      <header className="mt-3 mb-6 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-3xl font-semibold break-words">{survey.title}</h1>
          <p className="mt-2 flex flex-wrap items-center gap-3 text-muted">
            <StatusBadge status={survey.status} />
            {survey.endsAt ? t(survey.status === 'Published' ? 'surveys.ends' : 'surveys.endDate', { date: formatDateTime(survey.endsAt, i18n.language) }) : t('surveys.noEnd')}
          </p>
        </div>
        {survey.status === 'Draft' && (
          <div className="text-right">
            <Button look="quiet" onClick={() => setDialog('delete')}>{t('common.delete')}</Button>
            <Button disabled={dirty} aria-describedby={dirty ? 'save-first' : undefined} onClick={() => setDialog('publish')}>{t('surveys.publish')}</Button>
            {dirty && <p id="save-first" className="mt-1.5 text-sm text-muted">{t('surveys.saveFirst')}</p>}
          </div>
        )}
        {survey.status === 'Published' && (
          <div className="flex flex-wrap gap-2">
            <Button look="secondary" onClick={() => setDialog('end')}>{t('surveys.moveEnd')}</Button>
            <Button look="secondary" onClick={() => setDialog('close')}>{t('surveys.close')}</Button>
          </div>
        )}
      </header>

      <nav aria-label={t('surveys.sections')} className="mb-8 flex gap-6 border-b border-line">
        {[{ to: `/surveys/${survey.id}`, label: t('surveys.questions') }, { to: `/surveys/${survey.id}/invitees`, label: t('surveys.invitees') }].map(({ to, label }) => (
          <NavLink key={to} to={to} end className={({ isActive }) => cx('-mb-px border-b-3 px-1 py-2.5 font-semibold', isActive ? 'border-cobalt-700 text-cobalt-900' : 'border-transparent text-muted hover:text-ink')}>
            {label}
          </NavLink>
        ))}
      </nav>
      <Outlet context={{ survey, setDirty } satisfies Context} />

      {dialog === 'publish' && <PublishDialog survey={survey} onClose={dismiss} />}
      {dialog === 'end' && <MoveEndDialog survey={survey} onClose={dismiss} />}
      {dialog === 'close' && (
        <ConfirmDialog
          title={t('surveys.closeTitle')}
          text={t('surveys.closeText')}
          action={t('surveys.close')}
          busy={close.isPending}
          onClose={dismiss}
          onConfirm={() =>
            close.mutate(undefined, {
              onSuccess: () => {
                toast.success(t('surveys.closed'));
                dismiss();
              },
              onError,
            })
          }
        />
      )}
      {dialog === 'delete' && (
        <ConfirmDialog
          title={t('surveys.deleteTitle', { title: survey.title })}
          text={t('surveys.deleteText')}
          action={t('common.delete')}
          busy={remove.isPending}
          onClose={dismiss}
          onConfirm={() =>
            remove.mutate(undefined, {
              onSuccess: () => {
                deleted.current = true;
                toast.success(t('surveys.deleted'));
                void navigate('/surveys', { replace: true });
              },
              onError,
            })
          }
        />
      )}
      {blocker.state === 'blocked' && (
        <ConfirmDialog title={t('surveys.leaveTitle')} text={t('surveys.leaveText')} action={t('surveys.leave')} busy={false} onClose={blocker.reset} onConfirm={blocker.proceed} />
      )}
    </>
  );
}

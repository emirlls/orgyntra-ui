import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { formatDateTime, fromLocalInput, toLocalInput } from '@/shared/i18n/dates';
import { Button } from '@/shared/ui/Button';
import { Dialog, DialogActions } from '@/shared/ui/Dialog';
import { Input } from '@/shared/ui/Field';
import { ErrorState, FormError, Loading } from '@/shared/ui/states';
import { useInvitees, useMoveEnd, usePublishSurvey, type Survey } from './surveyApi';

/** Shows what is about to go out, or what is still missing. */
export function PublishDialog({ survey, onClose }: { survey: Survey; onClose: () => void }) {
  const { t, i18n } = useTranslation();
  const invitees = useInvitees(survey.id);
  const publish = usePublishSurvey(survey.id);
  const [now] = useState(() => Date.now());

  if (!invitees.data) {
    return (
      <Dialog title={t('surveys.publishTitle')} onClose={onClose}>
        {invitees.isError ? <ErrorState error={invitees.error} onRetry={() => void invitees.refetch()} /> : <Loading />}
      </Dialog>
    );
  }
  const { invitedCount, inviteCode } = invitees.data;
  const missing = [
    survey.questions.length === 0 && t('surveys.missingQuestions'),
    (!survey.endsAt || Date.parse(survey.endsAt) <= now) && t('surveys.missingEnd'),
    invitedCount === 0 && !inviteCode && t('surveys.missingInvitees'),
  ].filter((text) => text !== false);

  return (
    <Dialog title={t('surveys.publishTitle')} text={t(missing.length ? 'surveys.missingText' : 'surveys.publishText')} onClose={onClose}>
      {missing.length > 0 ? (
        <ul className="list-disc space-y-1.5 pl-5">{missing.map((text) => <li key={text}>{text}</li>)}</ul>
      ) : (
        <ul className="space-y-1.5 rounded-md bg-cobalt-50 px-4 py-3 font-medium">
          <li>{t('surveys.questionCount', { count: survey.questions.length })}</li>
          <li>{t('surveys.invitedCount', { count: invitedCount })}</li>
          {inviteCode && <li>{t('surveys.alsoByLink')}</li>}
          <li>{t('surveys.ends', { date: formatDateTime(survey.endsAt!, i18n.language) })}</li>
        </ul>
      )}
      <div className="mt-4"><FormError error={publish.error} /></div>
      <DialogActions>
        <Button look="secondary" onClick={onClose}>{t(missing.length ? 'common.close' : 'common.cancel')}</Button>
        {missing.length === 0 && (
          <Button
            busy={publish.isPending}
            onClick={() =>
              publish.mutate(undefined, {
                onSuccess: () => {
                  toast.success(t('surveys.published'));
                  onClose();
                },
              })
            }
          >
            {t('surveys.publish')}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
}

export function MoveEndDialog({ survey, onClose }: { survey: Survey; onClose: () => void }) {
  const { t } = useTranslation();
  const move = useMoveEnd(survey.id);
  const [value, setValue] = useState(toLocalInput(survey.endsAt));
  const [error, setError] = useState<string>();
  return (
    <Dialog title={t('surveys.moveEnd')} text={t('surveys.moveEndText')} onClose={onClose}>
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          const endsAt = fromLocalInput(value);
          const valid = endsAt !== null && Date.parse(endsAt) > Date.now();
          setError(valid ? undefined : t('surveys.endInvalid'));
          if (valid) {
            move.mutate(endsAt, {
              onSuccess: () => {
                toast.success(t('common.saved'));
                onClose();
              },
            });
          }
        }}
      >
        <Input label={t('surveys.end')} type="datetime-local" value={value} error={error} onChange={(event) => setValue(event.target.value)} />
        <div className="mt-4"><FormError error={move.error} /></div>
        <DialogActions>
          <Button look="secondary" onClick={onClose}>{t('common.cancel')}</Button>
          <Button type="submit" busy={move.isPending}>{t('common.save')}</Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}

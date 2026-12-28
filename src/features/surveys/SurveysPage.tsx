import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router';
import { Limits } from '@/shared/domain/surveys';
import { formatDateTime } from '@/shared/i18n/dates';
import { Button } from '@/shared/ui/Button';
import { Dialog, DialogActions } from '@/shared/ui/Dialog';
import { Input } from '@/shared/ui/Field';
import { ErrorState, FormError, Loading, Message, PageHeader } from '@/shared/ui/states';
import { StatusBadge } from './StatusBadge';
import { useCreateSurvey, useSurveys } from './surveyApi';

export function SurveysPage() {
  const { t, i18n } = useTranslation();
  const surveys = useSurveys();
  const [creating, setCreating] = useState(false);
  const items = surveys.data?.pages.flatMap((page) => page.items) ?? [];
  const create = <Button onClick={() => setCreating(true)}>{t('surveys.create')}</Button>;

  return (
    <>
      <PageHeader title={t('surveys.title')} text={t('surveys.text')}>{items.length > 0 && create}</PageHeader>
      {surveys.isPending ? (
        <Loading />
      ) : surveys.isError ? (
        <ErrorState error={surveys.error} onRetry={() => void surveys.refetch()} />
      ) : items.length === 0 ? (
        <Message title={t('surveys.emptyTitle')} text={t('surveys.emptyText')}>{create}</Message>
      ) : (
        <ul className="divide-y divide-line rounded-xl border border-line bg-white px-4 sm:px-5">
          {items.map((survey) => (
            <li key={survey.id}>
              <Link to={`/surveys/${survey.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded py-4 transition-colors hover:text-cobalt-700">
                <span className="min-w-0 flex-1 basis-56">
                  <span className="block truncate font-semibold">{survey.title}</span>
                  <span className="block text-sm text-muted">
                    {survey.endsAt ? t(survey.status === 'Published' ? 'surveys.ends' : 'surveys.endDate', { date: formatDateTime(survey.endsAt, i18n.language) }) : t('surveys.noEnd')}
                  </span>
                </span>
                <StatusBadge status={survey.status} />
              </Link>
            </li>
          ))}
        </ul>
      )}
      {surveys.hasNextPage && (
        <Button look="secondary" className="mt-4" busy={surveys.isFetchingNextPage} onClick={() => void surveys.fetchNextPage()}>{t('members.more')}</Button>
      )}
      {creating && <CreateDialog onClose={() => setCreating(false)} />}
    </>
  );
}

function CreateDialog({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const create = useCreateSurvey();
  const [title, setTitle] = useState('');
  const [useTemplate, setUseTemplate] = useState(true);
  const [error, setError] = useState<string>();

  return (
    <Dialog title={t('surveys.create')} onClose={onClose}>
      <form
        noValidate
        className="space-y-5"
        onSubmit={(event) => {
          event.preventDefault();
          setError(title.trim() ? undefined : t('validation.required'));
          if (title.trim()) create.mutate({ title: title.trim(), useTemplate }, { onSuccess: ({ id }) => void navigate(`/surveys/${id}`) });
        }}
      >
        <Input label={t('surveys.name')} hint={t('surveys.nameHint')} maxLength={Limits.title} autoFocus value={title} error={error} onChange={(event) => setTitle(event.target.value)} />
        <fieldset className="space-y-2">
          <legend className="mb-1.5 font-medium">{t('surveys.start')}</legend>
          {([true, false] as const).map((template) => (
            <label key={String(template)} className="flex cursor-pointer items-start gap-3 rounded-md border border-line p-3 has-checked:border-cobalt-700 has-checked:bg-cobalt-50">
              <input type="radio" name="start" className="mt-0.5 size-5 shrink-0 accent-cobalt-700" checked={useTemplate === template} onChange={() => setUseTemplate(template)} />
              <span>
                <span className="block font-medium">{t(template ? 'surveys.template' : 'surveys.blank')}</span>
                <span className="block text-sm text-muted">{t(template ? 'surveys.templateText' : 'surveys.blankText')}</span>
              </span>
            </label>
          ))}
        </fieldset>
        <FormError error={create.error} />
        <DialogActions>
          <Button look="secondary" onClick={onClose}>{t('common.cancel')}</Button>
          <Button type="submit" busy={create.isPending}>{t('surveys.createAction')}</Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}

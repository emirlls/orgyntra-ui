import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { errorText } from '@/shared/api/errors';
import { Button } from '@/shared/ui/Button';
import { Input, Textarea } from '@/shared/ui/Field';
import { ThemeLimits, usePublishTheme, useRejectTheme, type Theme } from './insightApi';
import { ThemeStatusBadge } from './ThemeStatusBadge';
import { ThemeSubject } from './ThemeSubject';

/** One theme and the decision about it. What is published is the text in the fields. */
export function ThemeEditor({ theme }: { theme: Theme }) {
  const { t } = useTranslation();
  const heading = useId();
  const [title, setTitle] = useState(theme.title);
  const [summary, setSummary] = useState(theme.summary);
  const publish = usePublishTheme(theme.id);
  const reject = useRejectTheme(theme.id);
  const isPublished = theme.status === 'Published';
  const isUnchanged = title.trim() === theme.title && summary.trim() === theme.summary;
  const isEmpty = !title.trim() || !summary.trim();
  const tell = (text: string) => ({ onSuccess: () => toast.success(text), onError: (error: unknown) => toast.error(errorText(error)) });

  return (
    <li className="rounded-2xl border border-line bg-surface p-5">
      <form
        aria-labelledby={heading}
        onSubmit={(event) => {
          event.preventDefault();
          publish.mutate({ title: title.trim(), summary: summary.trim() }, tell(t('insights.published')));
        }}
      >
        <h2 id={heading} className="sr-only">{theme.title}</h2>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <ThemeSubject theme={theme} />
          <ThemeStatusBadge status={theme.status} />
        </div>
        <div className="space-y-4">
          <Input label={t('insights.titleField')} value={title} maxLength={ThemeLimits.title} onChange={(e) => setTitle(e.target.value)} />
          <Textarea label={t('insights.summaryField')} value={summary} rows={3} maxLength={ThemeLimits.summary} onChange={(e) => setSummary(e.target.value)} />
        </div>
        <div className="mt-5 flex flex-wrap gap-3">
          <Button type="submit" busy={publish.isPending} disabled={reject.isPending || isEmpty || (isPublished && isUnchanged)}>
            {t(isPublished ? 'insights.publishChange' : 'insights.publish')}
          </Button>
          {theme.status !== 'Rejected' && (
            <Button look="secondary" busy={reject.isPending} disabled={publish.isPending} onClick={() => reject.mutate(undefined, tell(t(isPublished ? 'insights.withdrawn' : 'insights.rejected')))}>
              {t(isPublished ? 'insights.withdraw' : 'insights.reject')}
            </Button>
          )}
        </div>
      </form>
    </li>
  );
}

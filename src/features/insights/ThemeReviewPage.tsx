import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router';
import { toast } from 'sonner';
import { errorText } from '@/shared/api/errors';
import { Button } from '@/shared/ui/Button';
import { ErrorState, Loading, Message } from '@/shared/ui/states';
import { useRestartAnalysis, useThemeReview, type ThemeReview } from './insightApi';
import { ThemeEditor } from './ThemeEditor';

export function ThemeReviewPage() {
  const { t } = useTranslation();
  const surveyId = useParams().reportId!;
  const review = useThemeReview(surveyId);
  if (review.isPending) return <Loading />;
  if (review.isError && !review.data) return <ErrorState error={review.error} onRetry={() => void review.refetch()} />;
  const { surveyTitle, themes } = review.data;
  return (
    <>
      <Link to={`/reports/${surveyId}`} className="text-sm font-semibold text-cobalt-700 underline underline-offset-4">{t('insights.back')}</Link>
      <h1 className="mt-3 text-3xl font-semibold">{t('insights.reviewTitle')}</h1>
      <p className="mt-2 font-medium break-words">{surveyTitle}</p>
      <p className="mt-3 max-w-2xl text-muted">{t('insights.reviewText')}</p>
      <div className="mt-8 max-w-3xl space-y-5">
        {themes.length > 0 && <ul className="space-y-5">{themes.map((theme) => <ThemeEditor key={theme.id} theme={theme} />)}</ul>}
        <Progress surveyId={surveyId} review={review.data} />
      </div>
    </>
  );
}

/** Why there are no themes, or not all of them yet. */
function Progress({ surveyId, review: { analysis, themes } }: { surveyId: string; review: ThemeReview }) {
  const { t } = useTranslation();
  const restart = useRestartAnalysis(surveyId);
  if (analysis === 'Completed') return themes.length > 0 ? null : <Message title={t('insights.emptyTitle')} text={t('insights.emptyText')} />;
  if (analysis === 'Waiting') return <Message title={t('insights.waitingTitle')} text={t('insights.Waiting')} />;
  return (
    <Message title={t('insights.failedTitle')} text={t('insights.failedText')}>
      <Button
        busy={restart.isPending}
        onClick={() => restart.mutate(undefined, { onSuccess: () => toast.success(t('insights.restarted')), onError: (error) => toast.error(errorText(error)) })}
      >
        {t('insights.restart')}
      </Button>
    </Message>
  );
}

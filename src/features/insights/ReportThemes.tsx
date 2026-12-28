import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { useCan } from '@/features/company/companyApi';
import { Permissions } from '@/shared/domain/permissions';
import { buttonClass } from '@/shared/ui/Button';
import type { AnalysisStatus, Theme } from './insightApi';
import { ThemeSubject } from './ThemeSubject';

interface Props {
  surveyId: string;
  analysis: AnalysisStatus;
  themes: Theme[];
  toReview: number;
}

/** The approved themes of a report and, for those who decide about them, the way to the rest. */
export function ReportThemes({ surveyId, analysis, themes, toReview }: Props) {
  const { t } = useTranslation();
  const review = useCan(Permissions.reviewThemes);
  return (
    <>
      {themes.length === 0 ? (
        <p className="max-w-2xl">{t(toReview > 0 ? 'insights.undecided' : analysis === 'Completed' ? 'insights.noneShown' : `insights.${analysis}`)}</p>
      ) : (
        <ul className="divide-y divide-line border-y border-line">
          {themes.map((theme) => (
            <li key={theme.id} className="py-5">
              <h3 className="text-lg font-semibold break-words">{theme.title}</h3>
              <p className="mt-1 max-w-2xl break-words">{theme.summary}</p>
              <div className="mt-2.5"><ThemeSubject theme={theme} /></div>
            </li>
          ))}
        </ul>
      )}
      {review && (toReview > 0 || analysis !== 'Waiting') && (
        <Link to={`/reports/${surveyId}/themes`} className={buttonClass(toReview > 0 ? 'primary' : 'secondary', 'mt-5')}>
          {toReview > 0 ? t('insights.reviewCount', { count: toReview }) : t('insights.manage')}
        </Link>
      )}
    </>
  );
}

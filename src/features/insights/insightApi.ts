import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSurveysKey } from '@/features/surveys/surveyApi';
import { http } from '@/shared/api/http';
import type { Topic } from '@/shared/domain/surveys';

export type AnalysisStatus = 'Waiting' | 'Completed' | 'Failed';
export type Sentiment = 'Negative' | 'Neutral' | 'Positive';
export type ThemeStatus = 'Draft' | 'Published' | 'Rejected';

export interface Theme {
  id: string;
  topic: Topic;
  sentiment: Sentiment;
  title: string;
  summary: string;
  commentCount: number;
  status: ThemeStatus;
}

export interface ThemeReview {
  surveyTitle: string;
  analysis: AnalysisStatus;
  finishedAt: string | null;
  themes: Theme[];
}

/** The same limits as in the API. */
export const ThemeLimits = { title: 100, summary: 500 } as const;

export const useThemeReview = (surveyId: string) =>
  useQuery({ queryKey: [...useSurveysKey(), surveyId, 'themes'], queryFn: async () => (await http.get<ThemeReview>(`/surveys/${surveyId}/themes`)).data });

/** The report and the lists show themes too, so everything about surveys is read again. */
const useThemeMutation = <TInput>(change: (input: TInput) => Promise<unknown>) => {
  const client = useQueryClient();
  const key = useSurveysKey();
  return useMutation({ mutationFn: change, onSettled: () => client.invalidateQueries({ queryKey: key }) });
};

export const usePublishTheme = (id: string) =>
  useThemeMutation((text: Pick<Theme, 'title' | 'summary'>) => http.post(`/themes/${id}/publish`, text));
export const useRejectTheme = (id: string) => useThemeMutation(() => http.post(`/themes/${id}/reject`));
export const useRestartAnalysis = (surveyId: string) => useThemeMutation(() => http.post(`/surveys/${surveyId}/analysis/restart`));

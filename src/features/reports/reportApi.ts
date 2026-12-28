import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import type { AnalysisStatus, Theme } from '@/features/insights/insightApi';
import { useSurveysKey } from '@/features/surveys/surveyApi';
import { http } from '@/shared/api/http';
import type { QuestionKind, Topic } from '@/shared/domain/surveys';

export interface ReportListItem {
  id: string;
  title: string;
  endsAt: string;
  invitedCount: number;
  responseCount: number;
  /** Always 0 for those who do not review themes. */
  themesToReview: number;
}

export interface TopicResult {
  topic: Topic;
  average: number;
  /** Answers of 1 and 2, of 3, and of 4 and 5. */
  negative: number;
  neutral: number;
  positive: number;
}

export interface QuestionResult {
  id: string;
  kind: QuestionKind;
  topic: Topic | null;
  text: string;
  answerCount: number;
  average: number | null;
  answers: { number: number | null; option: string | null; count: number }[];
}

export interface Report extends ReportListItem {
  isParticipationLow: boolean;
  topics: TopicResult[];
  questions: QuestionResult[];
  departments: { groups: { name: string | null; responseCount: number }[]; topics: { topic: Topic; averages: number[] }[] } | null;
  /** Null when nobody wrote anything. */
  analysis: AnalysisStatus | null;
  themes: Theme[];
}

const PageSize = 20;

/** Beside the surveys, so that closing one brings its report here too. */
const useReportsKey = () => [...useSurveysKey(), 'reports'] as const;

export const useReports = () =>
  useInfiniteQuery({
    queryKey: [...useReportsKey(), 'list'],
    queryFn: async ({ pageParam }) =>
      (await http.get<{ totalCount: number; items: ReportListItem[] }>('/reports', { params: { skipCount: pageParam, maxResultCount: PageSize } })).data,
    initialPageParam: 0,
    getNextPageParam: (last, pages) => {
      const shown = pages.reduce((sum, page) => sum + page.items.length, 0);
      return last.items.length > 0 && shown < last.totalCount ? shown : undefined;
    },
  });

export const useReport = (id: string) => useQuery({ queryKey: [...useReportsKey(), id], queryFn: async () => (await http.get<Report>(`/reports/${id}`)).data });

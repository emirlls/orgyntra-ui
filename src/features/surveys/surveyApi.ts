import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCompanyKey } from '@/features/company/companyApi';
import { http } from '@/shared/api/http';
import type { QuestionKind, SurveyStatus, Topic } from '@/shared/domain/surveys';

export interface SurveyListItem {
  id: string;
  title: string;
  status: SurveyStatus;
  endsAt: string | null;
}

export interface Question {
  id: string;
  kind: QuestionKind;
  topic: Topic | null;
  text: string;
  isRequired: boolean;
  options: { id: string; text: string }[];
}

export interface Survey extends SurveyListItem {
  description: string | null;
  questions: Question[];
  concurrencyStamp: string;
}

export interface SurveyInput {
  title: string;
  description: string | null;
  endsAt: string | null;
  questions: { kind: QuestionKind; topic: Topic | null; text: string; isRequired: boolean; options: string[] }[];
  concurrencyStamp: string;
}

export interface Invitees {
  everyoneId: string | null;
  teams: { id: string; teamId: string; name: string }[];
  members: { id: string; memberId: string; name: string | null; surname: string | null; email: string }[];
  linkCount: number;
  inviteCode: string | null;
  invitedCount: number;
  /** How many answered; nobody can see who. */
  responseCount: number;
}

export interface MySurvey {
  id: string;
  title: string;
  description: string | null;
  endsAt: string;
  hasAnswered: boolean;
}

const PageSize = 50;

export const useSurveysKey = () => [...useCompanyKey(), 'surveys'] as const;

export const useSurveys = () =>
  useInfiniteQuery({
    queryKey: [...useSurveysKey(), 'list'],
    queryFn: async ({ pageParam }) =>
      (await http.get<{ totalCount: number; items: SurveyListItem[] }>('/surveys', { params: { skipCount: pageParam, maxResultCount: PageSize } })).data,
    initialPageParam: 0,
    getNextPageParam: (last, pages) => {
      const shown = pages.reduce((sum, page) => sum + page.items.length, 0);
      return last.items.length > 0 && shown < last.totalCount ? shown : undefined;
    },
  });

export const useSurvey = (id: string) => useQuery({ queryKey: [...useSurveysKey(), id], queryFn: async () => (await http.get<Survey>(`/surveys/${id}`)).data });

export const useInvitees = (id: string) =>
  useQuery({ queryKey: [...useSurveysKey(), id, 'invitees'], queryFn: async () => (await http.get<Invitees>(`/surveys/${id}/invitees`)).data });

export const useMySurveys = () =>
  useQuery({ queryKey: [...useSurveysKey(), 'mine'], queryFn: async () => (await http.get<{ items: MySurvey[] }>('/my-surveys')).data.items });

/** Every change can move the status, the invited count and the open surveys, so all of them are read again. */
const useSurveyMutation = <TInput, TResult = unknown>(change: (input: TInput) => Promise<TResult>) => {
  const client = useQueryClient();
  const key = useSurveysKey();
  return useMutation({ mutationFn: change, onSettled: () => client.invalidateQueries({ queryKey: key }) });
};

export const useCreateSurvey = () => useSurveyMutation(async (input: { title: string; useTemplate: boolean }) => (await http.post<Survey>('/surveys', input)).data);

export const useSaveSurvey = (id: string) => {
  const client = useQueryClient();
  const key = useSurveysKey();
  return useMutation({
    mutationFn: async (input: SurveyInput) => (await http.put<Survey>(`/surveys/${id}`, input)).data,
    onSuccess: (survey) => {
      client.setQueryData([...key, id], survey);
      return client.invalidateQueries({ queryKey: [...key, 'list'] });
    },
  });
};

export const useDeleteSurvey = (id: string) => {
  const client = useQueryClient();
  const key = useSurveysKey();
  // Only the list: the survey itself is still on the screen and would be asked for in vain.
  return useMutation({ mutationFn: () => http.delete(`/surveys/${id}`), onSuccess: () => client.invalidateQueries({ queryKey: [...key, 'list'] }) });
};

export const usePublishSurvey = (id: string) => useSurveyMutation(() => http.post(`/surveys/${id}/publish`));
export const useCloseSurvey = (id: string) => useSurveyMutation(() => http.post(`/surveys/${id}/close`));
export const useMoveEnd = (id: string) => useSurveyMutation((endsAt: string) => http.put(`/surveys/${id}/end`, { endsAt }));

export const useInviteToSurvey = (id: string) =>
  useSurveyMutation((input: { everyone?: boolean; teamIds?: string[]; memberIds?: string[] }) => http.post(`/surveys/${id}/invitees`, input));
export const useRemoveInvitee = (id: string) => useSurveyMutation((invitationId: string) => http.delete(`/surveys/${id}/invitees/${invitationId}`));
export const useRenewLink = (id: string) => useSurveyMutation(() => http.post(`/surveys/${id}/link`));
export const useRemoveLink = (id: string) => useSurveyMutation(() => http.delete(`/surveys/${id}/link`));

export const joinUrl = (code: string) => `${window.location.origin}/join#${code}`;
export const joinSurvey = async (code: string) => (await http.post<{ companyId: string }>('/my-surveys/join', { code })).data.companyId;

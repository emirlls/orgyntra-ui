import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSurveysKey, type MySurvey, type Question } from '@/features/surveys/surveyApi';
import { http } from '@/shared/api/http';

export interface Answer {
  questionId: string;
  /** 1 to 5 on a scale; 1 yes, 2 no, 3 not sure. */
  number: number | null;
  optionIds: string[];
  text: string | null;
}

export interface MySurveyDetails extends MySurvey {
  questions: Question[];
  answers: Answer[];
}

const useMySurveyKey = (id: string) => [...useSurveysKey(), 'mine', id] as const;

/** Forgotten on leaving the page: answers do not stay in memory, and the form always starts from what is stored. */
export const useMySurvey = (id: string) =>
  useQuery({
    queryKey: useMySurveyKey(id),
    queryFn: async () => (await http.get<MySurveyDetails>(`/my-surveys/${id}`)).data,
    gcTime: 0,
    refetchOnWindowFocus: false,
  });

export const useSendAnswers = (id: string) => {
  const client = useQueryClient();
  const key = useSurveysKey();
  return useMutation({
    mutationFn: (answers: Answer[]) => http.put(`/my-surveys/${id}/answers`, { answers }),
    onSuccess: () => client.invalidateQueries({ queryKey: [...key, 'mine'], exact: true }),
  });
};

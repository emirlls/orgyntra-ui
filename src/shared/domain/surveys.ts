export const QuestionKinds = ['Scale', 'YesNo', 'SingleChoice', 'MultipleChoice', 'Text'] as const;
export type QuestionKind = (typeof QuestionKinds)[number];

export const Topics = [
  'Direction', 'Management', 'Culture', 'Compensation', 'WorkLifeBalance', 'Career', 'JobSecurity', 'Workload', 'Teamwork', 'Engagement', 'Tools',
] as const;
export type Topic = (typeof Topics)[number];

export type SurveyStatus = 'Draft' | 'Published' | 'Closed';

export const hasOptions = (kind: QuestionKind) => kind === 'SingleChoice' || kind === 'MultipleChoice';

/** The same limits as in the API. */
export const Limits = { title: 120, description: 1000, questions: 60, question: 300, minOptions: 2, maxOptions: 20, option: 120, answer: 1000 } as const;

import { hasOptions, Limits, type QuestionKind, type Topic } from '@/shared/domain/surveys';
import { fromLocalInput, toLocalInput } from '@/shared/i18n/dates';
import type { Survey, SurveyInput } from './surveyApi';

export interface DraftQuestion {
  /** Only for the screen; the API gives questions new ids on every save. */
  key: string;
  kind: QuestionKind;
  topic: Topic | '';
  text: string;
  isRequired: boolean;
  /** One option on each line. */
  options: string;
}

export interface Draft {
  title: string;
  description: string;
  endsAt: string;
  questions: DraftQuestion[];
}

export const newQuestion = (): DraftQuestion => ({ key: crypto.randomUUID(), kind: 'Scale', topic: '', text: '', isRequired: true, options: '' });

export const toDraft = (survey: Survey): Draft => ({
  title: survey.title,
  description: survey.description ?? '',
  endsAt: toLocalInput(survey.endsAt),
  questions: survey.questions.map((q) => ({
    key: q.id, kind: q.kind, topic: q.topic ?? '', text: q.text, isRequired: q.isRequired, options: q.options.map((o) => o.text).join('\n'),
  })),
});

const optionsOf = (question: DraftQuestion) => (hasOptions(question.kind) ? question.options.split('\n').map((o) => o.trim()).filter(Boolean) : []);

export const toInput = (draft: Draft, concurrencyStamp: string): SurveyInput => ({
  title: draft.title.trim(),
  description: draft.description.trim() || null,
  endsAt: fromLocalInput(draft.endsAt),
  questions: draft.questions.map((q) => ({ kind: q.kind, topic: q.topic || null, text: q.text.trim(), isRequired: q.isRequired, options: optionsOf(q) })),
  concurrencyStamp,
});

/** Whether saving would change anything. */
export const isSame = (draft: Draft, survey: Survey) => JSON.stringify(toInput(draft, '')) === JSON.stringify(toInput(toDraft(survey), ''));

export interface DraftErrors {
  title?: string;
  text: Record<string, string>;
  options: Record<string, string>;
}

/** Translation keys by question. */
export const check = (draft: Draft): DraftErrors | undefined => {
  const errors: DraftErrors = { text: {}, options: {} };
  if (!draft.title.trim()) errors.title = 'validation.required';
  for (const question of draft.questions) {
    if (!question.text.trim()) errors.text[question.key] = 'validation.required';
    if (!hasOptions(question.kind)) continue;
    const options = optionsOf(question);
    if (options.length < Limits.minOptions || options.length > Limits.maxOptions || new Set(options.map((o) => o.toLowerCase())).size !== options.length) {
      errors.options[question.key] = 'surveys.optionsInvalid';
    } else if (options.some((o) => o.length > Limits.option)) {
      errors.options[question.key] = 'surveys.optionTooLong';
    }
  }
  return errors.title || Object.keys(errors.text).length || Object.keys(errors.options).length ? errors : undefined;
};

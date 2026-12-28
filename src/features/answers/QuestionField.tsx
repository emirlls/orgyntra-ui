import { useId, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { Question } from '@/features/surveys/surveyApi';
import { Limits } from '@/shared/domain/surveys';
import { Button } from '@/shared/ui/Button';
import { cx } from '@/shared/ui/cx';
import { controlClass } from '@/shared/ui/Field';
import type { Answer } from './answerApi';

interface Props {
  question: Question;
  number: number;
  answer: Answer;
  missing: boolean;
  onChange: (change: Partial<Answer>) => void;
}

export const isEmpty = (answer: Answer) => answer.number === null && answer.optionIds.length === 0 && !answer.text?.trim();

export function QuestionField({ question, number, answer, missing, onChange }: Props) {
  const { t } = useTranslation();
  const id = useId();
  const isText = question.kind === 'Text';
  return (
    <fieldset id={question.id} tabIndex={-1} aria-describedby={missing ? `${id}-missing` : undefined} className="border-t border-line pt-6 outline-offset-8">
      <legend className="float-left w-full text-lg font-semibold break-words">
        <span id={`${id}-text`}>{number}. {question.text}</span>
        {!question.isRequired && ' '}
        {!question.isRequired && <span className="text-base font-normal text-muted">({t('surveys.optional')})</span>}
      </legend>
      <div className="clear-both pt-4">
        <Choices question={question} answer={answer} name={id} onChange={onChange} />
        {isText && (
          <>
            <textarea
              aria-labelledby={`${id}-text`}
              aria-describedby={`${id}-hint`}
              className={cx(controlClass, 'block py-2')}
              rows={4}
              maxLength={Limits.answer}
              value={answer.text ?? ''}
              onChange={(event) => onChange({ text: event.target.value })}
            />
            <p id={`${id}-hint`} className="mt-1.5 flex justify-between gap-4 text-sm text-muted">
              {t('answers.textHint')}
              <span className="shrink-0" aria-hidden>{answer.text?.length ?? 0}/{Limits.answer}</span>
            </p>
          </>
        )}
        {missing && <p id={`${id}-missing`} className="mt-2 text-sm font-medium text-coral-700">{t('answers.missing')}</p>}
        {!question.isRequired && !isText && !isEmpty(answer) && (
          <Button look="quiet" className="mt-1 -ml-4" onClick={() => onChange({ number: null, optionIds: [] })}>{t('answers.clear')}</Button>
        )}
      </div>
    </fieldset>
  );
}

function Choices({ question: { kind, options }, answer, name, onChange }: Pick<Props, 'question' | 'answer' | 'onChange'> & { name: string }) {
  const { t } = useTranslation();
  switch (kind) {
    case 'Scale':
      return (
        <div className="max-w-md">
          <div className="grid grid-cols-5 gap-2">
            {[1, 2, 3, 4, 5].map((value) => (
              <Choice
                key={value}
                name={name}
                centered
                label={value === 1 ? t('answers.lowest') : value === 5 ? t('answers.highest') : undefined}
                checked={answer.number === value}
                onChange={() => onChange({ number: value })}
              >
                {value}
              </Choice>
            ))}
          </div>
          <div className="mt-1.5 flex justify-between gap-4 text-sm text-muted" aria-hidden>
            <span>{t('answers.disagree')}</span>
            <span className="text-right">{t('answers.agree')}</span>
          </div>
        </div>
      );
    case 'YesNo':
      return (
        <div className="flex flex-wrap gap-2">
          {(['yes', 'no', 'unsure'] as const).map((key, index) => (
            <Choice key={key} name={name} checked={answer.number === index + 1} onChange={() => onChange({ number: index + 1 })}>{t(`answers.${key}`)}</Choice>
          ))}
        </div>
      );
    case 'SingleChoice':
    case 'MultipleChoice': {
      const many = kind === 'MultipleChoice';
      const toggle = (id: string) => (answer.optionIds.includes(id) ? answer.optionIds.filter((x) => x !== id) : [...answer.optionIds, id]);
      return (
        <>
          {many && <p className="-mt-2 mb-3 text-sm text-muted">{t('answers.many')}</p>}
          <div className="grid max-w-xl gap-2">
            {options.map(({ id, text }) => (
              <Choice key={id} name={name} many={many} checked={answer.optionIds.includes(id)} onChange={() => onChange({ optionIds: many ? toggle(id) : [id] })}>{text}</Choice>
            ))}
          </div>
        </>
      );
    }
    default:
      return null;
  }
}

interface ChoiceProps {
  name: string;
  checked: boolean;
  many?: boolean;
  /** A number that fills its tile, without the round mark. */
  centered?: boolean;
  label?: string;
  onChange: () => void;
  children: ReactNode;
}

const Choice = ({ name, checked, many, centered, label, onChange, children }: ChoiceProps) => (
  <label
    className={cx(
      'flex min-h-12 cursor-pointer items-center gap-3 rounded-md border px-4 py-2 font-medium break-words has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-turquoise',
      centered && 'justify-center text-lg',
      !checked && 'border-line bg-white hover:border-cobalt-700',
      checked && (centered ? 'border-cobalt-700 bg-cobalt-700 text-white' : 'border-cobalt-700 bg-cobalt-50'),
    )}
  >
    <input
      type={many ? 'checkbox' : 'radio'}
      name={name}
      aria-label={label}
      className={centered ? 'sr-only' : 'size-5 shrink-0 accent-cobalt-700 outline-none'}
      checked={checked}
      onChange={onChange}
    />
    <span className="min-w-0">{children}</span>
  </label>
);

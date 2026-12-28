import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { hasOptions, Limits, QuestionKinds, Topics, type QuestionKind, type Topic } from '@/shared/domain/surveys';
import { Button } from '@/shared/ui/Button';
import { Input, Select, Textarea } from '@/shared/ui/Field';
import { FormError, Message } from '@/shared/ui/states';
import { check, isSame, newQuestion, toDraft, toInput, type DraftErrors, type DraftQuestion } from './draft';
import { useSaveSurvey, type Survey } from './surveyApi';
import { useSurveyContext } from './SurveyPage';

export function QuestionsTab() {
  const { survey, setDirty } = useSurveyContext();
  return survey.status === 'Draft' ? <Editor survey={survey} setDirty={setDirty} /> : <Questions survey={survey} />;
}

function Editor({ survey, setDirty }: { survey: Survey; setDirty: (dirty: boolean) => void }) {
  const { t } = useTranslation();
  const [base, setBase] = useState(survey);
  const [draft, setDraft] = useState(() => toDraft(survey));
  const [errors, setErrors] = useState<DraftErrors>();
  const [added, setAdded] = useState<string>();
  const save = useSaveSurvey(survey.id);
  const dirty = !isSame(draft, base);

  // Someone else saved. Without own changes theirs are shown; with them, saving says that the survey has changed.
  if (survey.concurrencyStamp !== base.concurrencyStamp && !dirty && !save.isPending) {
    setBase(survey);
    setDraft(toDraft(survey));
  }

  useEffect(() => {
    setDirty(dirty);
    return () => setDirty(false);
  }, [dirty, setDirty]);

  const setQuestions = (change: (questions: DraftQuestion[]) => DraftQuestion[]) => setDraft((d) => ({ ...d, questions: change(d.questions) }));
  const swap = (index: number, other: number) => setQuestions((questions) => questions.map((q, i) => (i === index ? questions[other]! : i === other ? questions[index]! : q)));
  const add = () => {
    const question = newQuestion();
    setAdded(question.key);
    setQuestions((questions) => [...questions, question]);
  };

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        const found = check(draft);
        setErrors(found);
        if (found) {
          toast.error(t('surveys.fixFirst'));
          return;
        }
        save.mutate(toInput(draft, base.concurrencyStamp), {
          onSuccess: (saved) => {
            setBase(saved);
            // What was typed while saving stays.
            setDraft((current) => (current === draft ? toDraft(saved) : current));
            toast.success(t('common.saved'));
          },
        });
      }}
    >
      <div className="grid gap-5 md:grid-cols-[1fr_16rem]">
        <Input label={t('surveys.name')} maxLength={Limits.title} value={draft.title} error={errors?.title && t(errors.title)} onChange={(event) => setDraft({ ...draft, title: event.target.value })} />
        <Input label={t('surveys.end')} type="datetime-local" value={draft.endsAt} onChange={(event) => setDraft({ ...draft, endsAt: event.target.value })} />
        <div className="md:col-span-2">
          <Textarea label={t('surveys.description')} hint={t('surveys.descriptionHint')} rows={2} maxLength={Limits.description} value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} />
        </div>
      </div>

      <h2 className="mt-10 mb-4 text-xl font-semibold">{t('surveys.questionCount', { count: draft.questions.length })}</h2>
      {draft.questions.length === 0 && <Message title={t('surveys.noQuestionsTitle')} text={t('surveys.noQuestionsText')} />}
      <ol className="space-y-4">
        {draft.questions.map((question, index) => (
          <QuestionEditor
            key={question.key}
            question={question}
            number={index + 1}
            isLast={index === draft.questions.length - 1}
            autoFocus={question.key === added}
            textError={errors?.text[question.key]}
            optionsError={errors?.options[question.key]}
            onChange={(change) => setQuestions((questions) => questions.map((q) => (q.key === question.key ? { ...q, ...change } : q)))}
            onMove={(step) => swap(index, index + step)}
            onDelete={() => setQuestions((questions) => questions.filter((q) => q.key !== question.key))}
          />
        ))}
      </ol>
      <Button look="secondary" className="mt-4" disabled={draft.questions.length >= Limits.questions} onClick={add}>
        <Plus className="size-5" aria-hidden />{t('surveys.addQuestion')}
      </Button>

      <div className="sticky bottom-0 mt-8 flex flex-wrap items-center justify-end gap-4 border-t border-line bg-glaze py-4">
        <FormError error={save.error} />
        <span role="status" className="text-sm text-muted">{t(dirty ? 'surveys.unsaved' : 'surveys.allSaved')}</span>
        <Button type="submit" disabled={!dirty} busy={save.isPending}>{t('common.save')}</Button>
      </div>
    </form>
  );
}

interface QuestionProps {
  question: DraftQuestion;
  number: number;
  isLast: boolean;
  autoFocus: boolean;
  textError?: string;
  optionsError?: string;
  onChange: (change: Partial<DraftQuestion>) => void;
  onMove: (step: 1 | -1) => void;
  onDelete: () => void;
}

function QuestionEditor({ question, number, isLast, autoFocus, textError, optionsError, onChange, onMove, onDelete }: QuestionProps) {
  const { t } = useTranslation();
  return (
    <li className="rounded-2xl border border-line bg-surface p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-semibold">{t('surveys.question', { number })}</h3>
        <div className="-mr-2 flex">
          <Button look="quiet" className="px-2.5" aria-label={t('surveys.moveUp', { number })} disabled={number === 1} onClick={() => onMove(-1)}><ArrowUp className="size-5" aria-hidden /></Button>
          <Button look="quiet" className="px-2.5" aria-label={t('surveys.moveDown', { number })} disabled={isLast} onClick={() => onMove(1)}><ArrowDown className="size-5" aria-hidden /></Button>
          <Button look="quiet" className="px-2.5" aria-label={t('surveys.deleteQuestion', { number })} onClick={onDelete}><Trash2 className="size-5" aria-hidden /></Button>
        </div>
      </div>
      <div className="space-y-4">
        <Input label={t('surveys.questionText')} maxLength={Limits.question} autoFocus={autoFocus} value={question.text} error={textError && t(textError as 'validation.required')} onChange={(event) => onChange({ text: event.target.value })} />
        <div className="grid items-end gap-4 sm:grid-cols-2">
          <Select label={t('surveys.kind')} value={question.kind} onChange={(event) => onChange({ kind: event.target.value as QuestionKind })}>
            {QuestionKinds.map((kind) => <option key={kind} value={kind}>{t(`surveys.kinds.${kind}`)}</option>)}
          </Select>
          <Select label={t('surveys.topic')} value={question.topic} onChange={(event) => onChange({ topic: event.target.value as Topic | '' })}>
            <option value="">{t('surveys.noTopic')}</option>
            {Topics.map((topic) => <option key={topic} value={topic}>{t(`surveys.topics.${topic}`)}</option>)}
          </Select>
        </div>
        {hasOptions(question.kind) && (
          <Textarea label={t('surveys.options')} hint={t('surveys.optionsHint')} rows={4} value={question.options} error={optionsError && t(optionsError as 'surveys.optionsInvalid')} onChange={(event) => onChange({ options: event.target.value })} />
        )}
        <label className="flex w-fit cursor-pointer items-center gap-3">
          <input type="checkbox" className="size-5 shrink-0 accent-accent" checked={question.isRequired} onChange={(event) => onChange({ isRequired: event.target.checked })} />
          {t('surveys.required')}
        </label>
      </div>
    </li>
  );
}

/** Published questions stay as they are: answers to different questions could not be compared. */
function Questions({ survey }: { survey: Survey }) {
  const { t } = useTranslation();
  return (
    <>
      {survey.description && <p className="mb-6 max-w-2xl whitespace-pre-line">{survey.description}</p>}
      <p className="mb-6 text-muted">{t('surveys.locked')}</p>
      <ol className="divide-y divide-line rounded-2xl border border-line bg-surface px-4 sm:px-5">
        {survey.questions.map((question, index) => (
          <li key={question.id} className="flex gap-4 py-4">
            <span className="w-6 shrink-0 text-right font-semibold text-muted">{index + 1}</span>
            <div className="min-w-0">
              <p className="font-medium break-words">{question.text}</p>
              <p className="text-sm text-muted">
                {[t(`surveys.kinds.${question.kind}`), question.topic && t(`surveys.topics.${question.topic}`), !question.isRequired && t('surveys.optional')].filter(Boolean).join(', ')}
              </p>
              {question.options.length > 0 && <ul className="mt-2 list-disc pl-5">{question.options.map((option) => <li key={option.id}>{option.text}</li>)}</ul>}
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}

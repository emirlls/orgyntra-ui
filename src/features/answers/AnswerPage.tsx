import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router';
import { formatDateTime } from '@/shared/i18n/dates';
import { Button, buttonClass } from '@/shared/ui/Button';
import { LeaveGuard } from '@/shared/ui/LeaveGuard';
import { ErrorState, FormError, Loading } from '@/shared/ui/states';
import { useMySurvey, useSendAnswers, type Answer, type MySurveyDetails } from './answerApi';
import { isEmpty, QuestionField } from './QuestionField';

export function AnswerPage() {
  const surveyId = useParams().surveyId!;
  const survey = useMySurvey(surveyId);
  if (survey.data) return <AnswerForm key={surveyId} survey={survey.data} />;
  if (survey.isError) return <ErrorState error={survey.error} onRetry={() => void survey.refetch()} />;
  return <Loading />;
}

const PrivacyLink = () => {
  const { t } = useTranslation();
  // In a new tab: what is filled in stays.
  return <Link to="/privacy" target="_blank" className="font-semibold text-cobalt-700 underline underline-offset-4">{t('privacy.link')}</Link>;
};

function AnswerForm({ survey }: { survey: MySurveyDetails }) {
  const { t, i18n } = useTranslation();
  const [answers, setAnswers] = useState<Answer[]>(() =>
    survey.questions.map(({ id }) => survey.answers.find((a) => a.questionId === id) ?? { questionId: id, number: null, optionIds: [], text: null }),
  );
  const [dirty, setDirty] = useState(false);
  const [checked, setChecked] = useState(false);
  const send = useSendAnswers(survey.id);

  const missing = survey.questions.filter((question, index) => question.isRequired && isEmpty(answers[index]!));
  const nothing = answers.every(isEmpty);
  const change = (index: number, part: Partial<Answer>) => {
    setAnswers(answers.map((answer, i) => (i === index ? { ...answer, ...part } : answer)));
    setDirty(true);
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    setChecked(true);
    if (missing[0]) document.getElementById(missing[0].id)?.focus();
    else if (!nothing) send.mutate(answers.filter((answer) => !isEmpty(answer)), { onSuccess: () => setDirty(false) });
  };

  if (send.isSuccess) return <Sent endsAt={survey.endsAt} />;
  return (
    <div className="mx-auto max-w-3xl">
      <Link to="/" className="text-sm font-semibold text-cobalt-700 underline underline-offset-4">{t('nav.home')}</Link>
      <h1 className="mt-3 text-3xl font-semibold break-words">{survey.title}</h1>
      <p className="mt-2 text-muted">{t('surveys.ends', { date: formatDateTime(survey.endsAt, i18n.language) })}</p>
      {survey.description && <p className="mt-4 break-words whitespace-pre-line">{survey.description}</p>}
      <p className="mt-6 rounded-xl bg-cobalt-50 p-4">{t(survey.hasAnswered ? 'answers.updateText' : 'answers.intro')} <PrivacyLink /></p>

      <form className="mt-8 space-y-8" noValidate onSubmit={submit}>
        {survey.questions.map((question, index) => (
          <QuestionField
            key={question.id}
            question={question}
            number={index + 1}
            answer={answers[index]!}
            missing={checked && missing.includes(question)}
            onChange={(part) => change(index, part)}
          />
        ))}
        <div className="space-y-4 border-t border-line pt-6">
          <p className="font-medium">{t('answers.beforeSending')}</p>
          <FormError error={checked && missing.length > 0 ? t('answers.missingCount', { count: missing.length }) : checked && nothing ? t('answers.nothing') : send.error} />
          <Button type="submit" busy={send.isPending} className="w-full sm:w-auto">{t(survey.hasAnswered ? 'answers.update' : 'answers.send')}</Button>
        </div>
      </form>
      <LeaveGuard dirty={dirty} />
    </div>
  );
}

function Sent({ endsAt }: { endsAt: string }) {
  const { t, i18n } = useTranslation();
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    window.scrollTo({ top: 0 });
    title.current?.focus();
  }, []);
  return (
    <div className="mx-auto max-w-xl py-8">
      <h1 ref={title} tabIndex={-1} className="text-3xl font-semibold outline-none">{t('answers.sentTitle')}</h1>
      <p className="mt-3 text-lg">{t('answers.sentText', { date: formatDateTime(endsAt, i18n.language) })}</p>
      <p className="mt-3 text-muted">{t('answers.sentLater')} <PrivacyLink /></p>
      <Link to="/" className={buttonClass('primary', 'mt-8')}>{t('notFound.home')}</Link>
    </div>
  );
}

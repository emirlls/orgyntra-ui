import { useTranslation } from 'react-i18next';
import { useNumbers } from '@/shared/i18n/numbers';
import { useSeen } from '@/shared/ui/useSeen';
import type { QuestionResult } from './reportApi';

export function QuestionResults({ questions }: { questions: QuestionResult[] }) {
  const { t } = useTranslation();
  const { score } = useNumbers();
  return (
    <ol className="space-y-8">
      {questions.map((question, index) => (
        <li key={question.id} className="border-t border-line pt-5">
          <h3 className="text-lg font-semibold break-words">{index + 1}. {question.text}</h3>
          <p className="mt-1 text-sm text-muted">
            {t('reports.answers', { count: question.answerCount })}
            {question.average !== null && `, ${t('reports.averageOf', { score: score(question.average) })}`}
            {question.kind === 'MultipleChoice' && `. ${t('reports.many')}`}
          </p>
          {question.kind === 'Text' ? <p className="mt-3 max-w-2xl">{t('reports.written')}</p> : question.answerCount > 0 && <Answers question={question} />}
        </li>
      ))}
    </ol>
  );
}

/** Each bar has its number beside it, so nothing has to be read off the length alone. */
function Answers({ question: { kind, answers, answerCount } }: { question: QuestionResult }) {
  const { t } = useTranslation();
  const { share } = useNumbers();
  const seen = useSeen<HTMLUListElement>();
  const label = ({ number, option }: QuestionResult['answers'][number]) => {
    if (option !== null) return option;
    if (kind === 'YesNo') return t(`answers.${(['yes', 'no', 'unsure'] as const)[number! - 1]!}`);
    return number === 1 ? t('answers.lowest') : number === 5 ? t('answers.highest') : String(number);
  };
  return (
    <ul {...seen} className="mt-4 max-w-3xl space-y-2.5">
      {answers.map((answer, index) => (
        <li key={index} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 sm:grid-cols-[13rem_1fr_6rem]">
          <span className="min-w-0 break-words">{label(answer)}</span>
          <span className="order-last col-span-2 h-3 sm:order-none sm:col-span-1" aria-hidden>
            <span className="grow block h-full rounded-r-full bg-positive" style={{ width: `${(answer.count / answerCount) * 100}%` }} />
          </span>
          <span className="text-right tabular-nums">{share(answer.count, answerCount)} <span className="text-muted">({answer.count})</span></span>
        </li>
      ))}
    </ul>
  );
}

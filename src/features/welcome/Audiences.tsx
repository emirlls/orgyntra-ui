import { Check } from 'lucide-react';
import type { ComponentType } from 'react';
import { useTranslation } from 'react-i18next';
import { cx } from '@/shared/ui/cx';

/** A detail of the screen each group works with; the text beside it says the same. */
const Pictures = { employees: Scale, peopleOps: Invited, management: Bars } satisfies Record<string, ComponentType>;

export function Audiences() {
  const { t } = useTranslation();
  return (
    <dl className="mt-10 grid gap-5 md:grid-cols-3">
      {(Object.keys(Pictures) as (keyof typeof Pictures)[]).map((key) => {
        const Picture = Pictures[key];
        return (
          <div key={key} className="flex flex-col rounded-3xl bg-tint p-6 lg:p-8">
            <dt className="font-display text-2xl font-semibold">{t(`welcome.use.${key}.title`)}</dt>
            <dd className="mt-2">{t(`welcome.use.${key}.text`)}</dd>
            <dd className="mt-auto pt-8" aria-hidden><div className="flex h-24 flex-col justify-end"><Picture /></div></dd>
          </div>
        );
      })}
    </dl>
  );
}

function Scale() {
  return (
    <div className="grid grid-cols-5 gap-2">
      {[1, 2, 3, 4, 5].map((value) => (
        <span key={value} className={cx('flex h-12 items-center justify-center rounded-lg text-lg font-medium', value === 4 ? 'bg-primary text-white' : 'bg-surface')}>{value}</span>
      ))}
    </div>
  );
}

function Invited() {
  const { t } = useTranslation();
  return (
    <div className="flex flex-wrap gap-2">
      {(['software', 'sales', 'support'] as const).map((key) => (
        <span key={key} className="flex items-center gap-1.5 rounded-full bg-surface py-1.5 pr-4 pl-3 font-medium"><Check className="size-4 text-accent" />{t(`welcome.sample.${key}`)}</span>
      ))}
    </div>
  );
}

function Bars() {
  return (
    <div className="space-y-2">
      {[[5, 12, 83], [27, 32, 41], [49, 29, 22]].map(([negative, neutral, positive]) => (
        <div key={negative} className="flex h-5 gap-0.5 *:first:rounded-l-md *:last:rounded-r-md">
          <span className="bg-negative" style={{ flex: negative }} />
          <span className="bg-neutral" style={{ flex: neutral }} />
          <span className="bg-positive" style={{ flex: positive }} />
        </div>
      ))}
    </div>
  );
}

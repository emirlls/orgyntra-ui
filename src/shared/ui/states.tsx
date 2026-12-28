import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { errorText } from '@/shared/api/errors';
import { Button } from './Button';

/** An empty, refused or missing screen: what it is and what to do next. */
export const Message = ({ title, text, children }: { title: string; text: string; children?: ReactNode }) => (
  <div className="rounded-xl border border-dashed border-line px-6 py-12 text-center">
    <h2 className="text-xl font-semibold">{title}</h2>
    <p className="mx-auto mt-2 max-w-md text-muted">{text}</p>
    {children && <div className="mt-6 flex justify-center gap-3">{children}</div>}
  </div>
);

export function ErrorState({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  const { t } = useTranslation();
  return (
    <div role="alert">
      <Message title={t('errors.loadTitle')} text={errorText(error)}>
        <Button look="secondary" onClick={onRetry}>{t('errors.retry')}</Button>
      </Message>
    </div>
  );
}

export function Loading() {
  const { t } = useTranslation();
  return (
    <div role="status" className="space-y-3">
      <span className="sr-only">{t('common.loading')}</span>
      {[80, 65, 72].map((width) => (
        <div key={width} className="h-12 rounded-md bg-line/50 motion-safe:animate-pulse" style={{ width: `${width}%` }} />
      ))}
    </div>
  );
}

export const FormError = ({ error }: { error: unknown }) =>
  error ? <p role="alert" className="rounded-md bg-coral/10 px-3 py-2.5 font-medium text-coral-700">{typeof error === 'string' ? error : errorText(error)}</p> : null;

export const PageHeader = ({ title, text, children }: { title: string; text?: string; children?: ReactNode }) => (
  <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
    <div>
      <h1 className="text-3xl font-semibold">{title}</h1>
      {text && <p className="mt-2 max-w-xl text-muted">{text}</p>}
    </div>
    {children}
  </header>
);

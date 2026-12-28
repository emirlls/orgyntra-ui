import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Button, buttonClass } from '@/shared/ui/Button';
import { Message } from '@/shared/ui/states';

export function NotFoundPage() {
  const { t } = useTranslation();
  return (
    <main className="mx-auto max-w-lg px-6 py-24">
      <Message title={t('notFound.title')} text={t('notFound.text')}>
        <Link to="/" className={buttonClass('primary')}>{t('notFound.home')}</Link>
      </Message>
    </main>
  );
}

export function RouteErrorPage() {
  const { t } = useTranslation();
  return (
    <main className="mx-auto max-w-lg px-6 py-24">
      <Message title={t('errors.pageTitle')} text={t('errors.pageText')}>
        <Button onClick={() => window.location.reload()}>{t('errors.reload')}</Button>
      </Message>
    </main>
  );
}

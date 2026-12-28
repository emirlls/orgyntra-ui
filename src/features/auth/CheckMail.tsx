import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/ui/Button';
import { AuthLayout } from './AuthLayout';

/** Says the same for every address: only its owner learns whether it has an account. */
export function CheckMail({ text, onBack }: { text: string; onBack: () => void }) {
  const { t } = useTranslation();
  return (
    <AuthLayout title={t('auth.checkMail')} text={text}>
      <p className="mb-6 text-muted">{t('auth.notArrived')}</p>
      <Button look="secondary" onClick={onBack}>{t('auth.sendAgain')}</Button>
    </AuthLayout>
  );
}

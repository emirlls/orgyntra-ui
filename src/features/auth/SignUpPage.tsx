import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { isSignUpOpen, requestSignUp } from './authApi';
import { AuthLayout } from './AuthLayout';
import { CheckMail } from './CheckMail';
import { EmailForm } from './EmailForm';

export function SignUpPage() {
  const { t } = useTranslation();
  const status = useQuery({ queryKey: ['sign-up'], queryFn: isSignUpOpen });
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  if (sent) return <CheckMail text={t('auth.signUpSent', { email })} onBack={() => setSent(false)} />;

  return (
    <AuthLayout title={t('auth.signUpTitle')} text={status.data === false ? t('auth.closed') : t('auth.signUpText')}>
      {status.data !== false && (
        <EmailForm
          initial={email}
          send={requestSignUp}
          onSent={(address) => {
            setEmail(address);
            setSent(true);
          }}
        />
      )}
      <p className="mt-8 text-muted">
        {t('auth.haveAccount')} <Link to="/login" className="font-semibold text-cobalt-700 underline underline-offset-4">{t('auth.login')}</Link>
      </p>
    </AuthLayout>
  );
}

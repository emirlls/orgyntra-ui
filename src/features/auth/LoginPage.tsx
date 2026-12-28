import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Link, Navigate, useLocation, useNavigate } from 'react-router';
import { useSession } from '@/shared/auth/session';
import { isSignUpOpen } from './authApi';
import { AuthLayout } from './AuthLayout';
import { LoginForm } from './LoginForm';

export function LoginPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const from = (useLocation().state as { from?: string } | null)?.from ?? '/';
  const signedIn = useSession((s) => s.tokens !== null);
  const signUp = useQuery({ queryKey: ['sign-up'], queryFn: isSignUpOpen });
  if (signedIn) return <Navigate to={from} replace />;

  return (
    <AuthLayout title={t('auth.loginTitle')}>
      <LoginForm action={t('auth.login')} onSignedIn={() => void navigate(from, { replace: true })} />
      <p className="mt-5"><Link to="/forgot-password" className="font-semibold text-cobalt-700 underline underline-offset-4">{t('auth.forgot')}</Link></p>
      {signUp.data && (
        <p className="mt-8 text-muted">
          {t('auth.noCompany')} <Link to="/sign-up" className="font-semibold text-cobalt-700 underline underline-offset-4">{t('auth.openCompany')}</Link>
        </p>
      )}
    </AuthLayout>
  );
}

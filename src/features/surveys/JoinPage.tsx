import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, Navigate, useLocation, useNavigate } from 'react-router';
import { toast } from 'sonner';
import { AuthLayout } from '@/features/auth/AuthLayout';
import { errorText } from '@/shared/api/errors';
import { useSession } from '@/shared/auth/session';
import { buttonClass } from '@/shared/ui/Button';
import { Loading } from '@/shared/ui/states';
import { joinSurvey } from './surveyApi';

/** The invite link of a survey. Signs in first when needed and comes back here. */
export function JoinPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const client = useQueryClient();
  const { hash } = useLocation();
  const code = hash.slice(1);
  const signedIn = useSession((s) => s.tokens !== null);
  // Joining twice changes nothing, so it can be asked for like a page.
  const join = useQuery({ queryKey: ['join', code], queryFn: () => joinSurvey(code), enabled: signedIn && code !== '', retry: false, gcTime: 0 });
  const companyId = join.data;

  useEffect(() => {
    if (!companyId) return;
    useSession.getState().selectCompany(companyId);
    void client.invalidateQueries({ queryKey: ['company', companyId] });
    toast.success(t('join.done'));
    void navigate('/', { replace: true });
  }, [companyId, client, navigate, t]);

  if (code !== '' && !signedIn) return <Navigate to="/login" replace state={{ from: `/join${hash}` }} />;
  if (code === '' || join.isError) {
    return (
      <AuthLayout title={t('join.failed')} text={code === '' ? t('auth.linkIncomplete') : errorText(join.error)}>
        <Link to="/" className={buttonClass('secondary')}>{t('notFound.home')}</Link>
      </AuthLayout>
    );
  }
  return <AuthLayout title={t('join.title')}><Loading /></AuthLayout>;
}

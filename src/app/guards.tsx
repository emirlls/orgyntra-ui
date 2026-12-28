import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Navigate, Outlet, useLocation } from 'react-router';
import { signOut } from '@/features/auth/authApi';
import { useMe } from '@/features/auth/meApi';
import { useCan, useCompany } from '@/features/company/companyApi';
import { useSession } from '@/shared/auth/session';
import type { Permission } from '@/shared/domain/permissions';
import { Button } from '@/shared/ui/Button';
import { ErrorState, Loading, Message } from '@/shared/ui/states';

/** Lets a signed-in account through once it is known which company it works in and what it may do there. */
export function RequireCompany() {
  const { t } = useTranslation();
  const location = useLocation();
  const signedIn = useSession((s) => s.tokens !== null);
  const companyId = useSession((s) => s.companyId);
  const selectCompany = useSession((s) => s.selectCompany);
  const me = useMe();
  const companies = me.data?.companies;
  // The remembered company may be gone, or the account may have been removed from it.
  const valid = companies?.some((c) => c.id === companyId) ?? false;
  const fallback = valid ? undefined : companies?.[0]?.id;
  const company = useCompany(valid);

  useEffect(() => {
    if (fallback) selectCompany(fallback);
  }, [fallback, selectCompany]);

  if (!signedIn) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  if (me.isError) {
    return (
      <Centered>
        <ErrorState error={me.error} onRetry={() => void me.refetch()} />
        {/* The account itself may be gone; trying again would never help then. */}
        <div className="mt-4 text-center"><Button look="quiet" onClick={() => void signOut()}>{t('nav.signOut')}</Button></div>
      </Centered>
    );
  }
  if (companies?.length === 0) {
    return (
      <Centered>
        <Message
          title={t(me.data?.isPlatformAdmin ? 'noCompany.platformTitle' : 'noCompany.title')}
          text={t(me.data?.isPlatformAdmin ? 'noCompany.platformText' : 'noCompany.text', { email: me.data?.email })}
        >
          <Button onClick={() => void signOut()}>{t('nav.signOut')}</Button>
        </Message>
      </Centered>
    );
  }
  if (company.isError) return <Centered><ErrorState error={company.error} onRetry={() => void company.refetch()} /></Centered>;
  if (!valid || company.isPending) return <Centered><Loading /></Centered>;
  return <Outlet />;
}

export function RequirePermission({ permission }: { permission: Permission }) {
  const { t } = useTranslation();
  return useCan(permission) ? <Outlet /> : <Message title={t('errors.forbiddenTitle')} text={t('errors.forbiddenText')} />;
}

const Centered = ({ children }: { children: React.ReactNode }) => <main className="mx-auto max-w-lg px-6 py-24">{children}</main>;

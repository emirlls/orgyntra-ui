import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, Navigate, Outlet, useLocation } from 'react-router';
import { signOut } from '@/features/auth/authApi';
import { useMe } from '@/features/auth/meApi';
import { useCan, useCompany } from '@/features/company/companyApi';
import { useSession } from '@/shared/auth/session';
import type { Permission } from '@/shared/domain/permissions';
import { Button, buttonClass } from '@/shared/ui/Button';
import { ErrorState, Loading, Message } from '@/shared/ui/states';

/** Lets a signed-in account through once it is known which company it works in and what it may do there. */
export function RequireCompany() {
  const { t } = useTranslation();
  const location = useLocation();
  const signedIn = useSession((s) => s.tokens !== null);
  const companyId = useSession((s) => s.companyId);
  const selectCompany = useSession((s) => s.selectCompany);
  const me = useMe();
  const companies = me.data?.companies.filter((c) => !c.isSuspended);
  // The remembered company may be gone, or the account may have been removed from it.
  const valid = companies?.some((c) => c.id === companyId) ?? false;
  const fallback = valid ? undefined : companies?.[0]?.id;
  const company = useCompany(valid);

  useEffect(() => {
    if (fallback) selectCompany(fallback);
  }, [fallback, selectCompany]);

  if (!signedIn) {
    // Whoever only typed the address gets to know the product; whoever asked for a page signs in and gets it.
    if (location.pathname === '/') return <Navigate to="/welcome" replace />;
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }
  if (me.isError) return <AccountError error={me.error} onRetry={() => void me.refetch()} />;
  if (companies?.length === 0) {
    if (me.data?.isPlatformAdmin) return <Navigate to="/platform" replace />;
    const suspended = me.data?.companies[0]?.name;
    return (
      <Centered>
        <Message
          title={suspended ? t('noCompany.suspendedTitle', { company: suspended }) : t('noCompany.title')}
          text={suspended ? t('noCompany.suspendedText') : t('noCompany.text', { email: me.data?.email })}
        >
          <Button onClick={() => void signOut()}>{t('nav.signOut')}</Button>
        </Message>
      </Centered>
    );
  }
  if (company.isError) {
    // Also when the company has been suspended or left meanwhile, which only the account's own data tells.
    const retry = () => void me.refetch().then(() => company.refetch());
    return <Centered><ErrorState error={company.error} onRetry={retry} /></Centered>;
  }
  if (!valid || company.isPending) return <Centered><Loading /></Centered>;
  return <Outlet />;
}

/** Lets only the platform administrator through; no company is needed. */
export function RequirePlatformAdmin() {
  const { t } = useTranslation();
  const location = useLocation();
  const signedIn = useSession((s) => s.tokens !== null);
  const me = useMe();
  if (!signedIn) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (me.isError) return <AccountError error={me.error} onRetry={() => void me.refetch()} />;
  if (me.isPending) return <Centered><Loading /></Centered>;
  if (!me.data.isPlatformAdmin) {
    return (
      <Centered>
        <Message title={t('errors.forbiddenTitle')} text={t('errors.forbiddenText')}>
          <Link to="/" className={buttonClass('primary')}>{t('notFound.home')}</Link>
        </Message>
      </Centered>
    );
  }
  return <Outlet />;
}

export function RequirePermission({ permission }: { permission: Permission }) {
  const { t } = useTranslation();
  return useCan(permission) ? <Outlet /> : <Message title={t('errors.forbiddenTitle')} text={t('errors.forbiddenText')} />;
}

function AccountError({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  const { t } = useTranslation();
  return (
    <Centered>
      <ErrorState error={error} onRetry={onRetry} />
      {/* The account itself may be gone; trying again would never help then. */}
      <div className="mt-4 text-center"><Button look="quiet" onClick={() => void signOut()}>{t('nav.signOut')}</Button></div>
    </Centered>
  );
}

const Centered = ({ children }: { children: React.ReactNode }) => <main className="mx-auto max-w-lg px-6 py-24">{children}</main>;

import { Building2, ChartColumn, ClipboardList, Home, LogOut, Menu, Network, UserRound, UsersRound, X } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, NavLink, Outlet } from 'react-router';
import { signOut } from '@/features/auth/authApi';
import { useMe } from '@/features/auth/meApi';
import { useCan, useCompany } from '@/features/company/companyApi';
import { useSession } from '@/shared/auth/session';
import { fullName } from '@/shared/domain/people';
import { Permissions } from '@/shared/domain/permissions';
import { cx } from '@/shared/ui/cx';
import { LanguageSwitch } from '@/shared/ui/LanguageSwitch';
import { Logo } from '@/shared/ui/Logo';

export function AppShell() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const { data: me } = useMe();
  const { data: company } = useCompany();
  const viewPeople = useCan(Permissions.viewPeople);
  const manageSurveys = useCan(Permissions.manageSurveys);
  const viewReports = useCan(Permissions.viewReports);
  const manageCompany = useCan(Permissions.manageCompany);

  const items = [
    { to: '/', icon: Home, label: t('nav.home'), show: true },
    { to: '/surveys', icon: ClipboardList, label: t('nav.surveys'), show: manageSurveys },
    { to: '/reports', icon: ChartColumn, label: t('nav.reports'), show: viewReports },
    { to: '/members', icon: UserRound, label: t('nav.members'), show: viewPeople },
    { to: '/teams', icon: UsersRound, label: t('nav.teams'), show: viewPeople },
    { to: '/departments', icon: Network, label: t('nav.departments'), show: viewPeople },
    { to: '/company', icon: Building2, label: t('nav.company'), show: manageCompany },
  ].filter((item) => item.show);

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[15.5rem_1fr]">
      <a href="#content" className="sr-only z-50 rounded-md bg-white px-4 py-2 focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        {t('nav.skip')}
      </a>
      <aside className="flex flex-col bg-cobalt-900 text-white lg:sticky lg:top-0 lg:h-dvh">
        <div className="flex h-16 items-center justify-between px-5">
          <Logo />
          <button
            type="button"
            className="-mr-2 rounded-md p-2 lg:hidden"
            aria-expanded={open}
            aria-controls="menu"
            aria-label={t(open ? 'nav.closeMenu' : 'nav.openMenu')}
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
        <div id="menu" className={cx('flex-1 flex-col px-3 pb-4 lg:flex', open ? 'flex' : 'hidden')}>
          <CompanyName name={company?.name} />
          <nav aria-label={t('nav.label')} className="mt-4 space-y-1">
            {items.map(({ to, icon: Icon, label }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  cx('flex items-center gap-3 rounded-md px-3 py-2.5 font-medium', isActive ? 'bg-white text-cobalt-900' : 'text-white/85 hover:bg-white/10')
                }
              >
                <Icon className="size-5" aria-hidden />
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="mt-6 border-t border-white/20 px-3 pt-4 lg:mt-auto">
            <p className="truncate font-medium">{me && fullName(me)}</p>
            <p className="truncate text-sm text-white/75">{me?.email}</p>
            <Link to="/privacy" className="mt-3 block w-fit rounded text-sm text-white/85 underline-offset-4 hover:underline">{t('privacy.nav')}</Link>
            <div className="mt-3 flex items-center justify-between">
              <button type="button" className="flex items-center gap-2 rounded text-sm text-white/85 hover:text-white" onClick={() => void signOut()}>
                <LogOut className="size-4" aria-hidden />
                {t('nav.signOut')}
              </button>
              <LanguageSwitch onDark />
            </div>
          </div>
        </div>
      </aside>
      <main id="content" className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-8 lg:py-12">
        <Outlet />
      </main>
    </div>
  );
}

/** A choice only for an account that works in more than one company. */
function CompanyName({ name }: { name?: string }) {
  const { t } = useTranslation();
  const { data: me } = useMe();
  const companyId = useSession((s) => s.companyId);
  const selectCompany = useSession((s) => s.selectCompany);
  if ((me?.companies.length ?? 0) < 2) return <p className="truncate px-3 font-display text-lg font-semibold">{name}</p>;
  return (
    <select
      aria-label={t('nav.switchCompany')}
      className="w-full rounded-md border border-white/30 bg-cobalt-900 px-3 py-2 font-medium text-white"
      value={companyId ?? ''}
      onChange={(event) => selectCompany(event.target.value)}
    >
      {me?.companies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
    </select>
  );
}

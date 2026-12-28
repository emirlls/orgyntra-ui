import { LogOut, Menu, X, type LucideIcon } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, NavLink, Outlet } from 'react-router';
import { signOut } from '@/features/auth/authApi';
import { useMe } from '@/features/auth/meApi';
import { fullName } from '@/shared/domain/people';
import { cx } from '@/shared/ui/cx';
import { LanguageSwitch } from '@/shared/ui/LanguageSwitch';
import { Logo } from '@/shared/ui/Logo';
import { ThemeSwitch } from '@/shared/ui/ThemeSwitch';

export interface NavItem {
  to: string;
  icon: LucideIcon;
  label: string;
  /** Marked only on exactly this page, not on those below it. */
  end?: boolean;
}

/** The frame of every signed-in page: the menu, the account and the page itself. */
export function Shell({ heading, items }: { heading: ReactNode; items: NavItem[] }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const { data: me } = useMe();

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[15.5rem_1fr]">
      <a href="#content" className="sr-only z-50 rounded-lg bg-surface px-4 py-2 focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        {t('nav.skip')}
      </a>
      <aside className="flex flex-col bg-panel text-white lg:sticky lg:top-0 lg:h-dvh lg:overflow-y-auto">
        <div className="flex h-16 shrink-0 items-center justify-between px-5">
          <Logo />
          <button
            type="button"
            className="-mr-2 rounded-lg p-2 lg:hidden"
            aria-expanded={open}
            aria-controls="menu"
            aria-label={t(open ? 'nav.closeMenu' : 'nav.openMenu')}
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
        <div id="menu" className={cx('flex-1 flex-col px-3 pb-4 lg:flex', open ? 'flex' : 'hidden')}>
          {heading}
          <nav aria-label={t('nav.label')} className="mt-3 space-y-0.5">
            {items.map(({ to, icon: Icon, label, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                viewTransition
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  cx('flex items-center gap-3 rounded-lg px-3 py-2 font-medium transition-colors', isActive ? 'bg-white/12 text-white [&>svg]:text-turquoise' : 'text-white/85 hover:bg-white/10')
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
              <div className="flex items-center gap-2"><ThemeSwitch onDark /><LanguageSwitch onDark /></div>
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

import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { LanguageSwitch } from '@/shared/ui/LanguageSwitch';
import { Logo } from '@/shared/ui/Logo';
import { ThemeSwitch } from '@/shared/ui/ThemeSwitch';
import { TilePattern } from '@/shared/ui/TilePattern';

export function AuthLayout({ title, text, children }: { title: string; text?: string; children: ReactNode }) {
  const { t } = useTranslation();
  return (
    <div className="min-h-dvh bg-surface lg:grid lg:grid-cols-[1.1fr_1fr]">
      <div className="relative flex h-36 flex-col justify-between overflow-hidden bg-panel lg:h-auto">
        <TilePattern />
        <div className="relative w-fit rounded-br-3xl bg-panel px-6 py-5 text-white lg:px-10 lg:py-7"><Link to="/welcome" className="rounded"><Logo /></Link></div>
        <div className="relative hidden max-w-lg rounded-tr-[4rem] bg-panel px-10 pt-10 pb-12 text-white lg:block">
          <p className="font-display text-4xl leading-tight font-semibold text-balance">{t('auth.panelTitle')}</p>
          <p className="mt-4 max-w-md text-lg text-white/85">{t('auth.panelText')}</p>
        </div>
      </div>
      <main className="flex flex-col px-6 py-6 sm:px-10">
        <div className="flex items-center gap-5 self-end"><Link to="/privacy" className="rounded text-sm font-medium text-muted underline-offset-4 hover:underline">{t('privacy.nav')}</Link><LanguageSwitch /><ThemeSwitch /></div>
        <div className="mx-auto my-auto w-full max-w-sm py-8">
          <h1 className="text-3xl font-semibold">{title}</h1>
          {text && <p className="mt-3 text-muted">{text}</p>}
          <div className="mt-8">{children}</div>
        </div>
      </main>
    </div>
  );
}

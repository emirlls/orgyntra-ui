import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { LanguageSwitch } from '@/shared/ui/LanguageSwitch';
import { Logo } from '@/shared/ui/Logo';
import { ThemeSwitch } from '@/shared/ui/ThemeSwitch';

const Sections = {
  stored: ['noName', 'code', 'department', 'text'],
  seen: ['managers', 'report', 'comments', 'themes', 'log'],
  closing: ['deleted', 'noWay', 'model', 'comments'],
  risks: ['few', 'same', 'style', 'admin', 'backups', 'network'],
  advice: ['names', 'events', 'optional'],
} as const;

/** Open to everyone, also before signing in. */
export function PrivacyPage() {
  const { t } = useTranslation();
  return (
    <div className="min-h-dvh bg-surface">
      <header className="bg-panel text-white">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-6">
          <Link to="/" className="rounded"><Logo /></Link>
          <div className="flex items-center gap-3"><ThemeSwitch onDark /><LanguageSwitch onDark /></div>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-6 py-10 lg:py-16">
        <h1 className="text-4xl font-semibold">{t('privacy.title')}</h1>
        <p className="mt-4 max-w-2xl text-lg">{t('privacy.text')}</p>
        {(Object.keys(Sections) as (keyof typeof Sections)[]).map((section) => (
          <section key={section} className={section === 'risks' ? 'mt-10 rounded-2xl bg-tint p-6' : 'mt-10'}>
            <h2 className="text-2xl font-semibold">{t(`privacy.${section}.title`)}</h2>
            <ul className="mt-4 max-w-2xl list-disc space-y-2.5 pl-5 marker:text-turquoise">
              {Sections[section].map((item) => <li key={item}>{t(`privacy.${section}.${item}` as 'privacy.stored.noName')}</li>)}
            </ul>
          </section>
        ))}
      </main>
    </div>
  );
}

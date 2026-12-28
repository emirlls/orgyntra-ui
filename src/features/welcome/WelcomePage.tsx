import { useQuery } from '@tanstack/react-query';
import type { ComponentType } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { isSignUpOpen } from '@/features/auth/authApi';
import { useSession } from '@/shared/auth/session';
import { buttonClass } from '@/shared/ui/Button';
import { LanguageSwitch } from '@/shared/ui/LanguageSwitch';
import { Logo } from '@/shared/ui/Logo';
import { ThemeSwitch } from '@/shared/ui/ThemeSwitch';
import { TilePattern } from '@/shared/ui/TilePattern';
import { AnalysisStory } from './AnalysisStory';
import { Audiences } from './Audiences';
import { AnswerScreen, CompanyScreen, ReportScreen, SurveyScreen, ThemesScreen } from './GuideScreens';
import { HeroCards } from './HeroCards';

const Steps = { prepare: CompanyScreen, publish: SurveyScreen, answer: AnswerScreen, read: ReportScreen, themes: ThemesScreen } satisfies Record<string, ComponentType>;
const Promises = ['names', 'closing', 'texts', 'model'] as const;

const wide = 'mx-auto max-w-6xl px-6';

/** What a visitor sees first: what the product is, what it is for and how it is used. */
export function WelcomePage() {
  const { t } = useTranslation();
  return (
    <div className="min-h-dvh bg-surface">
      <Top />
      <div className="relative -mt-16 overflow-hidden bg-panel pt-16 text-white">
        <div className="absolute inset-y-0 right-0 w-full opacity-30 [mask-image:linear-gradient(to_right,transparent,black_75%)] lg:w-3/4 lg:opacity-100"><TilePattern quiet /></div>
        <div className={`${wide} relative grid items-center gap-12 pt-12 pb-12 lg:grid-cols-[1fr_1.05fr] lg:pt-14 lg:pb-16`}>
          <div>
            <h1 className="text-4xl leading-[1.08] font-semibold sm:text-5xl xl:text-6xl">{t('welcome.title')}</h1>
            <p className="mt-6 max-w-xl text-lg text-white/85">{t('welcome.text')}</p>
            <div className="mt-8"><Entrance /></div>
          </div>
          <div className="min-w-0"><HeroCards /></div>
        </div>
      </div>

      <main>
        <section id="use" className={`${wide} scroll-mt-16 py-16 lg:py-24`}>
          <h2 className="text-3xl font-semibold sm:text-4xl">{t('welcome.useTitle')}</h2>
          <Audiences />
        </section>

        <section id="ai" className="scroll-mt-16 overflow-hidden bg-panel py-16 text-white lg:py-24">
          <div className={wide}><AnalysisStory /></div>
        </section>

        <section id="guide" className="scroll-mt-16 bg-tint py-16 lg:py-24">
          <div className={wide}>
            <h2 className="text-3xl font-semibold sm:text-4xl">{t('welcome.guideTitle')}</h2>
            <p className="mt-3 max-w-2xl text-lg">{t('welcome.guideText')}</p>
            <ol className="mt-12 space-y-14 lg:space-y-20">
              {(Object.keys(Steps) as (keyof typeof Steps)[]).map((key, index) => {
                const Example = Steps[key];
                return (
                  <li key={key} className="grid gap-6 lg:grid-cols-[20rem_1fr] lg:gap-14">
                    <div className="self-start lg:sticky lg:top-28">
                      <span className="flex size-10 items-center justify-center rounded-full rounded-br-none bg-primary font-display text-lg font-semibold text-white" aria-hidden>{index + 1}</span>
                      <h3 className="mt-4 text-2xl font-semibold">{t(`welcome.steps.${key}.title`)}</h3>
                      <p className="mt-2">{t(`welcome.steps.${key}.text`)}</p>
                    </div>
                    <div className="min-w-0"><Example /></div>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>

        <section className={`${wide} grid gap-8 py-16 lg:grid-cols-[20rem_1fr] lg:gap-14 lg:py-20`}>
          <div>
            <h2 className="text-3xl font-semibold sm:text-4xl">{t('welcome.trustTitle')}</h2>
            <Link to="/privacy" className="mt-4 inline-block rounded font-semibold text-accent underline underline-offset-4">{t('welcome.trustLink')}</Link>
          </div>
          <div className="max-w-2xl">
            <ul className="list-disc space-y-3 pl-5 text-lg marker:text-turquoise">
              {Promises.map((key) => <li key={key}>{t(`welcome.trust.${key}`)}</li>)}
            </ul>
            <p className="mt-6 text-muted">{t('welcome.trustLimit')}</p>
          </div>
        </section>

        <section className="px-3 pb-3 sm:px-6 sm:pb-6">
          <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl bg-panel text-white">
            <div className="absolute inset-y-0 right-0 w-2/3 [mask-image:linear-gradient(to_right,transparent,black)]"><TilePattern quiet /></div>
            <div className="relative px-6 py-14 sm:px-12 lg:py-20">
              <p className="max-w-xl font-display text-3xl leading-tight font-semibold text-balance sm:text-4xl">{t('auth.panelTitle')}</p>
              <div className="mt-8"><Entrance /></div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

/** Stays in sight; on a small screen without the links within the page. */
function Top() {
  const { t } = useTranslation();
  const link = 'rounded text-sm font-medium text-white/85 transition-colors hover:text-white';
  return (
    <header className="sticky top-0 z-30 bg-panel/85 text-white backdrop-blur-md">
      <div className={`${wide} flex h-16 items-center justify-between gap-6`}>
        <Logo />
        <nav data-jump aria-label={t('nav.label')} className="hidden gap-7 md:flex">
          <a href="#use" className={link}>{t('welcome.navUse')}</a>
          <a href="#ai" className={link}>{t('insights.name')}</a>
          <a href="#guide" className={link}>{t('welcome.navGuide')}</a>
          <Link to="/privacy" className={link}>{t('privacy.nav')}</Link>
        </nav>
        <div className="flex items-center gap-3"><ThemeSwitch onDark /><LanguageSwitch onDark /></div>
      </div>
    </header>
  );
}

/** The way in: back to the company, to signing in or, where that is allowed, to a company of one's own. */
function Entrance() {
  const { t } = useTranslation();
  const signedIn = useSession((s) => s.tokens !== null);
  const signUp = useQuery({ queryKey: ['sign-up'], queryFn: isSignUpOpen, enabled: !signedIn });
  if (signedIn) return <Link to="/" className={buttonClass('light')}>{t('welcome.enter')}</Link>;
  return (
    <div className="flex flex-wrap gap-3">
      <Link to="/login" className={buttonClass('light')}>{t('auth.login')}</Link>
      {signUp.data && <Link to="/sign-up" className={buttonClass('outline')}>{t('auth.openCompany')}</Link>}
    </div>
  );
}

import { useQuery } from '@tanstack/react-query';
import type { ComponentType } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { isSignUpOpen } from '@/features/auth/authApi';
import { ThemeCard } from '@/features/insights/ThemeCard';
import { useSession } from '@/shared/auth/session';
import { buttonClass } from '@/shared/ui/Button';
import { LanguageSwitch } from '@/shared/ui/LanguageSwitch';
import { Logo } from '@/shared/ui/Logo';
import { TilePattern } from '@/shared/ui/TilePattern';
import { AnalysisStory } from './AnalysisStory';
import { AnswerScreen, CompanyScreen, ReportScreen, SurveyScreen, ThemesScreen } from './GuideScreens';

const Audiences = ['employees', 'peopleOps', 'management'] as const;
const Steps = { prepare: CompanyScreen, publish: SurveyScreen, answer: AnswerScreen, read: ReportScreen, themes: ThemesScreen } satisfies Record<string, ComponentType>;
const Promises = ['names', 'closing', 'texts', 'model'] as const;

const wide = 'mx-auto max-w-6xl px-6';

/** What a visitor sees first: what the product is, what it is for and how it is used. */
export function WelcomePage() {
  const { t } = useTranslation();
  return (
    <div className="min-h-dvh bg-white">
      <div className="relative overflow-hidden bg-cobalt-900 text-white">
        <div className="absolute inset-y-0 right-0 hidden w-[46%] lg:block"><TilePattern /></div>
        <header className="relative">
          <div className={`${wide} flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-5`}>
            <Logo />
            <nav aria-label={t('nav.label')} className="flex items-center gap-5 rounded-md bg-cobalt-900 lg:px-5 lg:py-2.5">
              <Link to="/privacy" className="rounded text-sm font-medium text-white/85 underline-offset-4 hover:underline">{t('privacy.nav')}</Link>
              <LanguageSwitch onDark />
            </nav>
          </div>
        </header>
        <div className={`${wide} relative pt-10 pb-16 lg:pt-24 lg:pb-32`}>
          <div className="lg:w-[50%]">
            <h1 className="text-4xl leading-[1.08] font-semibold sm:text-5xl lg:text-6xl">{t('welcome.title')}</h1>
            <p className="mt-6 max-w-xl text-lg text-white/85">{t('welcome.text')}</p>
            <div className="mt-8"><Entrance /></div>
          </div>
          <div className="absolute right-6 bottom-12 hidden w-[25rem] rounded-2xl bg-cobalt-100 p-3 text-ink lg:block">
            <p className="px-2 pt-1 pb-3 font-semibold text-cobalt-900">{t('insights.name')}</p>
            <ThemeCard theme={{ topic: 'WorkLifeBalance', sentiment: 'Positive', commentCount: 5, title: t('welcome.sample.flexTitle'), summary: t('welcome.sample.flexText') }} />
          </div>
        </div>
      </div>

      <main>
        <section className={`${wide} py-16 lg:py-20`}>
          <h2 className="text-3xl font-semibold">{t('welcome.useTitle')}</h2>
          <dl className="mt-8 grid gap-8 md:grid-cols-3 md:gap-10">
            {Audiences.map((key) => (
              <div key={key} className="border-t-2 border-turquoise pt-4">
                <dt className="font-display text-xl font-semibold">{t(`welcome.use.${key}.title`)}</dt>
                <dd className="mt-2">{t(`welcome.use.${key}.text`)}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="overflow-hidden bg-cobalt-900 py-16 text-white lg:py-24">
          <div className={wide}><AnalysisStory /></div>
        </section>

        <section id="guide" className="bg-cobalt-50 py-16 lg:py-20">
          <div className={wide}>
            <h2 className="text-3xl font-semibold">{t('welcome.guideTitle')}</h2>
            <p className="mt-3 max-w-2xl text-lg">{t('welcome.guideText')}</p>
            <ol className="mt-12 space-y-14 lg:space-y-20">
              {(Object.keys(Steps) as (keyof typeof Steps)[]).map((key, index) => {
                const Example = Steps[key];
                return (
                  <li key={key} className="grid gap-6 lg:grid-cols-[20rem_1fr] lg:gap-14">
                    <div>
                      <span className="flex size-10 items-center justify-center rounded-full rounded-br-none bg-cobalt-700 font-display text-lg font-semibold text-white" aria-hidden>{index + 1}</span>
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
            <h2 className="text-3xl font-semibold">{t('welcome.trustTitle')}</h2>
            <Link to="/privacy" className="mt-4 inline-block rounded font-semibold text-cobalt-700 underline underline-offset-4">{t('welcome.trustLink')}</Link>
          </div>
          <div className="max-w-2xl">
            <ul className="list-disc space-y-3 pl-5 text-lg marker:text-turquoise">
              {Promises.map((key) => <li key={key}>{t(`welcome.trust.${key}`)}</li>)}
            </ul>
            <p className="mt-6 text-muted">{t('welcome.trustLimit')}</p>
          </div>
        </section>

        <section className="bg-cobalt-900 text-white">
          <div className={`${wide} flex flex-wrap items-center justify-between gap-6 py-12`}>
            <p className="max-w-xl font-display text-2xl font-semibold text-balance">{t('auth.panelTitle')}</p>
            <Entrance />
          </div>
        </section>
      </main>
    </div>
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

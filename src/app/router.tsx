import { createBrowserRouter } from 'react-router';
import { AnswerPage } from '@/features/answers/AnswerPage';
import { AuditLogPage, PlatformAuditLogPage } from '@/features/audit/AuditLogPages';
import { InvitePage } from '@/features/auth/InvitePage';
import { LoginPage } from '@/features/auth/LoginPage';
import { OpenCompanyPage } from '@/features/auth/OpenCompanyPage';
import { ForgotPasswordPage, ResetPasswordPage } from '@/features/auth/PasswordResetPages';
import { SignUpPage } from '@/features/auth/SignUpPage';
import { CompanyPage } from '@/features/company/CompanyPage';
import { HomePage } from '@/features/home/HomePage';
import { ThemeReviewPage } from '@/features/insights/ThemeReviewPage';
import { DepartmentsPage } from '@/features/people/DepartmentsPage';
import { MembersPage } from '@/features/people/MembersPage';
import { TeamsPage } from '@/features/people/TeamsPage';
import { CompaniesPage } from '@/features/platform/CompaniesPage';
import { PrivacyPage } from '@/features/privacy/PrivacyPage';
import { ReportPage } from '@/features/reports/ReportPage';
import { ReportsPage } from '@/features/reports/ReportsPage';
import { InviteesTab } from '@/features/surveys/InviteesTab';
import { JoinPage } from '@/features/surveys/JoinPage';
import { QuestionsTab } from '@/features/surveys/QuestionsTab';
import { SurveyPage } from '@/features/surveys/SurveyPage';
import { SurveysPage } from '@/features/surveys/SurveysPage';
import { WelcomePage } from '@/features/welcome/WelcomePage';
import { Permissions } from '@/shared/domain/permissions';
import { AppShell } from './AppShell';
import { RequireCompany, RequirePermission, RequirePlatformAdmin } from './guards';
import { NotFoundPage, RouteErrorPage } from './pages';
import { PlatformShell } from './PlatformShell';

export const router = createBrowserRouter([
  {
    errorElement: <RouteErrorPage />,
    children: [
      { path: '/welcome', element: <WelcomePage /> },
      { path: '/login', element: <LoginPage /> },
      { path: '/sign-up', element: <SignUpPage /> },
      { path: '/open-company', element: <OpenCompanyPage /> },
      { path: '/forgot-password', element: <ForgotPasswordPage /> },
      { path: '/reset-password', element: <ResetPasswordPage /> },
      { path: '/invite', element: <InvitePage /> },
      { path: '/join', element: <JoinPage /> },
      { path: '/privacy', element: <PrivacyPage /> },
      {
        element: <RequireCompany />,
        children: [
          {
            element: <AppShell />,
            children: [
              { path: '/', element: <HomePage /> },
              { path: '/my-surveys/:surveyId', element: <AnswerPage /> },
              {
                element: <RequirePermission permission={Permissions.manageSurveys} />,
                children: [
                  { path: '/surveys', element: <SurveysPage /> },
                  {
                    path: '/surveys/:surveyId',
                    element: <SurveyPage />,
                    children: [
                      { index: true, element: <QuestionsTab /> },
                      { path: 'invitees', element: <InviteesTab /> },
                    ],
                  },
                ],
              },
              {
                element: <RequirePermission permission={Permissions.viewReports} />,
                children: [
                  { path: '/reports', element: <ReportsPage /> },
                  { path: '/reports/:reportId', element: <ReportPage /> },
                ],
              },
              {
                element: <RequirePermission permission={Permissions.reviewThemes} />,
                children: [{ path: '/reports/:reportId/themes', element: <ThemeReviewPage /> }],
              },
              {
                element: <RequirePermission permission={Permissions.viewPeople} />,
                children: [
                  { path: '/members', element: <MembersPage /> },
                  { path: '/teams/:teamId?', element: <TeamsPage /> },
                  { path: '/departments', element: <DepartmentsPage /> },
                ],
              },
              {
                element: <RequirePermission permission={Permissions.manageCompany} />,
                children: [{ path: '/company', element: <CompanyPage /> }],
              },
              {
                element: <RequirePermission permission={Permissions.viewAuditLog} />,
                children: [{ path: '/audit-log', element: <AuditLogPage /> }],
              },
            ],
          },
        ],
      },
      {
        element: <RequirePlatformAdmin />,
        children: [
          {
            element: <PlatformShell />,
            children: [
              { path: '/platform', element: <CompaniesPage /> },
              { path: '/platform/audit-log', element: <PlatformAuditLogPage /> },
            ],
          },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);

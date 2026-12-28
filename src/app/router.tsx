import { createBrowserRouter } from 'react-router';
import { InvitePage } from '@/features/auth/InvitePage';
import { LoginPage } from '@/features/auth/LoginPage';
import { SignUpPage } from '@/features/auth/SignUpPage';
import { CompanyPage } from '@/features/company/CompanyPage';
import { HomePage } from '@/features/home/HomePage';
import { DepartmentsPage } from '@/features/people/DepartmentsPage';
import { MembersPage } from '@/features/people/MembersPage';
import { TeamsPage } from '@/features/people/TeamsPage';
import { Permissions } from '@/shared/domain/permissions';
import { AppShell } from './AppShell';
import { RequireCompany, RequirePermission } from './guards';
import { NotFoundPage, RouteErrorPage } from './pages';

export const router = createBrowserRouter([
  {
    errorElement: <RouteErrorPage />,
    children: [
      { path: '/login', element: <LoginPage /> },
      { path: '/sign-up', element: <SignUpPage /> },
      { path: '/invite', element: <InvitePage /> },
      {
        element: <RequireCompany />,
        children: [
          {
            element: <AppShell />,
            children: [
              { path: '/', element: <HomePage /> },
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
            ],
          },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);

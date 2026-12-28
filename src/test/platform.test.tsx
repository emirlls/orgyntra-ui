import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from '@/app/App';
import { router } from '@/app/router';
import { useSession } from '@/shared/auth/session';
import { Permissions } from '@/shared/domain/permissions';
import { fakeApi } from './fakeApi';

const membership = { id: 'c1', name: 'Yıldız', role: 'CompanyAdmin', isSuspended: false };
const me = (change: object) => () => ({ data: { id: 'u1', email: 'can@x.test', name: 'Can', surname: 'Er', isPlatformAdmin: false, companies: [membership], ...change } });
const list = (items: unknown[]) => () => ({ data: { totalCount: items.length, items } });
const row = { id: 'c1', name: 'Yıldız', creationTime: '2026-12-01T09:00:00Z', suspendedAt: null, memberCount: 12, surveyCount: 2, responseCount: 15 };
const platform = {
  'GET /me': me({ isPlatformAdmin: true, companies: [] }),
  'GET /platform/companies/usage': () => ({ data: { companyCount: 2, suspendedCompanyCount: 1, memberCount: 1250, surveyCount: 2, responseCount: 15 } }),
  'GET /platform/companies': list([row, { ...row, id: 'c2', name: 'Boş', memberCount: 0 }]),
  'POST /platform/companies': () => ({ status: 204 }),
  'POST /platform/companies/c1/suspend': () => ({ status: 204 }),
  'POST /platform/companies/c2/admin-invitation': () => ({ status: 204 }),
};
const company = (permissions: string[]) => ({
  'GET /me': me({}),
  'GET /company': () => ({ data: { ...membership, permissions } }),
  'GET /my-surveys': list([]),
});
const open = async (path: string) => {
  await act(() => router.navigate(path));
  render(<App />);
  return userEvent.setup();
};

beforeEach(() => {
  useSession.getState().setTokens({ access: 'access', refresh: 'refresh', expiresAt: Date.now() + 3_600_000 });
  useSession.getState().selectCompany('c1');
});

describe('the platform administrator', () => {
  it('lands on the companies, asks outside of any company and opens one', async () => {
    const calls = fakeApi(platform);
    const user = await open('/');
    expect(await screen.findByRole('heading', { name: 'Şirketler' })).toBeVisible();
    expect(await screen.findByText('1.250')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Şirket aç' }));
    const dialog = within(screen.getByRole('dialog'));
    await user.type(dialog.getByLabelText('Şirket adı'), 'Deniz');
    await user.click(dialog.getByRole('button', { name: 'Aç ve davet gönder' }));
    expect(await dialog.findByText('Geçerli bir e-posta yazın.')).toBeVisible();
    await user.type(dialog.getByLabelText('Yöneticinin e-postası'), 'ada@deniz.test');
    await user.click(dialog.getByRole('button', { name: 'Aç ve davet gönder' }));

    expect(await screen.findByText('ada@deniz.test adresine davet gönderildi')).toBeVisible();
    expect(calls.find((c) => c.method === 'POST')?.body).toEqual({ name: 'Deniz', email: 'ada@deniz.test' });
    expect(calls.filter((c) => c.path.startsWith('/platform/')).every((c) => c.headers['__tenant'] === undefined)).toBe(true);
  });

  it('suspends a company only after confirming, and invites an admin only where nobody has joined', async () => {
    const calls = fakeApi(platform);
    const user = await open('/platform');
    await user.click(await screen.findByRole('button', { name: 'Yıldız şirketini kapat' }));
    expect(calls.some((c) => c.path.endsWith('/suspend'))).toBe(false);
    await user.click(within(screen.getByRole('dialog')).getAllByRole('button', { name: 'Kapat' }).find((b) => b.textContent === 'Kapat')!);
    expect(await screen.findByText('Şirket kapatıldı')).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Yıldız için yönetici davet et' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Boş için yönetici davet et' })).toBeVisible();
  });

  it('is the only one who gets there', async () => {
    const calls = fakeApi(company([]));
    await open('/platform');
    expect(await screen.findByRole('heading', { name: 'Bu sayfaya erişiminiz yok' })).toBeVisible();
    expect(calls.some((c) => c.path.startsWith('/platform'))).toBe(false);
  });
});

describe('the audit log', () => {
  const entry = { id: 'a1', occurredAt: '2026-12-01T09:00:00Z', action: 'MemberRoleChanged', actor: 'Person', actorName: 'Ayşe Yılmaz', subject: null, person: 'Can Er', role: 'PeopleOps' };

  it('says what was done and by whom', async () => {
    fakeApi({ ...company([Permissions.viewAuditLog]), 'GET /audit-log': list([entry, { ...entry, id: 'a2', action: 'SurveyClosed', actor: 'Automatic', actorName: null, subject: 'Nabız', person: null, role: null }]) });
    const user = await open('/');
    await user.click(await screen.findByRole('link', { name: 'Denetim kaydı' }));
    expect(await screen.findByText('Can Er için yeni rol: İnsan kaynakları')).toBeVisible();
    expect(screen.getByText('Ayşe Yılmaz')).toBeVisible();
    expect(screen.getByText('Nabız: kapandı')).toBeVisible();
    expect(screen.getByText('Otomatik')).toBeVisible();
  });

  it('is closed to other roles', async () => {
    fakeApi(company([Permissions.viewReports]));
    await open('/audit-log');
    expect(await screen.findByRole('heading', { name: 'Bu sayfaya erişiminiz yok' })).toBeVisible();
    expect(screen.queryByRole('link', { name: 'Denetim kaydı' })).not.toBeInTheDocument();
  });
});

it('tells the members of a suspended company', async () => {
  const calls = fakeApi({ 'GET /me': me({ companies: [{ ...membership, isSuspended: true }] }) });
  await open('/');
  expect(await screen.findByRole('heading', { name: 'Yıldız şu anda kapalı' })).toBeVisible();
  expect(calls.some((c) => c.path === '/company')).toBe(false);
});

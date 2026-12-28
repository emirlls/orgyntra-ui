import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from '@/app/App';
import { router } from '@/app/router';
import { useSession } from '@/shared/auth/session';
import { Permissions } from '@/shared/domain/permissions';
import { fakeApi, type Call } from './fakeApi';

const tokens = (access = 'access') => ({ access, refresh: 'refresh', expiresAt: Date.now() + 3_600_000 });
const answer = { access_token: 'new-access', refresh_token: 'new-refresh', expires_in: 3600 };
const me = { id: 'u1', email: 'ayse@x.test', name: 'Ayşe', surname: 'Yılmaz', isPlatformAdmin: false, companies: [{ id: 'c1', name: 'Yıldız', role: 'CompanyAdmin' }] };
const list = (items: unknown[]) => () => ({ data: { items, totalCount: items.length } });
const company = (permissions: string[]) => () => ({ data: { id: 'c1', name: 'Yıldız', role: 'CompanyAdmin', permissions } });

const inside = (permissions: string[] = Object.values(Permissions)) => ({
  'GET /me': () => ({ data: me }),
  'GET /company': company(permissions),
  'GET /departments': list([]),
  'GET /teams': list([{ id: 't1', name: 'Destek', memberCount: 1 }]),
  'GET /members': list([
    { id: 'm1', name: 'Can', surname: 'Er', email: 'can@x.test', role: 'Employee', departmentId: null, teamIds: ['t1'] },
    { id: 'm2', name: 'Ece', surname: 'Su', email: 'ece@x.test', role: 'Employee', departmentId: null, teamIds: [] },
  ]),
  'GET /invitations': list([]),
});

const open = async (path: string) => {
  await act(() => router.navigate(path));
  render(<App />);
  return userEvent.setup();
};
const signedIn = () => {
  useSession.getState().setTokens(tokens());
  useSession.getState().selectCompany('c1');
};
const sent = (calls: Call[], path: string, method = 'POST') => calls.filter((c) => c.path === path && c.method === method);

describe('signing in', () => {
  it('brings a visitor back to the page they asked for', async () => {
    fakeApi({ ...inside(), 'GET /sign-up': () => ({ data: { isOpen: true } }), 'POST /connect/token': () => ({ data: answer }) });
    const user = await open('/members');
    await user.type(await screen.findByLabelText('E-posta'), 'ayse@x.test');
    await user.type(screen.getByLabelText('Parola'), 'uzun-parola-1');
    await user.click(screen.getByRole('button', { name: 'Giriş yap' }));

    expect(await screen.findByRole('heading', { name: 'Üyeler' })).toBeVisible();
    expect(useSession.getState().companyId).toBe('c1');
  });

  it('explains a wrong password', async () => {
    fakeApi({ 'GET /sign-up': () => ({ data: { isOpen: false } }), 'POST /connect/token': () => ({ status: 400, data: { error: 'invalid_grant' } }) });
    const user = await open('/login');
    await user.type(await screen.findByLabelText('E-posta'), 'ayse@x.test');
    await user.type(screen.getByLabelText('Parola'), 'yanlis');
    await user.click(screen.getByRole('button', { name: 'Giriş yap' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('E-posta veya parola hatalı');
    expect(screen.queryByText('Şirket açın')).not.toBeInTheDocument();
  });

  it('renews a refused token once and repeats the request', async () => {
    useSession.getState().setTokens(tokens('old'));
    const calls = fakeApi({
      ...inside(),
      'GET /me': (call) => (call.headers.Authorization === 'Bearer new-access' ? { data: me } : { status: 401 }),
      'POST /connect/token': () => ({ data: answer }),
    });
    await open('/');

    expect(await screen.findByRole('heading', { name: 'Merhaba Ayşe' })).toBeVisible();
    expect(sent(calls, '/connect/token')).toHaveLength(1);
  });

  it('leaves a company the account was removed from', async () => {
    signedIn();
    useSession.getState().selectCompany('gone');
    fakeApi(inside());
    await open('/');

    expect(await screen.findByRole('heading', { name: 'Merhaba Ayşe' })).toBeVisible();
    expect(useSession.getState().companyId).toBe('c1');
  });
});

describe('an invitation link', () => {
  const preview = (hasAccount: boolean) => ({ 'POST /invitation-acceptance/preview': () => ({ data: { companyName: 'Yıldız', email: 'can@x.test', hasAccount } }) });

  it('opens an account, signs in and enters the company', async () => {
    const calls = fakeApi({
      ...inside(), ...preview(false),
      'POST /invitation-acceptance/sign-up': () => ({ data: { companyId: 'c1' } }),
      'POST /connect/token': () => ({ data: answer }),
    });
    const user = await open('/invite#secret');
    expect(await screen.findByRole('heading', { name: 'Yıldız sizi davet ediyor' })).toBeVisible();
    await user.type(screen.getByLabelText('Ad'), 'Can');
    await user.type(screen.getByLabelText('Soyad'), 'Er');
    await user.type(screen.getByLabelText('Parola belirleyin'), 'kisa');
    await user.click(screen.getByRole('button', { name: 'Hesap aç ve katıl' }));
    expect(await screen.findByText('En az 10 karakter, bir küçük harf ve bir rakam kullanın.')).toBeVisible();
    expect(sent(calls, '/invitation-acceptance/sign-up')).toHaveLength(0);

    await user.type(screen.getByLabelText('Parola belirleyin'), '-uzun-parola-1');
    await user.click(screen.getByRole('button', { name: 'Hesap aç ve katıl' }));

    await screen.findByRole('heading', { name: 'Merhaba Ayşe' });
    expect(sent(calls, '/invitation-acceptance/preview')).toHaveLength(1);
    expect(sent(calls, '/invitation-acceptance/sign-up')[0]?.body).toMatchObject({ token: 'secret', name: 'Can' });
    expect(sent(calls, '/connect/token')[0]?.body).toMatchObject({ username: 'can@x.test' });
  });

  it('signs an existing account in and joins', async () => {
    const calls = fakeApi({
      ...inside(), ...preview(true),
      'GET /me': () => ({ data: { ...me, email: 'can@x.test' } }),
      'POST /invitation-acceptance': () => ({ data: { companyId: 'c1' } }),
      'POST /connect/token': () => ({ data: answer }),
    });
    const user = await open('/invite#secret');
    await user.type(await screen.findByLabelText('Parola'), 'uzun-parola-1');
    await user.click(screen.getByRole('button', { name: 'Giriş yap ve katıl' }));

    await screen.findByRole('heading', { name: 'Merhaba Ayşe' });
    expect(sent(calls, '/invitation-acceptance')[0]).toMatchObject({ body: { token: 'secret' }, headers: { Authorization: 'Bearer new-access' } });
  });

  it('is not accepted with another signed-in account', async () => {
    signedIn();
    fakeApi({ ...inside(), ...preview(true) });
    await open('/invite#secret');

    expect(await screen.findByText(/Bu davet can@x.test için/)).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Katıl' })).not.toBeInTheDocument();
  });

  it('shows why a used link does not open', async () => {
    fakeApi({ 'POST /invitation-acceptance/preview': () => ({ status: 410, data: { error: { code: 'x', message: 'Bu davet geçersiz.' } } }) });
    await open('/invite#used');

    expect(await screen.findByText('Bu davet geçersiz.')).toBeVisible();
  });
});

describe('people', () => {
  beforeEach(signedIn);

  it('invites someone and shows the link with the token after the #', async () => {
    const calls = fakeApi({ ...inside(), 'POST /invitations': () => ({ data: { id: 'i1', token: 'tok', expiresAt: '2027-01-01T00:00:00Z' } }) });
    const user = await open('/members');
    await user.click(await screen.findByRole('button', { name: 'Kişi davet et' }));
    const dialog = within(screen.getByRole('dialog'));
    await user.type(dialog.getByLabelText('E-posta'), 'yeni@x.test');
    await user.selectOptions(dialog.getByLabelText('Takım'), 'Destek');
    await user.click(dialog.getByRole('button', { name: 'Bağlantı oluştur' }));

    expect(await screen.findByLabelText('Bağlantı')).toHaveValue(`${window.location.origin}/invite#tok`);
    expect(sent(calls, '/invitations')[0]).toMatchObject({ body: { email: 'yeni@x.test', role: 'Employee', departmentId: null, teamId: 't1' }, headers: { __tenant: 'c1' } });
  });

  it('adds only people who are not in the team yet', async () => {
    const calls = fakeApi({ ...inside(), 'POST /teams/t1/members': () => ({}) });
    const user = await open('/teams/t1');
    await user.click(await screen.findByRole('button', { name: 'Kişi ekle' }));
    const dialog = within(screen.getByRole('dialog'));
    await user.click(await dialog.findByRole('checkbox', { name: /Ece Su/ }));
    expect(dialog.queryByRole('checkbox', { name: /Can Er/ })).not.toBeInTheDocument();
    await user.click(dialog.getByRole('button', { name: '1 kişiyi ekle' }));

    await waitFor(() => expect(sent(calls, '/teams/t1/members')[0]?.body).toEqual({ memberIds: ['m2'] }));
  });

  it('shows the reason when the last administrator cannot be changed', async () => {
    fakeApi({ ...inside(), 'PUT /members/m1': () => ({ status: 409, data: { error: { code: 'x', message: 'En az bir yönetici kalmalı.' } } }) });
    const user = await open('/members');
    await user.click(await screen.findByRole('button', { name: 'Can Er üyesini düzenle' }));
    await user.click(screen.getByRole('button', { name: 'Kaydet' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('En az bir yönetici kalmalı.');
  });

  it('offers no changes to someone who may only look', async () => {
    fakeApi(inside([Permissions.viewPeople]));
    await open('/members');

    expect(await screen.findByText('Can Er')).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Kişi davet et' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /düzenle/ })).not.toBeInTheDocument();
  });

  it('keeps an employee out of the people pages', async () => {
    fakeApi(inside([]));
    await open('/members');

    expect(await screen.findByRole('heading', { name: 'Bu sayfaya erişiminiz yok' })).toBeVisible();
    expect(screen.queryByRole('link', { name: 'Üyeler' })).not.toBeInTheDocument();
  });
});

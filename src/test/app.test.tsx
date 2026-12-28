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
  'GET /my-surveys': list([]),
  'GET /reports': list([]),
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

  it('invites someone by e-mail', async () => {
    const calls = fakeApi({ ...inside(), 'POST /invitations': () => ({ status: 204 }) });
    const user = await open('/members');
    await user.click(await screen.findByRole('button', { name: 'Kişi davet et' }));
    const dialog = within(screen.getByRole('dialog'));
    await user.type(dialog.getByLabelText('E-posta'), 'yeni@x.test');
    await user.selectOptions(dialog.getByLabelText('Takım'), 'Destek');
    await user.click(dialog.getByRole('button', { name: 'Davet gönder' }));

    expect(await screen.findByText('yeni@x.test adresine davet gönderildi')).toBeVisible();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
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

describe('links from an e-mail', () => {
  it('open a company only after the address is proven', async () => {
    const calls = fakeApi({
      ...inside(),
      'GET /sign-up': () => ({ data: { isOpen: true } }),
      'POST /sign-up/request': () => ({ status: 204 }),
      'POST /sign-up/preview': () => ({ data: { email: 'ayse@x.test' } }),
      'POST /sign-up': () => ({ data: { companyId: 'c1', email: 'ayse@x.test' } }),
      'POST /connect/token': () => ({ data: answer }),
    });
    const user = await open('/sign-up');
    await user.type(await screen.findByLabelText('E-posta'), 'ayse@x.test');
    await user.click(screen.getByRole('button', { name: 'Bağlantı gönder' }));
    expect(await screen.findByRole('heading', { name: 'E-postanızı kontrol edin' })).toBeVisible();

    await act(() => router.navigate('/open-company#secret'));
    await user.type(await screen.findByLabelText('Şirket adı'), 'Yıldız');
    await user.type(screen.getByLabelText('Ad'), 'Ayşe');
    await user.type(screen.getByLabelText('Soyad'), 'Yılmaz');
    await user.type(screen.getByLabelText('Parola belirleyin'), 'uzun-parola-1');
    await user.click(screen.getByRole('button', { name: 'Şirketi aç' }));

    await screen.findByRole('heading', { name: 'Merhaba Ayşe' });
    expect(sent(calls, '/sign-up')[0]?.body).toMatchObject({ token: 'secret', companyName: 'Yıldız' });
  });

  it('set a new password and lead to signing in', async () => {
    const calls = fakeApi({ 'GET /sign-up': () => ({ data: { isOpen: false } }), 'POST /password-reset': () => ({ status: 204 }) });
    const user = await open('/reset-password#secret');
    await user.type(await screen.findByLabelText('Parola belirleyin'), 'yeni-parola-1');
    await user.click(screen.getByRole('button', { name: 'Parolayı değiştir' }));

    expect(await screen.findByRole('heading', { name: 'Giriş yapın' })).toBeVisible();
    expect(sent(calls, '/password-reset')[0]?.body).toEqual({ token: 'secret', password: 'yeni-parola-1' });
  });
});

describe('surveys', () => {
  const survey = (change: object = {}) => ({
    id: 's1', title: 'Nabız', description: null, status: 'Draft', endsAt: '2099-01-01T09:00:00Z', concurrencyStamp: 'one',
    questions: [
      { id: 'q1', kind: 'Scale', topic: 'Workload', text: 'İş yüküm uygun.', isRequired: true, options: [] },
      { id: 'q2', kind: 'Text', topic: null, text: 'Ne değişsin?', isRequired: false, options: [] },
    ],
    ...change,
  });
  const invitees = (change: object = {}) => () => ({ data: { everyoneId: null, teams: [], members: [], linkCount: 0, inviteCode: null, invitedCount: 0, responseCount: 0, ...change } });
  beforeEach(signedIn);

  it('saves the questions in their new order with the stamp it was given', async () => {
    const calls = fakeApi({ ...inside(), 'GET /surveys/s1': () => ({ data: survey() }), 'GET /surveys': list([]), 'PUT /surveys/s1': (call) => ({ data: survey({ ...(call.body as object), questions: [], concurrencyStamp: 'two' }) }) });
    const user = await open('/surveys/s1');
    await user.click(await screen.findByRole('button', { name: '2. soruyu yukarı taşı' }));
    expect(screen.getByRole('button', { name: 'Yayınla' })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Soru ekle' }));
    await user.click(screen.getByRole('button', { name: 'Kaydet' }));
    expect(await screen.findByText('Bu alanı doldurun.')).toBeVisible();
    expect(sent(calls, '/surveys/s1', 'PUT')).toHaveLength(0);

    await user.type(screen.getAllByLabelText('Soru metni')[2]!, 'Hangisi?');
    await user.selectOptions(screen.getAllByLabelText('Yanıt türü')[2]!, 'Tek seçim');
    await user.type(screen.getByLabelText('Seçenekler'), 'Bir\nİki\n');
    await user.click(screen.getByRole('button', { name: 'Kaydet' }));

    await waitFor(() => expect(sent(calls, '/surveys/s1', 'PUT')).toHaveLength(1));
    const body = sent(calls, '/surveys/s1', 'PUT')[0]?.body as { questions: { text: string; options: string[] }[] };
    expect(body).toMatchObject({ concurrencyStamp: 'one', endsAt: '2099-01-01T09:00:00.000Z' });
    expect(body.questions.map((q) => q.text)).toEqual(['Ne değişsin?', 'İş yüküm uygun.', 'Hangisi?']);
    expect(body.questions[2]?.options).toEqual(['Bir', 'İki']);
  });

  it('asks before unsaved changes are lost', async () => {
    fakeApi({ ...inside(), 'GET /surveys/s1': () => ({ data: survey() }), 'GET /surveys/s1/invitees': invitees() });
    const user = await open('/surveys/s1');
    await user.type(await screen.findByLabelText('Değerlendirme adı'), ' 2');
    await user.click(screen.getByRole('link', { name: 'Davetliler' }));
    await user.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Vazgeç' }));
    expect(screen.getByLabelText('Değerlendirme adı')).toHaveValue('Nabız 2');

    await user.click(screen.getByRole('link', { name: 'Davetliler' }));
    await user.click(await screen.findByRole('button', { name: 'Kaydetmeden çık' }));
    expect(await screen.findByText('0 kişi davetli')).toBeVisible();
  });

  it('says what is missing before publishing', async () => {
    fakeApi({ ...inside(), 'GET /surveys/s1': () => ({ data: survey({ endsAt: null }) }), 'GET /surveys/s1/invitees': invitees() });
    const user = await open('/surveys/s1');
    await user.click(await screen.findByRole('button', { name: 'Yayınla' }));
    const dialog = within(await screen.findByRole('dialog'));

    expect(await dialog.findByText(/bitiş zamanı seçin/)).toBeVisible();
    expect(dialog.getByText(/Birilerini davet edin/)).toBeVisible();
    expect(dialog.queryByRole('button', { name: 'Yayınla' })).not.toBeInTheDocument();
  });

  it('invites teams and people and publishes', async () => {
    const calls = fakeApi({
      ...inside(), 'GET /surveys/s1': () => ({ data: survey() }), 'GET /surveys/s1/invitees': invitees({ invitedCount: 3 }),
      'POST /surveys/s1/invitees': () => ({ status: 204 }), 'POST /surveys/s1/publish': () => ({ status: 204 }),
    });
    const user = await open('/surveys/s1/invitees');
    await user.selectOptions(await screen.findByLabelText('Takım davet et'), 'Destek');
    await user.click(screen.getByRole('button', { name: 'Kişi ekle' }));
    await user.click(await screen.findByRole('checkbox', { name: /Ece Su/ }));
    await user.click(screen.getByRole('button', { name: '1 kişiyi davet et' }));
    await waitFor(() => expect(sent(calls, '/surveys/s1/invitees').map((c) => c.body)).toEqual([{ teamIds: ['t1'] }, { memberIds: ['m2'] }]));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await user.click(screen.getByRole('button', { name: 'Yayınla' }));
    await user.click(await within(await screen.findByRole('dialog')).findByRole('button', { name: 'Yayınla' }));
    await waitFor(() => expect(sent(calls, '/surveys/s1/publish')).toHaveLength(1));
  });

  it('opens a link after signing in and shows the survey', async () => {
    useSession.getState().clear();
    const calls = fakeApi({
      ...inside([]), 'GET /sign-up': () => ({ data: { isOpen: false } }), 'POST /connect/token': () => ({ data: answer }),
      'POST /my-surveys/join': () => ({ data: { companyId: 'c1' } }), 'GET /my-surveys': list([{ id: 's1', title: 'Nabız', description: null, endsAt: '2099-01-01T09:00:00Z' }]),
    });
    const user = await open('/join#code');
    await user.type(await screen.findByLabelText('E-posta'), 'ayse@x.test');
    await user.type(screen.getByLabelText('Parola'), 'uzun-parola-1');
    await user.click(screen.getByRole('button', { name: 'Giriş yap' }));

    expect(await screen.findByRole('heading', { name: 'Nabız' })).toBeVisible();
    expect(sent(calls, '/my-surveys/join')[0]?.body).toEqual({ code: 'code' });
    expect(screen.queryByRole('link', { name: 'Değerlendirmeler' })).not.toBeInTheDocument();
  });
});

import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from '@/app/App';
import { router } from '@/app/router';
import { useSession } from '@/shared/auth/session';
import { fakeApi, type Call } from './fakeApi';

const questions = [
  { id: 'q1', kind: 'Scale', topic: 'Workload', text: 'İş yüküm uygun.', isRequired: true, options: [] },
  { id: 'q2', kind: 'MultipleChoice', topic: null, text: 'Neler eksik?', isRequired: false, options: [{ id: 'o1', text: 'Donanım' }, { id: 'o2', text: 'Zaman' }] },
  { id: 'q3', kind: 'Text', topic: null, text: 'Ne değişsin?', isRequired: false, options: [] },
];
const survey = { id: 's1', title: 'Nabız', description: null, endsAt: '2030-01-01T09:00:00Z', hasAnswered: false };
const me = { id: 'u1', email: 'can@x.test', name: 'Can', surname: 'Er', isPlatformAdmin: false, companies: [{ id: 'c1', name: 'Yıldız', role: 'Employee' }] };
const inside = (change: object = {}) => ({
  'GET /me': () => ({ data: me }),
  'GET /company': () => ({ data: { id: 'c1', name: 'Yıldız', role: 'Employee', permissions: [] } }),
  'GET /my-surveys': () => ({ data: { items: [{ ...survey, ...change }] } }),
  'GET /my-surveys/s1': () => ({ data: { ...survey, questions, answers: [], ...change } }),
  'PUT /my-surveys/s1/answers': () => ({ status: 204 }),
});
const sent = (calls: Call[]) => calls.filter((c) => c.method === 'PUT').map((c) => c.body);
const open = async (path: string) => {
  await act(() => router.navigate(path));
  render(<App />);
  return userEvent.setup();
};

describe('answering', () => {
  beforeEach(() => {
    useSession.getState().setTokens({ access: 'access', refresh: 'refresh', expiresAt: Date.now() + 3_600_000 });
    useSession.getState().selectCompany('c1');
  });

  it('goes from the home page to the answers and says that they were sent', async () => {
    const calls = fakeApi(inside());
    const user = await open('/');
    await user.click(await screen.findByRole('link', { name: 'Değerlendir: Nabız' }));

    await user.click(await screen.findByRole('radio', { name: '4' }));
    await user.click(screen.getByRole('checkbox', { name: 'Zaman' }));
    await user.type(screen.getByRole('textbox', { name: /Ne değişsin/ }), 'Az toplantı');
    expect(screen.getByText('İsim ve sizi tanıtacak ayrıntı yazmayın.')).toBeVisible();
    expect(screen.getByText('Adınız yanıtınızla gösterilmez. Az kişi katılırsa yanıtınız tahmin edilebilir.')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Yanıtlarımı gönder' }));

    expect(await screen.findByRole('heading', { name: 'Yanıtlarınız gönderildi' })).toHaveFocus();
    expect(sent(calls)).toEqual([{
      answers: [
        { questionId: 'q1', number: 4, optionIds: [], text: null },
        { questionId: 'q2', number: null, optionIds: ['o2'], text: null },
        { questionId: 'q3', number: null, optionIds: [], text: 'Az toplantı' },
      ],
    }]);
    await user.click(screen.getByRole('link', { name: 'Ana sayfaya git' }));
    expect(await screen.findByRole('heading', { name: 'Merhaba Can' })).toBeVisible();
  });

  it('starts an update from the earlier answers', async () => {
    const calls = fakeApi(inside({
      hasAnswered: true,
      answers: [{ questionId: 'q1', number: 2, optionIds: [], text: null }, { questionId: 'q2', number: null, optionIds: ['o1'], text: null }],
    }));
    const user = await open('/');
    expect(await screen.findByText('Yanıtladınız')).toBeVisible();
    await user.click(screen.getByRole('link', { name: 'Yanıtlarımı güncelle: Nabız' }));

    expect(await screen.findByRole('radio', { name: '2' })).toBeChecked();
    await user.click(screen.getByRole('radio', { name: '5, tamamen katılıyorum' }));
    await user.click(screen.getByRole('button', { name: 'Yanıtı temizle' }));
    await user.click(screen.getByRole('button', { name: 'Yanıtlarımı güncelle' }));

    await screen.findByRole('heading', { name: 'Yanıtlarınız gönderildi' });
    expect(sent(calls)).toEqual([{ answers: [{ questionId: 'q1', number: 5, optionIds: [], text: null }] }]);
  });

  it('leads to a required question that was left out', async () => {
    const calls = fakeApi(inside());
    const user = await open('/my-surveys/s1');
    await user.click(await screen.findByRole('button', { name: 'Yanıtlarımı gönder' }));

    const question = screen.getByRole('group', { name: /İş yüküm uygun/ });
    expect(question).toHaveFocus();
    expect(within(question).getByText('Bu soruyu yanıtlayın.')).toBeVisible();
    expect(screen.getByRole('alert')).toHaveTextContent('1 zorunlu soru yanıtsız.');
    expect(sent(calls)).toHaveLength(0);
  });

  it('keeps the answers on the screen when they could not be sent', async () => {
    fakeApi({ ...inside(), 'PUT /my-surveys/s1/answers': () => ({ status: 409, data: { error: { code: 'Orgyntra:Survey:NotOpen', message: 'Değerlendirme kapandı.' } } }) });
    const user = await open('/my-surveys/s1');
    await user.click(await screen.findByRole('radio', { name: '3' }));
    await user.click(screen.getByRole('button', { name: 'Yanıtlarımı gönder' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Değerlendirme kapandı.');
    expect(screen.getByRole('radio', { name: '3' })).toBeChecked();
    await user.click(within(screen.getByRole('navigation')).getByRole('link', { name: 'Ana sayfa' }));
    await user.click(await screen.findByRole('button', { name: 'Kaydetmeden çık' }));
    await waitFor(() => expect(router.state.location.pathname).toBe('/'));
  });
});

it('explains privacy to visitors who are not signed in', async () => {
  fakeApi({});
  await open('/privacy');
  expect(await screen.findByRole('heading', { name: 'Kalan riskler' })).toBeVisible();
});

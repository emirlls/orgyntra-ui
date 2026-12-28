import { act, cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from '@/app/App';
import { queryClient } from '@/app/queryClient';
import { router } from '@/app/router';
import { useSession } from '@/shared/auth/session';
import { Permissions } from '@/shared/domain/permissions';
import { fakeApi } from './fakeApi';

const listed = { id: 's1', title: 'Nabız', endsAt: '2026-12-01T09:00:00Z', invitedCount: 20, responseCount: 12, themesToReview: 0 };
const report = {
  ...listed,
  isParticipationLow: false,
  topics: [
    { topic: 'Workload', average: 2.25, negative: 8, neutral: 1, positive: 3 },
    { topic: 'Teamwork', average: 4.5, negative: 0, neutral: 3, positive: 9 },
  ],
  questions: [
    { id: 'q1', kind: 'SingleChoice', topic: null, text: 'Nerede?', answerCount: 10, average: null, answers: [{ number: null, option: 'Ofis', count: 4 }, { number: null, option: 'Ev', count: 6 }] },
    { id: 'q2', kind: 'Text', topic: null, text: 'Ne değişsin?', answerCount: 3, average: null, answers: [] },
  ],
  departments: { groups: [{ name: 'Satış', responseCount: 7 }, { name: null, responseCount: 5 }], topics: [{ topic: 'Teamwork', averages: [4.1, 4.9] }] },
  analysis: null,
  themes: [],
};
const inside = (change: object = {}, permissions: string[] = [Permissions.viewReports]) => ({
  'GET /me': () => ({ data: { id: 'u1', email: 'can@x.test', name: 'Can', surname: 'Er', isPlatformAdmin: false, companies: [{ id: 'c1', name: 'Yıldız', role: 'ReportViewer' }] } }),
  'GET /company': () => ({ data: { id: 'c1', name: 'Yıldız', role: 'ReportViewer', permissions } }),
  'GET /my-surveys': () => ({ data: { items: [] } }),
  'GET /reports': () => ({ data: { totalCount: 1, items: [listed] } }),
  'GET /reports/s1': () => ({ data: { ...report, ...change } }),
});
const open = async (path: string) => {
  await act(() => router.navigate(path));
  render(<App />);
  return userEvent.setup();
};

describe('reports', () => {
  beforeEach(() => {
    useSession.getState().setTokens({ access: 'access', refresh: 'refresh', expiresAt: Date.now() + 3_600_000 });
    useSession.getState().selectCompany('c1');
  });

  it('lead from the home page to the results', async () => {
    fakeApi(inside());
    const user = await open('/');
    await user.click(await screen.findByRole('link', { name: /Nabız.*Katılım %60/ }));

    expect(await screen.findByText('12 kişi yanıtladı')).toBeVisible();
    const bars = screen.getAllByRole('img');
    expect(bars[0]).toHaveAccessibleName('Olumsuz (1–2): %0, Nötr (3): %25, Olumlu (4–5): %75');
    expect(bars[1]).toHaveAccessibleName(/Olumsuz \(1–2\): %67/);
    const departments = within(screen.getByRole('region', { name: 'Departmanlar' }));
    expect(departments.getByRole('columnheader', { name: /Diğer/ })).toHaveTextContent('5 kişi');
    expect(departments.getByRole('row', { name: /iş birliği/ })).toHaveTextContent('4,14,9');
    expect(screen.getByText('Ev').closest('li')).toHaveTextContent('%60 (6)');
    expect(screen.getByText(/hiç kimseye gösterilmez/)).toBeVisible();
    expect(screen.queryByText(/Az kişi yanıtladı/)).not.toBeInTheDocument();
  });

  it('warn when few people answered and hide the comparison', async () => {
    fakeApi(inside({ responseCount: 2, isParticipationLow: true, departments: null }));
    await open('/reports/s1');
    expect(await screen.findByText(/Az kişi yanıtladı/)).toBeVisible();
    expect(screen.getByText(/en az iki grupta/)).toBeVisible();
  });

  it('link to each of their parts, the AI analysis only where there is one', async () => {
    fakeApi(inside({ analysis: 'Waiting' }));
    await open('/reports/s1');
    const links = within(await screen.findByRole('navigation', { name: 'Rapor bölümleri' })).getAllByRole('link');
    expect(links.map((link) => link.textContent)).toEqual(['Konular', 'Yapay zekâ analizi', 'Departmanlar', 'Sorular']);
    links.forEach((link) => expect(document.querySelector(link.getAttribute('href')!)).toContainElement(screen.getByRole('heading', { level: 2, name: new RegExp(link.textContent!) })));

    cleanup();
    fakeApi(inside());
    queryClient.clear();
    render(<App />);
    expect(await screen.findByRole('link', { name: 'Departmanlar' })).toBeVisible();
    expect(screen.queryByText(/Yapay zekâ analizi/)).not.toBeInTheDocument();
  });

  it('say so when nobody answered', async () => {
    fakeApi(inside({ responseCount: 0, topics: [], departments: null }));
    await open('/reports/s1');
    expect(await screen.findByRole('heading', { name: 'Kimse yanıt vermedi' })).toBeVisible();
    expect(screen.queryByRole('heading', { name: 'Sorular' })).not.toBeInTheDocument();
  });

  it('are closed to employees', async () => {
    const calls = fakeApi(inside({}, []));
    await open('/reports/s1');
    expect(await screen.findByRole('heading', { name: 'Bu sayfaya erişiminiz yok' })).toBeVisible();
    expect(screen.queryByRole('link', { name: 'Raporlar' })).not.toBeInTheDocument();
    expect(calls.some((call) => call.path.startsWith('/reports'))).toBe(false);
  });
});

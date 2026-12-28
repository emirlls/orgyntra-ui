import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from '@/app/App';
import { router } from '@/app/router';
import { useSession } from '@/shared/auth/session';
import { Permissions } from '@/shared/domain/permissions';
import { fakeApi } from './fakeApi';

const theme = { id: 't1', topic: 'Workload', sentiment: 'Negative', title: 'Toplantı yoğunluğu', summary: 'Çalışanlar toplantılardan yakınıyor.', commentCount: 8, status: 'Draft' };
const listed = { id: 's1', title: 'Nabız', endsAt: '2026-12-01T09:00:00Z', invitedCount: 20, responseCount: 12, themesToReview: 1 };
const report = { ...listed, isParticipationLow: false, topics: [], questions: [], departments: null, analysis: 'Completed', themes: [] };
const reviewer = [Permissions.viewReports, Permissions.reviewThemes];
const inside = (permissions: string[], reportChange: object = {}, review: object = {}) => ({
  'GET /me': () => ({ data: { id: 'u1', email: 'can@x.test', name: 'Can', surname: 'Er', isPlatformAdmin: false, companies: [{ id: 'c1', name: 'Yıldız', role: 'PeopleOps' }] } }),
  'GET /company': () => ({ data: { id: 'c1', name: 'Yıldız', role: 'PeopleOps', permissions } }),
  'GET /my-surveys': () => ({ data: { items: [] } }),
  'GET /reports': () => ({ data: { totalCount: 1, items: [listed] } }),
  'GET /reports/s1': () => ({ data: { ...report, ...reportChange } }),
  'GET /surveys/s1/themes': () => ({ data: { surveyTitle: 'Nabız', analysis: 'Completed', finishedAt: null, themes: [theme], ...review } }),
  'POST /themes/t1/publish': () => ({ status: 204 }),
  'POST /themes/t1/reject': () => ({ status: 204 }),
  'POST /surveys/s1/analysis/restart': () => ({ status: 204 }),
});
const open = async (path: string) => {
  await act(() => router.navigate(path));
  render(<App />);
  return userEvent.setup();
};

describe('themes of written answers', () => {
  beforeEach(() => {
    useSession.getState().setTokens({ access: 'access', refresh: 'refresh', expiresAt: Date.now() + 3_600_000 });
    useSession.getState().selectCompany('c1');
  });

  it('are changed and published by a reviewer who comes from the report list', async () => {
    const calls = fakeApi(inside(reviewer));
    const user = await open('/reports');
    await user.click(await screen.findByRole('link', { name: /Nabız.*1 tema onay bekliyor/ }));
    await user.click(await screen.findByRole('link', { name: '1 temayı incele' }));

    const editor = within(await screen.findByRole('form', { name: 'Toplantı yoğunluğu' }));
    expect(editor.getByText('Olumsuz')).toBeVisible();
    expect(editor.getByText('Bu yönde 8 yanıt')).toBeVisible();
    const title = editor.getByRole('textbox', { name: 'Başlık' });
    await user.clear(title);
    expect(editor.getByRole('button', { name: 'Yayınla' })).toBeDisabled();
    await user.type(title, 'Çok toplantı ');
    await user.click(editor.getByRole('button', { name: 'Yayınla' }));

    expect(await screen.findByText('Tema yayınlandı')).toBeVisible();
    expect(calls.find((c) => c.path === '/themes/t1/publish')?.body).toEqual({ title: 'Çok toplantı', summary: theme.summary });
  });

  it('can be taken back after they were published', async () => {
    const calls = fakeApi(inside(reviewer, {}, { themes: [{ ...theme, status: 'Published' }] }));
    const user = await open('/reports/s1/themes');
    expect(await screen.findByRole('button', { name: 'Değişikliği yayınla' })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Yayından kaldır' }));
    expect(await screen.findByText('Tema yayından kaldırıldı')).toBeVisible();
    expect(calls.some((c) => c.path === '/themes/t1/reject')).toBe(true);
  });

  it('are shown in the report without the way to the drafts to a report viewer', async () => {
    fakeApi(inside([Permissions.viewReports], { themesToReview: 0, themes: [{ ...theme, status: 'Published' }] }));
    await open('/reports/s1');
    expect(await screen.findByRole('heading', { name: 'Toplantı yoğunluğu' })).toBeVisible();
    expect(screen.queryByRole('link', { name: /tema/i })).not.toBeInTheDocument();
  });

  it('are closed to a report viewer before approval', async () => {
    const calls = fakeApi(inside([Permissions.viewReports]));
    await open('/reports/s1/themes');
    expect(await screen.findByRole('heading', { name: 'Bu sayfaya erişiminiz yok' })).toBeVisible();
    expect(calls.some((c) => c.path.endsWith('/themes'))).toBe(false);
  });

  it('can be reviewed while the rest of the analysis waits for the next night', async () => {
    fakeApi(inside(reviewer, { analysis: 'Waiting' }));
    await open('/reports/s1');
    expect(await screen.findByRole('link', { name: '1 temayı incele' })).toBeVisible();
    expect(screen.getByText(/onayınızı bekliyor/)).toBeVisible();
  });

  it('come after the night, and a failed analysis can be started again', async () => {
    const calls = fakeApi(inside(reviewer, { analysis: 'Waiting', themesToReview: 0 }, { analysis: 'Failed', themes: [] }));
    const user = await open('/reports/s1');
    expect(await screen.findByText(/gece analiz edilir/)).toBeVisible();
    await act(() => router.navigate('/reports/s1/themes'));
    await user.click(await screen.findByRole('button', { name: 'Analizi yeniden başlat' }));
    expect(await screen.findByText('Analiz bu gece yeniden denenecek')).toBeVisible();
    expect(calls.some((c) => c.path === '/surveys/s1/analysis/restart')).toBe(true);
  });
});

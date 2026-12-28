import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from '@/app/App';
import { router } from '@/app/router';
import { useSession } from '@/shared/auth/session';
import { fakeApi } from './fakeApi';

const open = async (path: string) => {
  await act(() => router.navigate(path));
  render(<App />);
  return userEvent.setup();
};
const signUp = (isOpen: boolean) => ({ 'GET /sign-up': () => ({ data: { isOpen } }) });
const title = 'Çalışanlarınızın düşüncesini isim görmeden öğrenin';

describe('the welcome page', () => {
  it('is what a visitor sees first', async () => {
    fakeApi(signUp(true));
    await open('/');

    expect(await screen.findByRole('heading', { level: 1, name: title })).toBeVisible();
    expect((await screen.findAllByRole('link', { name: 'Şirket açın' }))[0]).toHaveAttribute('href', '/sign-up');
    expect(screen.getAllByRole('link', { name: 'Giriş yap' })[0]).toHaveAttribute('href', '/login');
  });

  it('does not stand between a visitor and the page they asked for', async () => {
    fakeApi(signUp(true));
    await open('/members');

    expect(await screen.findByRole('heading', { name: 'Giriş yapın' })).toBeVisible();
  });

  it('offers no company of one’s own while sign-up is closed', async () => {
    const calls = fakeApi(signUp(false));
    await open('/welcome');

    await vi.waitFor(() => expect(calls).toHaveLength(1));
    expect(screen.queryByRole('link', { name: 'Şirket açın' })).not.toBeInTheDocument();
  });

  it('leads someone signed in back to the app', async () => {
    useSession.getState().setTokens({ access: 'access', refresh: 'refresh', expiresAt: Date.now() + 3_600_000 });
    fakeApi({});
    await open('/welcome');

    expect(screen.getAllByRole('link', { name: 'Uygulamaya git' })[0]).toHaveAttribute('href', '/');
    expect(screen.queryByRole('link', { name: 'Giriş yap' })).not.toBeInTheDocument();
  });

  it('lets a visitor decide about a summary of the AI without sending anything', async () => {
    const calls = fakeApi(signUp(true));
    const user = await open('/welcome');
    expect(await screen.findByRole('heading', { level: 2, name: /^Yapay zekâ/ })).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Yayınla' }));
    expect(screen.getByRole('button', { name: 'Yayınla' })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Yayından kaldır' }));
    expect(screen.getByText('Yayında değil')).toBeVisible();
    expect(calls.filter((call) => call.method !== 'GET')).toHaveLength(0);
  });

  it('changes between the light and the dark theme and remembers the choice', async () => {
    fakeApi(signUp(true));
    const user = await open('/welcome');
    await user.click(await screen.findByRole('button', { name: 'Koyu temaya geç' }));
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
    expect(localStorage.getItem('orgyntra.theme')).toBe('dark');

    await user.click(screen.getByRole('button', { name: 'Açık temaya geç' }));
    expect(document.documentElement).toHaveAttribute('data-theme', 'light');
  });

  it('lets a visitor try the questions without sending anything, in both languages', async () => {
    const calls = fakeApi(signUp(true));
    const user = await open('/welcome');
    await user.click(await screen.findByRole('radio', { name: '2' }));
    await user.click(screen.getByRole('radio', { name: 'Evet' }));
    expect(screen.getByRole('radio', { name: '2' })).toBeChecked();
    expect(calls.filter((call) => call.method !== 'GET')).toHaveLength(0);

    await user.click(screen.getByRole('button', { name: 'English' }));
    expect(await screen.findByRole('heading', { level: 1, name: /without seeing names/ })).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Türkçe' }));
  });
});

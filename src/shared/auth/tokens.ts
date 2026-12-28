import axios from 'axios';
import { apiUrl } from '@/shared/config';
import { useSession, type Tokens } from './session';

const Client = 'orgyntra-web';
/** Renewed this long before the end, so a request does not leave with a token about to expire. */
const Margin = 60_000;

interface TokenAnswer {
  access_token: string;
  refresh_token?: string;
  expires_in: number;
}

const post = async <T>(path: string, form: Record<string, string>) =>
  (await axios.post<T>(`${apiUrl}/connect/${path}`, new URLSearchParams({ client_id: Client, ...form }))).data;

const toTokens = (answer: TokenAnswer): Tokens => ({
  access: answer.access_token,
  refresh: answer.refresh_token ?? null,
  expiresAt: Date.now() + answer.expires_in * 1000,
});

export const requestTokens = async (email: string, password: string) =>
  toTokens(await post<TokenAnswer>('token', { grant_type: 'password', scope: 'orgyntra-api offline_access', username: email, password }));

export const revokeToken = (refresh: string) => post('revocat', { token: refresh, token_type_hint: 'refresh_token' });

let renewing: Promise<string | null> | null = null;

const renew = async (refused: string | null): Promise<string | null> => {
  // Another tab may have renewed them while this one waited.
  await useSession.persist.rehydrate();
  const current = useSession.getState().tokens;
  if (!current) return null;
  if (current.access !== refused && current.expiresAt - Margin > Date.now()) return current.access;
  try {
    if (!current.refresh) throw new Error('No refresh token.');
    const next = toTokens(await post<TokenAnswer>('token', { grant_type: 'refresh_token', refresh_token: current.refresh }));
    useSession.getState().setTokens(next);
    return next.access;
  } catch (error) {
    // Without a connection the session is still good; only the server's refusal ends it.
    if (axios.isAxiosError(error) && !error.response) throw error;
    useSession.getState().clear();
    return null;
  }
};

/** One renewal at a time, across tabs too: a refresh token can be used once. */
const renewOnce = (refused: string | null) => {
  renewing ??= (navigator.locks ? navigator.locks.request('orgyntra.renew', () => renew(refused)) : renew(refused)).finally(() => {
    renewing = null;
  });
  return renewing;
};

export const getAccessToken = async () => {
  const tokens = useSession.getState().tokens;
  if (!tokens) return null;
  return tokens.expiresAt - Margin > Date.now() ? tokens.access : renewOnce(null);
};

/** For a token the server refused before its time. */
export const replaceAccessToken = (refused: string) => renewOnce(refused);

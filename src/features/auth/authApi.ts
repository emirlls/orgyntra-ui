import { queryClient } from '@/app/queryClient';
import { http } from '@/shared/api/http';
import { useSession } from '@/shared/auth/session';
import { requestTokens, revokeToken } from '@/shared/auth/tokens';

/** Starts the keys of what a link from an e-mail opens. */
export const linkKey = 'mail-link';

export interface NewPerson {
  name: string;
  surname: string;
  password: string;
}

export interface Invitation {
  companyName: string;
  email: string;
  hasAccount: boolean;
}

/** Drops what the account before left on this device. What a link opens belongs to the link, not to an account. */
const forgetAccount = () => {
  useSession.getState().clear();
  queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== linkKey });
};

export const signIn = async (email: string, password: string) => {
  const tokens = await requestTokens(email, password);
  forgetAccount();
  useSession.getState().setTokens(tokens);
};

export const signOut = async () => {
  const refresh = useSession.getState().tokens?.refresh;
  forgetAccount();
  // The device is signed out either way.
  if (refresh) await revokeToken(refresh).catch(() => undefined);
};

export const isSignUpOpen = async () => (await http.get<{ isOpen: boolean }>('/sign-up')).data.isOpen;

export const requestSignUp = (email: string) => http.post('/sign-up/request', { email });

export const previewSignUp = async (token: string) => (await http.post<{ email: string }>('/sign-up/preview', { token })).data.email;

export const openCompany = async (token: string, input: NewPerson & { companyName: string }) =>
  (await http.post<{ companyId: string; email: string }>('/sign-up', { token, ...input })).data;

export const requestPasswordReset = (email: string) => http.post('/password-reset/request', { email });

export const resetPassword = (token: string, password: string) => http.post('/password-reset', { token, password });

export const previewInvitation = async (token: string) => (await http.post<Invitation>('/invitation-acceptance/preview', { token })).data;

export const signUpWithInvitation = async (token: string, person: NewPerson) =>
  (await http.post<{ companyId: string }>('/invitation-acceptance/sign-up', { token, ...person })).data.companyId;

export const acceptInvitation = async (token: string) =>
  (await http.post<{ companyId: string }>('/invitation-acceptance', { token })).data.companyId;

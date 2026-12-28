import { queryClient } from '@/app/queryClient';
import { http } from '@/shared/api/http';
import { useSession } from '@/shared/auth/session';
import { requestTokens, revokeToken } from '@/shared/auth/tokens';

export const invitationKey = 'invitation';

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

/** Drops what the account before left on this device. An open invitation belongs to the link, not to an account. */
const forgetAccount = () => {
  useSession.getState().clear();
  queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== invitationKey });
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

export const openCompany = async (input: NewPerson & { companyName: string; email: string }) =>
  (await http.post<{ companyId: string }>('/sign-up', input)).data.companyId;

export const previewInvitation = async (token: string) => (await http.post<Invitation>('/invitation-acceptance/preview', { token })).data;

export const signUpWithInvitation = async (token: string, person: NewPerson) =>
  (await http.post<{ companyId: string }>('/invitation-acceptance/sign-up', { token, ...person })).data.companyId;

export const acceptInvitation = async (token: string) =>
  (await http.post<{ companyId: string }>('/invitation-acceptance', { token })).data.companyId;

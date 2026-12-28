import axios, { type InternalAxiosRequestConfig } from 'axios';
import { useSession } from '@/shared/auth/session';
import { getAccessToken, replaceAccessToken } from '@/shared/auth/tokens';
import { apiUrl } from '@/shared/config';
import i18n from '@/shared/i18n';

interface SentConfig extends InternalAxiosRequestConfig {
  sentToken?: string;
  repeated?: boolean;
}

/** Every API call: adds the token, the company and the language, and repeats once when the token is refused. */
export const http = axios.create({ baseURL: `${apiUrl}/api/app`, timeout: 30_000 });

http.interceptors.request.use(async (config: SentConfig) => {
  const token = await getAccessToken();
  if (token) {
    config.sentToken = token;
    config.headers.set('Authorization', `Bearer ${token}`);
  }
  const { companyId } = useSession.getState();
  // The platform is outside of every company, also for an administrator who is a member of one.
  if (companyId && !config.url?.startsWith('/platform/')) config.headers.set('__tenant', companyId);
  config.headers.set('Accept-Language', i18n.language);
  return config;
});

http.interceptors.response.use(undefined, async (error: unknown) => {
  if (!axios.isAxiosError(error) || error.response?.status !== 401) throw error;
  const config = error.config as SentConfig | undefined;
  if (!config?.sentToken || config.repeated) throw error;
  config.repeated = true;
  if (!(await replaceAccessToken(config.sentToken))) throw error;
  return http(config);
});

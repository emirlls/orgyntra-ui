import axios, { AxiosError, AxiosHeaders, type AxiosAdapter, type InternalAxiosRequestConfig } from 'axios';
import { http } from '@/shared/api/http';

export interface Call {
  method: string;
  path: string;
  body: unknown;
  headers: Record<string, unknown>;
}

type Answer = { status?: number; data?: unknown };

const parse = (data: unknown) => {
  if (data instanceof URLSearchParams) return Object.fromEntries(data);
  if (typeof data !== 'string') return data;
  return data.startsWith('{') ? (JSON.parse(data) as unknown) : Object.fromEntries(new URLSearchParams(data));
};

/** Answers every request of the app from `routes` ("POST /members") and records what was sent. */
export const fakeApi = (routes: Record<string, (call: Call) => Answer>) => {
  const calls: Call[] = [];
  const adapter: AxiosAdapter = async (config: InternalAxiosRequestConfig) => {
    const path = new URL((config.baseURL ?? '') + config.url!).pathname.replace('/api/app', '');
    const call = { method: config.method!.toUpperCase(), path, body: parse(config.data), headers: { ...config.headers } };
    calls.push(call);
    const { status = 200, data = null } = routes[`${call.method} ${path}`]?.(call) ?? { status: 404 };
    const response = { data, status, statusText: '', headers: new AxiosHeaders(), config };
    if (status >= 400) throw new AxiosError('refused', undefined, config, null, response);
    return response;
  };
  http.defaults.adapter = adapter;
  axios.defaults.adapter = adapter;
  return calls;
};

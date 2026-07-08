import axios, { type AxiosInstance } from 'axios';
import { env } from '@/config/env';
import { toApiError } from './errors';
import type { ApiEnvelope } from './types';
import { useSessionStore } from '@/stores/session-store';

let refreshAttempted = false;

const PUBLIC_AUTH_ENDPOINTS = [
  '/auth/login',
  '/auth/register',
  '/auth/refresh',
  '/auth/verify-email',
  '/auth/resend-verification',
  '/auth/forgot-password',
  '/auth/reset-password',
];

const OPTIONAL_WIDGET_ENDPOINTS = ['/ai/recommendations'];

export function createApiClient(): AxiosInstance {
  const client = axios.create({
    baseURL: env.NEXT_PUBLIC_API_BASE_URL,
    timeout: 15_000,
    withCredentials: true,
    headers: { 'Content-Type': 'application/json' },
  });

  client.interceptors.request.use((config) => {
    config.headers['X-Request-Id'] = crypto.randomUUID();
    if (typeof window !== 'undefined') {
      const locale = localStorage.getItem('coachak.locale') ?? 'ar';
      config.headers['Accept-Language'] = locale;
      const requestUrl = String(config.url ?? '');
      const isPublicAuthRequest = PUBLIC_AUTH_ENDPOINTS.some((endpoint) =>
        requestUrl.includes(endpoint),
      );
      const token = useSessionStore.getState().accessToken;
      if (token && !isPublicAuthRequest) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  });

  client.interceptors.response.use(
    (response) => {
      const data = response.data;
      if (data && typeof data === 'object' && 'success' in data && 'data' in data) {
        return { ...response, data: (data as ApiEnvelope<unknown>).data };
      }
      return response;
    },
    async (error) => {
      const requestUrl = axios.isAxiosError(error) ? String(error.config?.url ?? '') : '';
      const isPublicAuthRequest = PUBLIC_AUTH_ENDPOINTS.some((endpoint) =>
        requestUrl.includes(endpoint),
      );
      const isOptionalWidgetRequest = OPTIONAL_WIDGET_ENDPOINTS.some(
        (endpoint) => requestUrl.includes(endpoint),
      );
      const apiError = toApiError(error, {
        silent: isPublicAuthRequest || isOptionalWidgetRequest,
      });

      if (
        apiError.code === 'UNAUTHORIZED' &&
        !refreshAttempted &&
        !isPublicAuthRequest
      ) {
        refreshAttempted = true;
        try {
          const refreshResponse = await client.post('/auth/refresh');
          const refreshed = refreshResponse.data as {
            accessToken: string;
          };
          const currentUser = useSessionStore.getState().user;
          if (currentUser) {
            useSessionStore
              .getState()
              .setAuthenticated(currentUser, refreshed.accessToken);
          }
          refreshAttempted = false;
          if (error.config) return client.request(error.config);
        } catch {
          if (typeof window !== 'undefined') {
            useSessionStore.getState().setUnauthenticated();
          }
          refreshAttempted = false;
        }
      }

      return Promise.reject(apiError);
    },
  );

  return client;
}

export const apiClient = createApiClient();

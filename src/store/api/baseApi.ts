import { createApi, fetchBaseQuery, type FetchArgs, type BaseQueryFn, type FetchBaseQueryError } from '@reduxjs/toolkit/query/react';
import type { RootState } from '../store';
import { updateToken, logout } from '../slices/authSlice';

const rawBaseQuery = fetchBaseQuery({
  baseUrl: '/api',
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as RootState).auth.token;
    if (token) headers.set('Authorization', `Bearer ${token}`);
    return headers;
  },
});

let refreshPromise: Promise<string | null> | null = null;

const baseQueryWithReauth: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (args, api, extraOptions) => {
  let result = await rawBaseQuery(args, api, extraOptions);

  if (result.error?.status === 401) {
    const { refreshToken } = (api.getState() as RootState).auth;

    if (!refreshToken) {
      api.dispatch(logout());
      return result;
    }

    // mutex: reuse an in-flight refresh so concurrent 401s don't race
    if (!refreshPromise) {
      refreshPromise = (async () => {
        const refreshResult = await rawBaseQuery(
          {
            url: `/auth/refresh-token?refresh_token=${encodeURIComponent(refreshToken)}`,
            method: 'POST',
          },
          api,
          extraOptions,
        );
        if (refreshResult.data && typeof refreshResult.data === 'object' && 'access_token' in refreshResult.data) {
          return (refreshResult.data as { access_token: string }).access_token;
        }
        return null;
      })().finally(() => { refreshPromise = null; });
    }

    const newToken = await refreshPromise;

    if (newToken) {
      api.dispatch(updateToken(newToken));
      result = await rawBaseQuery(args, api, extraOptions);
    } else {
      api.dispatch(logout());
    }
  }

  if (result.error) {
    console.error('API Error:', {
      endpoint: typeof args === 'string' ? args : args.url,
      status: result.error.status,
      data: result.error.data,
    });
  }

  return result;
};

export const baseApi = createApi({
  baseQuery: baseQueryWithReauth,
  tagTypes: [
    'BasicDetails',
    'POCs',
    'TentativeCounts',
    'Integrations',
    'Modules',
    'Pipeline',
    'FormConfig',
    'Domain',
    'Documents',
    'Submission',
    'CRMInfo',
    'CRMDocuments',
  ],
  endpoints: () => ({}),
});

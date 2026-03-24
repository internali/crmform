import { baseApi } from './baseApi';

export const authApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    sendOtp: build.mutation<unknown, { email: string }>({
      query: (body) => ({ url: '/auth/send-otp', method: 'POST', body }),
    }),
    verifyOtp: build.mutation<unknown, { email: string; otp: string }>({
      query: (body) => ({ url: '/auth/verify-otp', method: 'POST', body }),
    }),
    refreshToken: build.mutation<unknown, string>({
      query: (token) => ({
        url: `/auth/refresh-token?refresh_token=${encodeURIComponent(token)}`,
        method: 'POST',
      }),
    }),
  }),
});

export const { useSendOtpMutation, useVerifyOtpMutation, useRefreshTokenMutation } = authApi;

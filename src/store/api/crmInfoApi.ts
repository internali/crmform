import { baseApi } from './baseApi';
import type { CRMInfoUpdate, CRMInfoResponse } from '../../types/onboarding';

export const crmInfoApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    fetchCrmInfo: build.query<CRMInfoResponse, void>({
      query: () => '/client/crm-info/',
      providesTags: ['CRMInfo'],
      transformErrorResponse: (response) => {
        if (response.status === 404) return undefined;
        return response;
      },
    }),
    saveCrmInfo: build.mutation<CRMInfoResponse, CRMInfoUpdate>({
      query: (body) => ({ url: '/client/crm-info/', method: 'POST', body }),
      invalidatesTags: ['CRMInfo'],
    }),
  }),
});

export const { useFetchCrmInfoQuery, useSaveCrmInfoMutation } = crmInfoApi;

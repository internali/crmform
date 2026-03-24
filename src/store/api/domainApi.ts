import { baseApi } from './baseApi';
import type { DomainConfig } from '../../types/onboarding';

export const domainApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    fetchDomain: build.query<DomainConfig, void>({
      query: () => '/client/domain/',
      providesTags: ['Domain'],
      transformErrorResponse: (response) => {
        if (response.status === 404) return undefined;
        return response;
      },
    }),
    saveDomain: build.mutation<DomainConfig, DomainConfig>({
      query: (body) => ({ url: '/client/domain/', method: 'POST', body }),
      invalidatesTags: ['Domain'],
    }),
  }),
});

export const { useFetchDomainQuery, useSaveDomainMutation } = domainApi;

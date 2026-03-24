import { baseApi } from './baseApi';
import type { TentativeCounts, TentativeCountsResponse } from '../../types/onboarding';

export const tentativeCountsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    fetchTentativeCounts: build.query<TentativeCountsResponse, void>({
      query: () => '/client/tentative-counts/',
      providesTags: ['TentativeCounts'],
      transformErrorResponse: (response) => {
        if (response.status === 404) return undefined;
        return response;
      },
    }),
    saveTentativeCounts: build.mutation<TentativeCountsResponse, TentativeCounts>({
      query: (body) => ({ url: '/client/tentative-counts/', method: 'POST', body }),
      invalidatesTags: ['TentativeCounts'],
    }),
  }),
});

export const { useFetchTentativeCountsQuery, useSaveTentativeCountsMutation } = tentativeCountsApi;

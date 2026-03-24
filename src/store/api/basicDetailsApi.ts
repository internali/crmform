import { baseApi } from './baseApi';
import type { ClientBasicDetails, ClientBasicDetailsResponse } from '../../types/onboarding';

export const basicDetailsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    fetchBasicDetails: build.query<ClientBasicDetailsResponse | null, void>({
      query: () => '/client/basic-details',
      providesTags: ['BasicDetails'],
      transformErrorResponse: (response) => {
        if (response.status === 404) return undefined;
        return response;
      },
    }),
    saveBasicDetails: build.mutation<ClientBasicDetailsResponse, ClientBasicDetails>({
      query: (body) => ({ url: '/client/basic-details', method: 'POST', body }),
      invalidatesTags: ['BasicDetails'],
    }),
    updateBasicDetails: build.mutation<ClientBasicDetailsResponse, ClientBasicDetails>({
      query: (body) => ({ url: '/client/basic-details', method: 'POST', body }),
      invalidatesTags: ['BasicDetails'],
    }),
  }),
});

export const {
  useFetchBasicDetailsQuery,
  useSaveBasicDetailsMutation,
  useUpdateBasicDetailsMutation,
} = basicDetailsApi;

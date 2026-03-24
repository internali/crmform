import { baseApi } from './baseApi';
import type { ClientPOC, ClientPOCResponse } from '../../types/onboarding';

export const pocApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    fetchPocs: build.query<ClientPOCResponse[], void>({
      query: () => '/client/pocs',
      providesTags: ['POCs'],
      transformErrorResponse: (response) => {
        if (response.status === 404) return undefined;
        return response;
      },
    }),
    createPoc: build.mutation<ClientPOCResponse, ClientPOC>({
      query: (body) => ({ url: '/client/pocs', method: 'POST', body }),
      invalidatesTags: ['POCs'],
    }),
    updatePoc: build.mutation<ClientPOCResponse, { id: number; data: Partial<ClientPOC> }>({
      query: ({ id, data }) => ({ url: `/client/pocs/${id}`, method: 'PUT', body: data }),
      invalidatesTags: ['POCs'],
    }),
  }),
});

export const { useFetchPocsQuery, useCreatePocMutation, useUpdatePocMutation } = pocApi;

import { baseApi } from './baseApi';
import type { DocumentResponse } from '../../types/onboarding';

export const documentsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    fetchDocuments: build.query<DocumentResponse[], void>({
      query: () => '/client/onboarding-documents/',
      providesTags: ['Documents'],
      transformErrorResponse: (response) => {
        if (response.status === 404) return undefined;
        return response;
      },
    }),
    uploadDocument: build.mutation<unknown, { code: string; file: File }>({
      query: ({ code, file }) => {
        const formData = new FormData();
        formData.append('code', code);
        formData.append('file', file);
        return { url: '/client/onboarding-documents/', method: 'POST', body: formData };
      },
      invalidatesTags: ['Documents'],
    }),
    validateDocuments: build.query<unknown, void>({
      query: () => '/client/onboarding-documents/validate',
      transformErrorResponse: (response) => {
        if (response.status === 404) return undefined;
        return response;
      },
    }),
  }),
});

export const {
  useFetchDocumentsQuery,
  useUploadDocumentMutation,
  useLazyValidateDocumentsQuery,
} = documentsApi;

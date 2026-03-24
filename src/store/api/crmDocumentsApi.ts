import { baseApi } from './baseApi';
import type { CRMDocumentListResponse } from '../../types/onboarding';

export const crmDocumentsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    fetchCrmDocuments: build.query<CRMDocumentListResponse, void>({
      query: () => '/client/crm-documents/',
      providesTags: ['CRMDocuments'],
      transformErrorResponse: (response) => {
        if (response.status === 404) return undefined;
        return response;
      },
    }),
    uploadCrmDocument: build.mutation<unknown, { document_type_id: number; file: File }>({
      query: ({ document_type_id, file }) => {
        const formData = new FormData();
        formData.append('file', file);
        return {
          url: `/client/crm-documents/upload/${document_type_id}`,
          method: 'POST',
          body: formData,
        };
      },
      invalidatesTags: ['CRMDocuments'],
    }),
    deleteCrmDocument: build.mutation<unknown, number>({
      query: (document_type_id) => ({
        url: `/client/crm-documents/${document_type_id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['CRMDocuments'],
    }),
  }),
});

export const {
  useFetchCrmDocumentsQuery,
  useUploadCrmDocumentMutation,
  useDeleteCrmDocumentMutation,
} = crmDocumentsApi;

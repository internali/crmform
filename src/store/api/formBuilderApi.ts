import { baseApi } from './baseApi';
import type { FormConfigResponse, SectionConfigCreate } from '../../types/onboarding';

interface FormConfigCreatePayload {
  sections: SectionConfigCreate[];
}

export const formBuilderApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    fetchFormConfig: build.query<FormConfigResponse, void>({
      query: () => '/client/form-builder/config',
      providesTags: ['FormConfig'],
      transformErrorResponse: (response) => {
        if (response.status === 404) return undefined;
        return response;
      },
    }),
    saveFormConfig: build.mutation<unknown, FormConfigCreatePayload>({
      query: (body) => ({ url: '/client/form-builder/config', method: 'POST', body }),
      invalidatesTags: ['FormConfig'],
    }),
  }),
});

export const { useFetchFormConfigQuery, useSaveFormConfigMutation } = formBuilderApi;

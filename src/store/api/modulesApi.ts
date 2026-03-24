import { baseApi } from './baseApi';
import type { ClientModulesUpsert, ModuleItem } from '../../types/onboarding';

interface ClientModulesResponse {
  modules: ModuleItem[];
  comment?: string | null;
}

export const modulesApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    fetchModules: build.query<ClientModulesResponse, void>({
      query: () => '/client/modules',
      providesTags: ['Modules'],
      transformErrorResponse: (response) => {
        if (response.status === 404) return undefined;
        return response;
      },
    }),
    saveModules: build.mutation<ClientModulesResponse, ClientModulesUpsert>({
      query: (body) => ({ url: '/client/modules', method: 'POST', body }),
      invalidatesTags: ['Modules'],
    }),
    updateModules: build.mutation<ClientModulesResponse, ClientModulesUpsert>({
      query: (body) => ({ url: '/client/modules', method: 'POST', body }),
      invalidatesTags: ['Modules'],
    }),
  }),
});

export const { useFetchModulesQuery, useSaveModulesMutation, useUpdateModulesMutation } = modulesApi;

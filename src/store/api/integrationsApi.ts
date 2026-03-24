import { baseApi } from './baseApi';
import type { IntegrationConfig, IntegrationConfigResponse } from '../../types/onboarding';

interface IntegrationListResponse {
  integrations: IntegrationConfigResponse[];
}

export const integrationsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    fetchIntegrations: build.query<IntegrationListResponse, void>({
      query: () => '/client/integrations/',
      providesTags: ['Integrations'],
      transformErrorResponse: (response) => {
        if (response.status === 404) return undefined;
        return response;
      },
    }),
    saveIntegrations: build.mutation<unknown, IntegrationConfig[]>({
      query: (body) => ({ url: '/client/integrations/', method: 'POST', body }),
      invalidatesTags: ['Integrations'],
    }),
  }),
});

export const { useFetchIntegrationsQuery, useSaveIntegrationsMutation } = integrationsApi;

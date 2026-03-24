import { baseApi } from './baseApi';
import type { PipelineConfigCreate, PipelineConfigResponse } from '../../types/onboarding';

export const pipelineApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    fetchPipeline: build.query<PipelineConfigResponse, void>({
      query: () => '/client/pipeline/config',
      providesTags: ['Pipeline'],
      transformErrorResponse: (response) => {
        if (response.status === 404) return undefined;
        return response;
      },
    }),
    savePipeline: build.mutation<unknown, PipelineConfigCreate>({
      query: (body) => ({ url: '/client/pipeline/config', method: 'POST', body }),
      invalidatesTags: ['Pipeline'],
    }),
  }),
});

export const { useFetchPipelineQuery, useSavePipelineMutation } = pipelineApi;

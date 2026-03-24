import { baseApi } from './baseApi';

export const submissionApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    submitForm: build.mutation<unknown, void>({
      query: () => ({ url: '/client/submit', method: 'POST' }),
      invalidatesTags: ['Submission'],
    }),
    checkSubmissionStatus: build.query<unknown, void>({
      query: () => '/client/submission-status',
      providesTags: ['Submission'],
    }),
  }),
});

export const { useSubmitFormMutation, useCheckSubmissionStatusQuery } = submissionApi;

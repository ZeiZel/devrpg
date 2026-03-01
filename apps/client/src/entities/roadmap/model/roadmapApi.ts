import { baseApi } from '../../../shared/api';
import type { Roadmap, UserProgress } from '../../../shared/types';

export const roadmapApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getRoadmaps: builder.query<Roadmap[], { locale?: string }>({
      query: ({ locale }) => ({
        url: '/roadmaps',
        params: { locale },
      }),
      providesTags: ['Roadmap'],
    }),
    getRoadmap: builder.query<Roadmap, string>({
      query: (id) => `/roadmaps/${id}`,
      providesTags: (result, error, id) => [{ type: 'Roadmap', id }],
    }),
    getUserProgress: builder.query<UserProgress[], { userId: string; roadmapId: string }>({
      query: ({ userId, roadmapId }) => `/progress/user/${userId}/roadmap/${roadmapId}`,
      providesTags: ['Progress'],
    }),
    completeNode: builder.mutation<UserProgress, { nodeId: string; userId: string }>({
      query: ({ nodeId, userId }) => ({
        url: `/progress/node/${nodeId}/complete`,
        method: 'POST',
        body: { userId },
      }),
      invalidatesTags: ['Progress'],
    }),
    updateNodeStatus: builder.mutation<UserProgress, { nodeId: string; userId: string; status: string }>({
      query: ({ nodeId, userId, status }) => ({
        url: `/progress/node/${nodeId}/status`,
        method: 'PUT',
        body: { userId, status },
      }),
      invalidatesTags: ['Progress'],
    }),
  }),
});

export const {
  useGetRoadmapsQuery,
  useGetRoadmapQuery,
  useGetUserProgressQuery,
  useCompleteNodeMutation,
  useUpdateNodeStatusMutation,
} = roadmapApi;

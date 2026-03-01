import { baseApi } from '../../../shared/api';
import type { Roadmap, RoadmapNode, UserProgress, ProgressStatus } from '../../../shared/types';

export interface RoadmapListItem extends Roadmap {
  nodeCount: number;
  completedCount: number;
  progressPercent: number;
}

export interface RoadmapsQueryParams {
  locale?: string;
  type?: string;
}

export const roadmapApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getRoadmaps: builder.query<RoadmapListItem[], RoadmapsQueryParams>({
      query: ({ locale, type }) => ({
        url: '/roadmaps',
        params: { locale, type },
      }),
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ id }) => ({ type: 'Roadmap' as const, id })),
              { type: 'Roadmap', id: 'LIST' },
            ]
          : [{ type: 'Roadmap', id: 'LIST' }],
    }),
    getRoadmap: builder.query<Roadmap, string>({
      query: (id) => `/roadmaps/${id}`,
      providesTags: (result, error, id) => [{ type: 'Roadmap', id }],
    }),
    getRoadmapNode: builder.query<RoadmapNode, { roadmapId: string; nodeId: string }>({
      query: ({ roadmapId, nodeId }) => `/roadmaps/${roadmapId}/nodes/${nodeId}`,
      providesTags: (result, error, { roadmapId, nodeId }) => [
        { type: 'Roadmap', id: `${roadmapId}-node-${nodeId}` },
      ],
    }),
    getUserProgress: builder.query<UserProgress[], { userId: string; roadmapId: string }>({
      query: ({ userId, roadmapId }) => `/progress/user/${userId}/roadmap/${roadmapId}`,
      providesTags: (result, error, { roadmapId }) => [{ type: 'Progress', id: roadmapId }],
    }),
    getRoadmapProgress: builder.query<UserProgress[], string>({
      query: (roadmapId) => `/roadmaps/${roadmapId}/progress`,
      providesTags: (result, error, roadmapId) => [{ type: 'Progress', id: roadmapId }],
    }),
    completeNode: builder.mutation<UserProgress, { nodeId: string; userId: string }>({
      query: ({ nodeId, userId }) => ({
        url: `/progress/node/${nodeId}/complete`,
        method: 'POST',
        body: { userId },
      }),
      invalidatesTags: ['Progress', { type: 'Roadmap', id: 'LIST' }],
    }),
    updateNodeStatus: builder.mutation<
      UserProgress,
      { roadmapId: string; nodeId: string; status: ProgressStatus }
    >({
      query: ({ roadmapId, nodeId, status }) => ({
        url: `/roadmaps/${roadmapId}/nodes/${nodeId}/progress`,
        method: 'PATCH',
        body: { status },
      }),
      invalidatesTags: (result, error, { roadmapId }) => [
        { type: 'Progress', id: roadmapId },
        { type: 'Roadmap', id: 'LIST' },
      ],
    }),
  }),
});

export const {
  useGetRoadmapsQuery,
  useGetRoadmapQuery,
  useGetRoadmapNodeQuery,
  useGetUserProgressQuery,
  useGetRoadmapProgressQuery,
  useCompleteNodeMutation,
  useUpdateNodeStatusMutation,
} = roadmapApi;

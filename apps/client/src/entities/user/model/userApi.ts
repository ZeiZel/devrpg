import { baseApi } from '../../../shared/api';
import type { User } from '../../../shared/types';

export const userApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getUser: builder.query<User, string>({
      query: (id) => `/users/${id}`,
      providesTags: (result, error, id) => [{ type: 'User', id }],
    }),
    updateUser: builder.mutation<User, { id: string; data: Partial<User> }>({
      query: ({ id, data }) => ({
        url: `/users/${id}`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'User', id }],
    }),
    getUserStats: builder.query<{ xp: number; level: number; completedNodes: number }, string>({
      query: (userId) => `/users/${userId}/stats`,
    }),
  }),
});

export const { useGetUserQuery, useUpdateUserMutation, useGetUserStatsQuery } = userApi;

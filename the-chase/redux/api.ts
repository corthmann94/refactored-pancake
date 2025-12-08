import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { Game } from '@/game/game';
import { Player } from '@/player/player';

export const api = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({ baseUrl: '/api' }),
  tagTypes: ['Game'],
  endpoints: (builder) => ({
    getGame: builder.query<Game, string>({
      query: (id) => `/game/${id}`,
      providesTags: (result, error, id) => [{ type: 'Game', id }],
    }),
    createGame: builder.mutation<string, Game>({
      query: (newGame) => ({
        url: '/game',
        method: 'POST',
        body: newGame,
        responseHandler: 'text',
      }),
      invalidatesTags: [{ type: 'Game', id: 'LIST' }],
    }),
    updateGame: builder.mutation<void, Game>({
      query: (updatedGame) => ({
        url: `/game/${updatedGame.id}`,
        method: 'PATCH',
        body: updatedGame,
      }),
      invalidatesTags: (result, error, updatedGame) => [{ type: 'Game', id: updatedGame.id }],
    }),
    createPlayer: builder.mutation<string, { id: string; player: Player }>({
      query: (input) => ({
        url: `/game/${input.id}/player`,
        method: 'POST',
        body: input.player,
      }),
      invalidatesTags: (result, error, input) => [{ type: 'Game', id: input.id }],
    }),
    deletePlayer: builder.mutation<void, { gameId: string; playerId: number }>({
      query: (input) => ({
        url: `/game/${input.gameId}/player/${input.playerId}`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, input) => [{ type: 'Game', id: input.gameId }],
    }),
    updatePlayer: builder.mutation<void, { gameId: string; playerId: number; player: Player }>({
      query: (input) => ({
        url: `/game/${input.gameId}/player/${input.playerId}`,
        method: 'PATCH',
        body: input.player,
      }),
      invalidatesTags: (result, error, input) => [{ type: 'Game', id: input.gameId }],
    }),
  }),
});

export const {
  useGetGameQuery,
  useCreateGameMutation,
  useUpdateGameMutation,
  useCreatePlayerMutation,
  useDeletePlayerMutation,
  useUpdatePlayerMutation,
} = api;

import { NextResponse } from 'next/server';
import { getGame, updateGame } from '@/app/api/gameStore';
import { updateGameSchema } from '@/joi/schemas';
import { Game } from '@/game/game';

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const game = await getGame(id);

  if (!game) {
    console.log(`Game with ID ${id} not found`);
    return NextResponse.json('', { status: 404 });
  }

  console.log(`Found game with ID ${id}`);

  return NextResponse.json(game);
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  // TODO: Implement logic for update authorizations, i.e. the game owner can make
  // changes to the name, players, etc., but non-owners can only update their own
  // player information and membership status.
  const updatedGameData: Game = await request.json();

  const { error, value } = updateGameSchema.validate(updatedGameData);

  if (error) {
    return new Response(`Invalid game data: ${error.message}`, { status: 400 });
  }

  const { id } = await params;

  const game = await getGame(id);

  if (!game) {
    console.log(`Game with ID ${id} not found`);
    return NextResponse.json(undefined, { status: 404 });
  }

  console.log(`Found game with ID ${id}`);

  const updatedGameDataValidated: Game = value as Game;

  const updatedGame: Game = {
    ...game,
    ...updatedGameDataValidated,
    id: game.id,
  };

  await updateGame(updatedGame);

  console.log(`Updated game with ID ${id}`);

  return new Response(null, { status: 204 });
}

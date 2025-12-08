import { NextResponse } from 'next/server';
import { getGame, getNextPlayerId, updateGame } from '@/app/api/gameStore';
import { createPlayerSchema } from '@/joi/schemas';
import { Player } from '@/player/player';
import { GameStatus } from '@/game/game';

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const createdPlayerData: Player = await request.json();

  const { error, value } = createPlayerSchema.validate(createdPlayerData);

  if (error) {
    return new Response(`Invalid player data: ${error.message}`, { status: 400 });
  }

  const { id } = await params;

  let game = await getGame(id);

  if (!game) {
    console.log('game not found');
    return NextResponse.json('', { status: 404 });
  }

  if (game.players.length == 4) {
    console.log('The game is full and cannot accept any more players.');
    return NextResponse.json('Game full', { status: 400 });
  }

  let createdPlayerDataValidated: Player = value as Player;

  const newPlayerId = await getNextPlayerId();

  createdPlayerDataValidated = {
    ...createdPlayerData,
    id: newPlayerId,
  };

  const updatedPlayers = [...game.players, createdPlayerDataValidated];

  game = {
    ...game,
    status: updatedPlayers.length == 4 ? GameStatus.READY : GameStatus.WAITING_FOR_PLAYERS,
    players: updatedPlayers,
  };

  await updateGame(game);

  return new Response(`${createdPlayerDataValidated.id}`, { status: 200 });
}

import { deletePlayer, updatePlayer } from '@/app/api/gameStore';
import { Game } from '@/game/game';
import { Player } from '@/player/player';

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string; playerId: string }> },
) {
  const { id, playerId } = await params;

  await deletePlayer(id, parseInt(playerId));

  return new Response('', { status: 200 });
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string; playerId: string }> },
) {
  const { id, playerId } = await params;

  const updatedPlayerData: Player = await request.json();

  await updatePlayer(id, parseInt(playerId), updatedPlayerData);

  return new Response('', { status: 200 });
}

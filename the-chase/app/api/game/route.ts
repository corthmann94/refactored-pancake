import { createGame, getNextPlayerId } from '@/app/api/gameStore';
import { createGameSchema } from '@/joi/schemas';
import { Game } from '@/game/game';

export async function POST(request: Request) {
  const requestedGame: Game = await request.json();

  // Validate the game to create
  const { error, value } = createGameSchema.validate(requestedGame);

  if (error) {
    return new Response(`Invalid game data: ${error.message}`, { status: 400 });
  }

  const validatedGameToCreate: Game = value as Game;

  // Assign an ID to the player TODO: Set this player as the game's owner
  validatedGameToCreate.players[0].id = await getNextPlayerId();

  const newGame: Game = {
    ...validatedGameToCreate,
    id: generateGameCode(),
  };

  console.log(`Creating a new game with ID ${newGame.id}`);

  createGame(newGame);

  return new Response(newGame.id, { status: 200 });
}

const generateGameCode = () => {
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let code = '';
  for (let i = 0; i < 4; i++) {
    code += letters.charAt(Math.floor(Math.random() * letters.length));
  }
  return code;
};

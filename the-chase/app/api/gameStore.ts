import { createClient } from 'redis';
import { Game, GameStatus } from '../../game/game';
import { Player } from '../../player/player';

const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';
const GAME_PREFIX = 'game:';
const PLAYER_ID_KEY = 'playerId:counter';

const client = createClient({ url: REDIS_URL });
let redisConnected = false;

async function connectRedis() {
  if (!redisConnected) {
    await client.connect();
    redisConnected = true;
  }
}

export async function createGame(game: Game) {
  await connectRedis();
  await client.set(GAME_PREFIX + game.id, JSON.stringify(game));
}

export async function getGame(gameId: string): Promise<Game | undefined> {
  await connectRedis();
  const data = await client.get(GAME_PREFIX + gameId);
  return data ? (JSON.parse(data) as Game) : undefined;
}

export async function updateGame(game: Game) {
  await connectRedis();
  const exists = await client.exists(GAME_PREFIX + game.id);
  if (!exists) {
    throw new Error(`Unable to find game with ID ${game.id} to update`);
  }
  await client.set(GAME_PREFIX + game.id, JSON.stringify(game));
}

export async function deletePlayer(gameId: string, playerId: number) {
  await connectRedis();
  const data = await client.get(GAME_PREFIX + gameId);
  if (!data) {
    throw new Error(`Unable to find game with ID ${gameId} to delete`);
  }
  const game: Game = JSON.parse(data);
  if (!game.players) {
    return;
  }
  game.players = game.players.filter((player: Player) => player.id !== playerId);
  await client.set(GAME_PREFIX + gameId, JSON.stringify(game));
}

export async function updatePlayer(gameId: string, playerId: number, player: Player) {
  await connectRedis();
  const data = await client.get(GAME_PREFIX + gameId);

  if (!data) {
    throw new Error(`Unable to find game with ID ${gameId} to update`);
  }

  const game: Game = JSON.parse(data);
  const playerIndex = game.players.findIndex((player: Player) => player.id === playerId);

  if (playerIndex === -1) {
    throw new Error(`Unable to find player with ID ${playerId} in game ${gameId} to update`);
  }

  game.players[playerIndex] = { ...game.players[playerIndex], ...player };

  await client.set(GAME_PREFIX + gameId, JSON.stringify(game));
}

export async function getNextPlayerId(): Promise<number> {
  await connectRedis();
  // Use Redis INCR to atomically increment and get the next player ID
  return await client.incr(PLAYER_ID_KEY);
}

// Default game instance for non-production environments
const DEFAULT_GAME_ID = 'ABCD';
const DEFAULT_GAME: Game = {
  id: DEFAULT_GAME_ID,
  name: 'Default Game',
  status: GameStatus.WAITING_FOR_PLAYERS,
  players: [
    {
      id: 1,
      name: 'Bob',
    },
    {
      id: 2,
      name: 'Alice',
    },
  ],
};

async function initDefaultGame() {
  await connectRedis();
  client.exists(GAME_PREFIX + DEFAULT_GAME_ID).then(async (exists) => {
    if (!exists) {
      await client.set(GAME_PREFIX + DEFAULT_GAME_ID, JSON.stringify(DEFAULT_GAME));
    }
  });
}

if (process.env.NODE_ENV !== 'production') {
  // Fire and forget, don't block module load
  initDefaultGame().catch((err) => {
    console.error('Failed to initialize default game in Redis:', err);
  });
}

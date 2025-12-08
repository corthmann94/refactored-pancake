import { Player } from '../player/player';

export type Game = {
  id: string;
  status?: GameStatus;
  name: string;
  players: Player[];
};

export enum GameStatus {
  WAITING_FOR_PLAYERS = 'WAITING_FOR_PLAYERS',
  READY = 'READY',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
}

export const gameStatusDisplay = (status: GameStatus, numberOfPlayers: number) => {
  switch (status) {
    case GameStatus.WAITING_FOR_PLAYERS:
      return `Waiting for players (${numberOfPlayers}/4)`;
    case GameStatus.IN_PROGRESS:
      return 'In progress';
    case GameStatus.READY:
      return 'Ready to start';
    case GameStatus.COMPLETED:
      return 'Completed';
    default:
      return 'Unknown status';
  }
};

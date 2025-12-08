export type Player = {
  id: number;
  name: string;
  type?: PlayerType;
};

export enum PlayerType {
  PLAYER = 'PLAYER',
  CHASER = 'CHASER',
}

export const playerTypeDisplay = (status: PlayerType) => {
  switch (status) {
    case PlayerType.PLAYER:
      return 'Player';
    case PlayerType.CHASER:
      return 'Chaser';
    default:
      return 'Unknown type';
  }
};

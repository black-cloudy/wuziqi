export enum Player {
  None = 0,
  Black = 1, // User
  White = 2, // AI
}

export type BoardState = Player[][];

export interface Move {
  x: number;
  y: number;
}

export enum GameStatus {
  Playing,
  Won,
  Draw,
}

export interface WinResult {
  winner: Player;
  winningLine: Move[] | null;
}
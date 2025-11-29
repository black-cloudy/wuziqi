import { BOARD_SIZE, WIN_STREAK } from '../constants';
import { BoardState, Player, Move, WinResult } from '../types';

export const createEmptyBoard = (): BoardState => {
  return Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill(Player.None));
};

export const checkWin = (board: BoardState, lastMove: Move, player: Player): WinResult | null => {
  const { x, y } = lastMove;
  const directions = [
    [1, 0],   // Horizontal
    [0, 1],   // Vertical
    [1, 1],   // Diagonal Down-Right
    [1, -1],  // Diagonal Up-Right
  ];

  for (const [dx, dy] of directions) {
    let count = 1;
    const line: Move[] = [{ x, y }];

    // Check forward
    for (let i = 1; i < WIN_STREAK; i++) {
      const nx = x + dx * i;
      const ny = y + dy * i;
      if (nx >= 0 && nx < BOARD_SIZE && ny >= 0 && ny < BOARD_SIZE && board[nx][ny] === player) {
        count++;
        line.push({ x: nx, y: ny });
      } else {
        break;
      }
    }

    // Check backward
    for (let i = 1; i < WIN_STREAK; i++) {
      const nx = x - dx * i;
      const ny = y - dy * i;
      if (nx >= 0 && nx < BOARD_SIZE && ny >= 0 && ny < BOARD_SIZE && board[nx][ny] === player) {
        count++;
        line.push({ x: nx, y: ny });
      } else {
        break;
      }
    }

    if (count >= WIN_STREAK) {
      return { winner: player, winningLine: line };
    }
  }

  return null;
};

export const isBoardFull = (board: BoardState): boolean => {
  return board.every(row => row.every(cell => cell !== Player.None));
};
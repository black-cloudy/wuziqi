import React from 'react';
import { BoardState, Move, Player, WinResult } from '../types';
import { Cell } from './Cell';

interface BoardProps {
  board: BoardState;
  onCellClick: (row: number, col: number) => void;
  lastMove: Move | null;
  winResult: WinResult | null;
  isPlayerTurn: boolean;
}

export const Board: React.FC<BoardProps> = ({ 
  board, 
  onCellClick, 
  lastMove, 
  winResult,
  isPlayerTurn
}) => {
  return (
    <div className="wood-texture p-2 sm:p-4 rounded-lg shadow-2xl border-4 border-[#8B4513] select-none">
      <div className="flex flex-col">
        {board.map((row, rowIndex) => (
          <div key={rowIndex} className="flex">
            {row.map((cellValue, colIndex) => {
              const isLast = lastMove?.x === rowIndex && lastMove?.y === colIndex;
              
              let isWinning = false;
              if (winResult && winResult.winningLine) {
                isWinning = winResult.winningLine.some(
                  (m) => m.x === rowIndex && m.y === colIndex
                );
              }

              return (
                <Cell
                  key={`${rowIndex}-${colIndex}`}
                  row={rowIndex}
                  col={colIndex}
                  value={cellValue}
                  onClick={() => onCellClick(rowIndex, colIndex)}
                  isLastMove={isLast}
                  isWinningPiece={isWinning}
                  disabled={cellValue !== Player.None || !isPlayerTurn || winResult !== null}
                />
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
};
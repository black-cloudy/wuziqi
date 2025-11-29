import React from 'react';
import { Player } from '../types';
import { CELL_SIZE_CLASS, PIECE_SIZE_CLASS } from '../constants';

interface CellProps {
  row: number;
  col: number;
  value: Player;
  onClick: () => void;
  isLastMove: boolean;
  isWinningPiece: boolean;
  disabled: boolean;
}

export const Cell: React.FC<CellProps> = ({ 
  row, 
  col, 
  value, 
  onClick, 
  isLastMove,
  isWinningPiece,
  disabled 
}) => {
  return (
    <div 
      className={`relative ${CELL_SIZE_CLASS} flex items-center justify-center cursor-pointer`}
      onClick={!disabled ? onClick : undefined}
    >
      {/* Grid Lines */}
      <div className="absolute w-full h-px bg-gray-800 z-0"></div>
      <div className="absolute h-full w-px bg-gray-800 z-0"></div>

      {/* Piece */}
      {value !== Player.None && (
        <div 
          className={`
            relative z-10 rounded-full shadow-md
            ${PIECE_SIZE_CLASS}
            ${value === Player.Black 
              ? 'bg-gradient-to-br from-gray-700 to-black ring-1 ring-black' 
              : 'bg-gradient-to-br from-white to-gray-200 ring-1 ring-gray-300'
            }
            ${isLastMove ? 'ring-2 ring-red-500 ring-offset-1' : ''}
            ${isWinningPiece ? 'animate-bounce ring-4 ring-green-500' : ''}
          `}
        >
          {/* Shine effect for black pieces */}
          {value === Player.Black && (
            <div className="absolute top-1 left-1 w-1/4 h-1/4 bg-white rounded-full opacity-30"></div>
          )}
        </div>
      )}
      
      {/* Hover effect for empty cells */}
      {value === Player.None && !disabled && (
        <div className="absolute inset-0 z-20 hover:bg-black/10 rounded-full opacity-0 hover:opacity-100 transition-opacity"></div>
      )}
    </div>
  );
};
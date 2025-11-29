import React, { useState, useCallback, useEffect } from 'react';
import { Board } from './components/Board';
import { createEmptyBoard, checkWin, isBoardFull } from './utils/gameLogic';
import { BoardState, Player, Move, GameStatus, WinResult } from './types';
import { getAiMove } from './services/geminiService';

const App: React.FC = () => {
  const [board, setBoard] = useState<BoardState>(createEmptyBoard());
  const [currentPlayer, setCurrentPlayer] = useState<Player>(Player.Black);
  const [gameStatus, setGameStatus] = useState<GameStatus>(GameStatus.Playing);
  const [lastMove, setLastMove] = useState<Move | null>(null);
  const [winResult, setWinResult] = useState<WinResult | null>(null);
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [aiReasoning, setAiReasoning] = useState<string>("");

  // Handle user move
  const handleCellClick = useCallback(async (x: number, y: number) => {
    if (gameStatus !== GameStatus.Playing || board[x][y] !== Player.None) return;
    if (currentPlayer !== Player.Black) return; // Prevent clicking during AI turn

    const newBoard = board.map(row => [...row]);
    newBoard[x][y] = Player.Black;
    setBoard(newBoard);
    
    const move = { x, y };
    setLastMove(move);

    // Check win for user
    const result = checkWin(newBoard, move, Player.Black);
    if (result) {
      setWinResult(result);
      setGameStatus(GameStatus.Won);
      return;
    }

    if (isBoardFull(newBoard)) {
      setGameStatus(GameStatus.Draw);
      return;
    }

    // Switch to AI
    setCurrentPlayer(Player.White);
  }, [board, gameStatus, currentPlayer]);

  // Handle AI turn
  useEffect(() => {
    if (currentPlayer === Player.White && gameStatus === GameStatus.Playing) {
      const makeAiMove = async () => {
        setIsAiThinking(true);
        setAiReasoning(""); // Clear previous reasoning
        
        // Slight delay for UX
        await new Promise(r => setTimeout(r, 500));

        const aiResult = await getAiMove(board);
        
        setIsAiThinking(false);

        if (aiResult) {
          const { move, reasoning } = aiResult;
          setAiReasoning(reasoning || "Analyzing strategic positions...");

          setBoard(prev => {
            const newBoard = prev.map(row => [...row]);
            newBoard[move.x][move.y] = Player.White;
            return newBoard;
          });
          setLastMove(move);

          // Check win for AI - Need to pass the *new* board state logically
          const nextBoard = board.map(row => [...row]);
          nextBoard[move.x][move.y] = Player.White;

          const result = checkWin(nextBoard, move, Player.White);
          if (result) {
            setWinResult(result);
            setGameStatus(GameStatus.Won);
          } else if (isBoardFull(nextBoard)) {
            setGameStatus(GameStatus.Draw);
          } else {
            setCurrentPlayer(Player.Black);
          }
        } else {
            // Fallback: Random move if AI fails
            console.warn("AI failed, using random move fallback");
            let placed = false;
            let attempts = 0;
            while(!placed && attempts < 100) {
                const rx = Math.floor(Math.random() * 15);
                const ry = Math.floor(Math.random() * 15);
                if (board[rx][ry] === Player.None) {
                    const fallbackMove = {x: rx, y: ry};
                    setBoard(prev => {
                        const nb = prev.map(r => [...r]);
                        nb[rx][ry] = Player.White;
                        return nb;
                    });
                    setLastMove(fallbackMove);
                    setCurrentPlayer(Player.Black);
                    placed = true;
                }
                attempts++;
            }
        }
      };

      makeAiMove();
    }
  }, [currentPlayer, gameStatus, board]);

  const resetGame = () => {
    setBoard(createEmptyBoard());
    setCurrentPlayer(Player.Black);
    setGameStatus(GameStatus.Playing);
    setLastMove(null);
    setWinResult(null);
    setAiReasoning("");
  };

  return (
    <div className="min-h-screen flex flex-col items-center bg-stone-100 pb-10">
      {/* Top Status Bar */}
      <div className="w-full bg-white shadow-sm p-3 mb-4 sticky top-0 z-50">
         <div className="max-w-md mx-auto flex justify-between items-center">
            <h1 className="font-bold text-gray-800">Gemini Gomoku</h1>
            <div className="flex items-center gap-2 text-sm">
                {gameStatus === GameStatus.Playing ? (
                  <>
                    <div className={`w-3 h-3 rounded-full ${currentPlayer === Player.Black ? 'bg-black' : 'bg-white border-2 border-gray-400'}`}></div>
                    <span className="font-medium text-gray-700">
                      {currentPlayer === Player.Black ? "Your Turn" : "AI Thinking..."}
                    </span>
                  </>
                ) : (
                  <span className={`font-bold ${winResult?.winner === Player.Black ? 'text-green-600' : 'text-red-500'}`}>
                    {winResult?.winner === Player.Black ? "You Won!" : "AI Won"}
                  </span>
                )}
            </div>
         </div>
      </div>

      <div className="flex flex-col items-center gap-4 w-full max-w-md px-2">
        
        {/* Game Board Container */}
        <div className="relative rounded-xl shadow-xl overflow-hidden">
           <Board 
             board={board} 
             onCellClick={handleCellClick} 
             lastMove={lastMove}
             winResult={winResult}
             isPlayerTurn={currentPlayer === Player.Black && !isAiThinking}
           />
           
           {/* Game Over Overlay */}
           {gameStatus !== GameStatus.Playing && (
             <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center backdrop-blur-sm animate-fade-in z-20">
                <div className="bg-white p-6 rounded-xl shadow-2xl text-center transform scale-110">
                   <div className="text-4xl mb-2">{winResult?.winner === Player.Black ? "🎉" : "🤖"}</div>
                   <h2 className="text-2xl font-bold mb-1 text-gray-800">
                     {winResult?.winner === Player.Black ? "Victory!" : "Defeat"}
                   </h2>
                   <p className="text-gray-600 mb-4">
                     {winResult?.winner === Player.Black ? "You beat Gemini!" : "Better luck next time."}
                   </p>
                   <button 
                     onClick={resetGame}
                     className="px-6 py-2 bg-blue-600 text-white rounded-full font-semibold hover:bg-blue-700 active:scale-95 transition-all"
                   >
                     Play Again
                   </button>
                </div>
             </div>
           )}
        </div>

        {/* Info & Controls */}
        <div className="w-full flex flex-col gap-3">
          
          {/* AI Reasoning Bubble */}
          <div className="bg-white p-4 rounded-xl shadow-sm border border-blue-100 min-h-[80px]">
             <div className="flex items-center gap-2 mb-2">
                <div className="bg-blue-100 p-1 rounded-md">
                   <svg className="w-4 h-4 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                </div>
                <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wide">Gemini Analysis</h3>
             </div>
             
             {isAiThinking ? (
                <div className="flex items-center gap-2 text-gray-400 text-sm animate-pulse">
                   <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                   <div className="w-2 h-2 bg-blue-400 rounded-full delay-75"></div>
                   <div className="w-2 h-2 bg-blue-400 rounded-full delay-150"></div>
                   Thinking...
                </div>
             ) : (
                <p className="text-gray-700 text-sm leading-relaxed">
                   {aiReasoning || "Start the game by placing your first piece (Black)."}
                </p>
             )}
          </div>

          <button 
            onClick={resetGame}
            className="w-full py-3 bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 font-semibold rounded-xl shadow-sm active:bg-gray-100 transition-colors"
          >
            Restart Game
          </button>
        </div>
      </div>
    </div>
  );
};

export default App;
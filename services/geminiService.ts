import { GoogleGenAI, Type, Schema } from "@google/genai";
import { BoardState, Move, Player } from "../types";
import { BOARD_SIZE } from "../constants";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const modelName = "gemini-2.5-flash"; // Using a fast model for game responsiveness

const responseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    x: { type: Type.INTEGER, description: "Row index (0-14)" },
    y: { type: Type.INTEGER, description: "Column index (0-14)" },
    reasoning: { type: Type.STRING, description: "Short strategic reason for the move" }
  },
  required: ["x", "y"]
};

export const getAiMove = async (board: BoardState): Promise<{ move: Move; reasoning?: string } | null> => {
  try {
    // Convert board to a simplified string representation to save tokens and make it clear
    // 0 = Empty, 1 = Black (Opponent), 2 = White (AI)
    const boardString = board.map(row => row.join("")).join("\n");

    const prompt = `
      You are playing Gomoku (Five-in-a-Row). You are the White player (represented by number 2).
      The opponent is Black (represented by number 1). Empty spots are 0.
      The board size is ${BOARD_SIZE}x${BOARD_SIZE}.
      
      Current Board State:
      ${boardString}
      
      Objective:
      1. If you have 4 in a row, win immediately.
      2. If opponent has 3 or 4 in a row, block them immediately.
      3. Otherwise, make the most strategic move to form a line of 5.
      
      Return the coordinates (x, y) for your next move. x is the row index, y is the column index.
      Both x and y must be between 0 and ${BOARD_SIZE - 1}.
      The chosen spot MUST be 0 (empty).
    `;

    const response = await ai.models.generateContent({
      model: modelName,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.2, // Lower temperature for more deterministic/strategic play
      },
    });

    const text = response.text;
    if (!text) return null;

    const data = JSON.parse(text);
    
    // Validate move
    if (
      typeof data.x === 'number' && 
      typeof data.y === 'number' &&
      data.x >= 0 && data.x < BOARD_SIZE &&
      data.y >= 0 && data.y < BOARD_SIZE &&
      board[data.x][data.y] === Player.None
    ) {
      return { 
        move: { x: data.x, y: data.y },
        reasoning: data.reasoning
      };
    }

    console.warn("AI returned invalid move:", data);
    return null;

  } catch (error) {
    console.error("Error fetching AI move:", error);
    return null;
  }
};
export const BOARD_SIZE = 15;
export const WIN_STREAK = 5;

// Visual constants
// We use 'vw' (viewport width) units for mobile to ensure the board fits perfectly on narrow screens (like WeChat)
// 15 cells * 6.1vw ≈ 91.5vw, leaving room for padding
export const CELL_SIZE_CLASS = "w-[6.1vw] h-[6.1vw] max-w-[2.5rem] max-h-[2.5rem]"; 
export const PIECE_SIZE_CLASS = "w-[4.5vw] h-[4.5vw] max-w-[1.8rem] max-h-[1.8rem]";
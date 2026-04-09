import type { Board, Cell, GameConfig } from './types';

export function createEmptyBoard(config: GameConfig): Board {
  return Array.from({ length: config.rows }, (_, row) =>
    Array.from({ length: config.cols }, (_, col): Cell => ({
      isMine: false,
      state: 'hidden',
      adjacentMines: 0,
      row,
      col,
    }))
  );
}

export function placeMines(board: Board, config: GameConfig, firstRow: number, firstCol: number): Board {
  const newBoard = board.map(row => row.map(cell => ({ ...cell })));
  const { rows, cols, mines } = config;

  // Collect all positions except the first click and its neighbors (safe zone)
  const forbidden = new Set<string>();
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      const r = firstRow + dr;
      const c = firstCol + dc;
      if (r >= 0 && r < rows && c >= 0 && c < cols) {
        forbidden.add(`${r},${c}`);
      }
    }
  }

  const candidates: [number, number][] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (!forbidden.has(`${r},${c}`)) candidates.push([r, c]);
    }
  }

  // Fisher-Yates shuffle, take first `mines` elements
  for (let i = candidates.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
  }

  for (let i = 0; i < mines; i++) {
    const [r, c] = candidates[i];
    newBoard[r][c].isMine = true;
  }

  return computeAdjacency(newBoard, config);
}

function computeAdjacency(board: Board, config: GameConfig): Board {
  const { rows, cols } = config;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (!board[r][c].isMine) {
        board[r][c].adjacentMines = countNeighborMines(board, r, c, rows, cols);
      }
    }
  }
  return board;
}

function countNeighborMines(board: Board, row: number, col: number, rows: number, cols: number): number {
  let count = 0;
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const r = row + dr;
      const c = col + dc;
      if (r >= 0 && r < rows && c >= 0 && c < cols && board[r][c].isMine) {
        count++;
      }
    }
  }
  return count;
}

export function revealCell(board: Board, row: number, col: number, config: GameConfig): Board {
  const newBoard = board.map(r => r.map(cell => ({ ...cell })));
  floodReveal(newBoard, row, col, config);
  return newBoard;
}

function floodReveal(board: Board, row: number, col: number, config: GameConfig): void {
  const { rows, cols } = config;
  if (row < 0 || row >= rows || col < 0 || col >= cols) return;
  const cell = board[row][col];
  if (cell.state !== 'hidden') return;

  cell.state = 'revealed';

  if (!cell.isMine && cell.adjacentMines === 0) {
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        floodReveal(board, row + dr, col + dc, config);
      }
    }
  }
}

export function toggleFlag(board: Board, row: number, col: number): Board {
  const newBoard = board.map(r => r.map(cell => ({ ...cell })));
  const cell = newBoard[row][col];
  if (cell.state === 'hidden') cell.state = 'flagged';
  else if (cell.state === 'flagged') cell.state = 'hidden';
  return newBoard;
}

export function revealAllMines(board: Board): Board {
  return board.map(row =>
    row.map(cell => ({
      ...cell,
      state: cell.isMine ? 'revealed' : cell.state,
    }))
  );
}

export function checkWin(board: Board): boolean {
  return board.every(row =>
    row.every(cell => cell.isMine ? cell.state !== 'revealed' : cell.state === 'revealed')
  );
}

export function countFlags(board: Board): number {
  return board.flat().filter(cell => cell.state === 'flagged').length;
}

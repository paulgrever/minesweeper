import type { Board as BoardType } from '../types';
import { Cell } from './Cell';

interface BoardProps {
  board: BoardType;
  gameOver: boolean;
  onClick: (row: number, col: number) => void;
  onFlag: (row: number, col: number) => void;
}

export function Board({ board, gameOver, onClick, onFlag }: BoardProps) {
  return (
    <div className="board-scroll">
      <div
        className="board"
        style={{ gridTemplateColumns: `repeat(${board[0]?.length ?? 0}, 1fr)` }}
      >
        {board.flat().map(cell => (
          <Cell
            key={`${cell.row}-${cell.col}`}
            cell={cell}
            gameOver={gameOver}
            onClick={onClick}
            onFlag={onFlag}
          />
          ))}
      </div>
    </div>
  );
}

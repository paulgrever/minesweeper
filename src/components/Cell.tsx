import type { Cell as CellType } from '../types';

interface CellProps {
  cell: CellType;
  gameOver: boolean;
  onClick: (row: number, col: number) => void;
  onRightClick: (e: React.MouseEvent, row: number, col: number) => void;
}

const NUMBER_COLORS: Record<number, string> = {
  1: '#0000ff',
  2: '#007b00',
  3: '#ff0000',
  4: '#00007b',
  5: '#7b0000',
  6: '#007b7b',
  7: '#000000',
  8: '#7b7b7b',
};

export function Cell({ cell, gameOver, onClick, onRightClick }: CellProps) {
  const { state, isMine, adjacentMines } = cell;

  let content: React.ReactNode = null;
  let className = 'cell';

  if (state === 'revealed') {
    className += ' revealed';
    if (isMine) {
      className += ' mine';
      content = '💣';
    } else if (adjacentMines > 0) {
      content = (
        <span style={{ color: NUMBER_COLORS[adjacentMines] }}>
          {adjacentMines}
        </span>
      );
    }
  } else if (state === 'flagged') {
    className += ' flagged';
    content = '🚩';
  } else {
    className += ' hidden';
    // Show mine hint when game is lost
    if (gameOver && isMine) {
      className += ' mine-hint';
    }
  }

  return (
    <button
      className={className}
      onClick={() => onClick(cell.row, cell.col)}
      onContextMenu={(e) => onRightClick(e, cell.row, cell.col)}
      disabled={state === 'revealed'}
    >
      {content}
    </button>
  );
}

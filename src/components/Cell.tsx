import { useRef } from 'react';
import type { Cell as CellType } from '../types';

interface CellProps {
  cell: CellType;
  gameOver: boolean;
  onClick: (row: number, col: number) => void;
  onFlag: (row: number, col: number) => void;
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

const LONG_PRESS_MS = 500;

export function Cell({ cell, gameOver, onClick, onFlag }: CellProps) {
  const { state, isMine, adjacentMines } = cell;
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const didLongPressRef = useRef(false);

  const startLongPress = () => {
    didLongPressRef.current = false;
    timerRef.current = setTimeout(() => {
      didLongPressRef.current = true;
      onFlag(cell.row, cell.col);
    }, LONG_PRESS_MS);
  };

  const cancelLongPress = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
  };

  const handleClick = () => {
    if (didLongPressRef.current) return;
    onClick(cell.row, cell.col);
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    onFlag(cell.row, cell.col);
  };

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
    if (gameOver && isMine) {
      className += ' mine-hint';
    }
  }

  return (
    <button
      className={className}
      onClick={handleClick}
      onContextMenu={handleContextMenu}
      onTouchStart={startLongPress}
      onTouchEnd={cancelLongPress}
      onTouchMove={cancelLongPress}
      disabled={state === 'revealed'}
    >
      {content}
    </button>
  );
}

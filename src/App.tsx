import { useState, useCallback, useEffect } from 'react';
import type { Board as BoardType, GameConfig, GameStatus } from './types';
import { DIFFICULTY } from './types';
import {
  createEmptyBoard,
  placeMines,
  revealCell,
  toggleFlag,
  revealAllMines,
  checkWin,
  countFlags,
} from './gameLogic';
import { Board } from './components/Board';
import './App.css';

function App() {
  const [difficulty, setDifficulty] = useState<string>('beginner');
  const [config, setConfig] = useState<GameConfig>(DIFFICULTY.beginner);
  const [board, setBoard] = useState<BoardType>(() => createEmptyBoard(DIFFICULTY.beginner));
  const [status, setStatus] = useState<GameStatus>('idle');
  const [minesPlaced, setMinesPlaced] = useState(false);
  const [time, setTime] = useState(0);
  const [bestTimes, setBestTimes] = useState<Record<string, number>>(() => {
    try {
      return JSON.parse(localStorage.getItem('minesweeper-best') ?? '{}');
    } catch {
      return {};
    }
  });

  useEffect(() => {
    if (status !== 'playing') return;
    const id = setInterval(() => setTime(t => t + 1), 1000);
    return () => clearInterval(id);
  }, [status]);

  const newGame = useCallback((diff: string = difficulty) => {
    const cfg = DIFFICULTY[diff];
    setConfig(cfg);
    setBoard(createEmptyBoard(cfg));
    setStatus('idle');
    setMinesPlaced(false);
    setTime(0);
  }, [difficulty]);

  const handleDifficultyChange = (diff: string) => {
    setDifficulty(diff);
    newGame(diff);
  };

  const handleClick = useCallback((row: number, col: number) => {
    if (status === 'won' || status === 'lost') return;

    setBoard(prev => {
      const cell = prev[row][col];
      if (cell.state !== 'hidden') return prev;

      let current = prev;

      if (!minesPlaced) {
        current = placeMines(current, config, row, col);
        setMinesPlaced(true);
        setStatus('playing');
      }

      if (current[row][col].isMine) {
        const revealed = revealAllMines(revealCell(current, row, col, config));
        setStatus('lost');
        return revealed;
      }

      const next = revealCell(current, row, col, config);

      if (checkWin(next)) {
        setStatus('won');
        setBestTimes(prev => {
          const cur = prev[difficulty];
          if (cur === undefined || time + 1 < cur) {
            const updated = { ...prev, [difficulty]: time + 1 };
            localStorage.setItem('minesweeper-best', JSON.stringify(updated));
            return updated;
          }
          return prev;
        });
      }

      return next;
    });
  }, [status, minesPlaced, config, difficulty, time]);

  const handleRightClick = useCallback((e: React.MouseEvent, row: number, col: number) => {
    e.preventDefault();
    if (status === 'won' || status === 'lost' || status === 'idle') return;
    setBoard(prev => {
      if (prev[row][col].state === 'revealed') return prev;
      return toggleFlag(prev, row, col);
    });
  }, [status]);

  const flagsPlaced = countFlags(board);
  const minesLeft = config.mines - flagsPlaced;
  const isGameOver = status === 'lost' || status === 'won';

  const statusEmoji =
    status === 'won' ? '😎' :
    status === 'lost' ? '😵' :
    '🙂';

  return (
    <div className="app">
      <h1>Minesweeper</h1>

      <div className="controls">
        {Object.keys(DIFFICULTY).map(diff => (
          <button
            key={diff}
            className={`difficulty-btn ${difficulty === diff ? 'active' : ''}`}
            onClick={() => handleDifficultyChange(diff)}
          >
            {diff.charAt(0).toUpperCase() + diff.slice(1)}
          </button>
        ))}
      </div>

      <div className="hud">
        <div className="hud-item">
          <span className="hud-label">Mines left</span>
          <span className="hud-value">💣 {minesLeft}</span>
        </div>

        <button className="reset-btn" onClick={() => newGame()} title="New Game">
          {statusEmoji}
        </button>

        <div className="hud-item">
          <span className="hud-label">Time</span>
          <span className="hud-value">⏱ {time}s</span>
        </div>
      </div>

      {status === 'won' && (
        <div className="banner win">
          You win! {bestTimes[difficulty] !== undefined && `Best: ${bestTimes[difficulty]}s`}
        </div>
      )}
      {status === 'lost' && (
        <div className="banner lose">Game over!</div>
      )}

      <Board
        board={board}
        gameOver={isGameOver}
        onClick={handleClick}
        onRightClick={handleRightClick}
      />

      <p className="hint">Right-click to place a flag</p>
    </div>
  );
}

export default App;

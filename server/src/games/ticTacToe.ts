import { type TicTacToeState, type TicTacToeView, zTicTacToeMove } from '@gamenite/shared';
import type { GameLogic } from './gameLogic.ts';
import { GameService } from './gameServiceManager.ts';

function findWinningEntry(
  board: TicTacToeState['board'],
): null | [[number, number], [number, number], [number, number]] {
  for (let row = 0; row < 3; row += 1) {
    if (
      board[row][0] !== null &&
      board[row][0] === board[row][1] &&
      board[row][1] === board[row][2]
    ) {
      return [
        [row, 0],
        [row, 1],
        [row, 2],
      ];
    }
  }

  for (let col = 0; col < 3; col += 1) {
    if (
      board[0][col] !== null &&
      board[0][col] === board[1][col] &&
      board[1][col] === board[2][col]
    ) {
      return [
        [0, col],
        [1, col],
        [2, col],
      ];
    }
  }

  if (board[0][0] !== null && board[0][0] === board[1][1] && board[1][1] === board[2][2]) {
    return [
      [0, 0],
      [1, 1],
      [2, 2],
    ];
  }

  if (board[0][2] !== null && board[0][2] === board[1][1] && board[1][1] === board[2][0]) {
    return [
      [0, 2],
      [1, 1],
      [2, 0],
    ];
  }

  return null;
}

function isBoardFull(board: TicTacToeState['board']): boolean {
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 3; col += 1) {
      if (board[row][col] === null) {
        return false;
      }
    }
  }
  return true;
}

export const ticTacToeLogic: GameLogic<TicTacToeState, TicTacToeView> = {
  minPlayers: 2,
  maxPlayers: 2,
  start: () => ({
    board: [
      [null, null, null],
      [null, null, null],
      [null, null, null],
    ],
    nextPlayer: 1,
  }),
  update: (state, payload, playerIndex) => {
    const move = zTicTacToeMove.safeParse(payload);
    if (move.error) return null;

    if (playerIndex !== state.nextPlayer) return null;

    const [row, col] = move.data;

    if (state.board[row][col] !== null) return null;

    const newBoard: TicTacToeState['board'] = [
      [...state.board[0]],
      [...state.board[1]],
      [...state.board[2]],
    ];

    newBoard[row][col] = playerIndex === 1 ? 'X' : 'O';

    return {
      board: newBoard,
      nextPlayer: state.nextPlayer === 1 ? 0 : 1,
    };
  },
  isDone: state => {
    return findWinningEntry(state.board) !== null || isBoardFull(state.board);
  },
  viewAs: state => {
    const winningEntry = findWinningEntry(state.board);
    return {
      board: state.board,
      nextPlayer: state.nextPlayer,
      winningEntry,
    };
  },
  tagView: view => ({ type: 'tictactoe', view }),
};

export const ticTacToeGameService = new GameService<TicTacToeState, TicTacToeView>(ticTacToeLogic);

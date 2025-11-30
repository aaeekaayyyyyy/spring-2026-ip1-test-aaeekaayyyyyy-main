import { z } from 'zod';

export type TicTacEntry = null | 'O' | 'X';

/**
 * A tic-tac-toe board state is a 3x3 array where each entry is either null, X, or O.
 *
 * We always let player 1 go first, and assign them the `X` entry. Player 0 always
 * goes second and is the `O` entry. Therefore, the board always starts out looking like this:
 *
 *     {
 *       board: [
 *         [null, null, null],
 *         [null, null, null],
 *         [null, null, null],
 *       ],
 *       nextPlayer: 1,
 *     }
 */
export interface TicTacToeState {
  board: [
    [TicTacEntry, TicTacEntry, TicTacEntry],
    [TicTacEntry, TicTacEntry, TicTacEntry],
    [TicTacEntry, TicTacEntry, TicTacEntry],
  ];
  nextPlayer: number;
}

/**
 * Tic-tac-toe, like Nim, gives every player the same information, so every
 * player (and people who are not playing) have the same view.
 *
 * If someone has already one, then the view should contain this information
 * as `winningEntry`. If the board looks like this:
 *
 *    [ [ 'X', 'O', null ],
 *      [ 'X', null, 'O' ],
 *      [ 'X', null, null ] ]
 *
 * then winningEntry should be `[[0,0], [1,0], [2,0]]`.
 *
 * If no one has triumphed yet, for example if the board looks like this:
 *
 *    [ [ 'X', 'O', null ],
 *      [ null, null, 'O' ],
 *      [ 'X', null, null ] ]
 *
 * then winningEntry should be `null`.
 */
export interface TicTacToeView {
  board: [
    [TicTacEntry, TicTacEntry, TicTacEntry],
    [TicTacEntry, TicTacEntry, TicTacEntry],
    [TicTacEntry, TicTacEntry, TicTacEntry],
  ];
  nextPlayer: number;
  winningEntry: null | [[number, number], [number, number], [number, number]];
}

/**
 * A move in tic-tac-toe is a two-element list of numbers between 0 and 2
 * (inclusive), representing an entry in the TicTacToe board where the current
 * player wants to put a piece.
 *
 * If the board looks like this:
 *
 *     XX.
 *     OO.
 *     XOX
 *
 * and it is O's turn (player 0), then the winning move is [1,2]. If player 0
 * makes the winning move [1,2], then the new board state looks like this:
 *
 *     XX.
 *     OOO
 *     XOX
 *
 * The only other valid move O could make would be [0,2], which would result
 * in a board that looks like this:
 *
 *     XXO
 *     OO.
 *     XOX
 *
 * This is a stalemate! It will now be X's turn (that is, player 1's turn),
 * and the only valid move they can make is [1,2], which results in this
 * board, which has no winners:
 *
 *     XXO
 *     OOX
 *     XOX
 *
 */
export type TicTacToeMove = z.infer<typeof zTicTacToeMove>;
const tttPos = z.int().gte(0).lt(3);
export const zTicTacToeMove = z.tuple([tttPos, tttPos]);

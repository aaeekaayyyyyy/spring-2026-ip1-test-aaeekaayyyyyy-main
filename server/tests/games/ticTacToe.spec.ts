import { describe, expect, it } from 'vitest';
import { ticTacToeLogic } from '../../src/games/ticTacToe.ts';
import { type TicTacToeState, type TicTacToeView } from '@gamenite/shared';

describe(`Tic-Tac-Toe's start() logic`, () => {
  it('Should always start with an empty board and player 1 as next', () => {
    const state = ticTacToeLogic.start(2);
    expect(state).toStrictEqual({
      board: [
        [null, null, null],
        [null, null, null],
        [null, null, null],
      ],
      nextPlayer: 1,
    });
  });
});

describe(`Tic-Tac-Toe's update() logic`, () => {
  it('Should reject a poorly-typed move', () => {
    const initialState = ticTacToeLogic.start(2);
    expect(ticTacToeLogic.update(initialState, null, 1)).toBeNull();
    expect(ticTacToeLogic.update(initialState, 'invalid', 1)).toBeNull();
    expect(ticTacToeLogic.update(initialState, [0], 1)).toBeNull();
    expect(ticTacToeLogic.update(initialState, [0, 1, 2], 1)).toBeNull();
  });

  it('Should reject moves that are out of range', () => {
    const initialState = ticTacToeLogic.start(2);
    expect(ticTacToeLogic.update(initialState, [-1, 0], 1)).toBeNull();
    expect(ticTacToeLogic.update(initialState, [0, -1], 1)).toBeNull();
    expect(ticTacToeLogic.update(initialState, [3, 0], 1)).toBeNull();
    expect(ticTacToeLogic.update(initialState, [0, 3], 1)).toBeNull();
  });

  it('Should reject moves when it is not the player\'s turn', () => {
    const initialState = ticTacToeLogic.start(2);
    // Player 1 should go first, so player 0 should be rejected
    expect(ticTacToeLogic.update(initialState, [0, 0], 0)).toBeNull();
  });

  it('Should reject moves to already occupied cells', () => {
    const initialState = ticTacToeLogic.start(2);
    // Make first move
    const afterFirstMove = ticTacToeLogic.update(initialState, [0, 0], 1);
    expect(afterFirstMove).not.toBeNull();
    // Try to move to the same cell
    expect(ticTacToeLogic.update(afterFirstMove!, [0, 0], 0)).toBeNull();
  });

  it('Should accept valid moves and update the board correctly', () => {
    const initialState = ticTacToeLogic.start(2);
    // Player 1 (X) makes first move
    const afterFirstMove = ticTacToeLogic.update(initialState, [1, 1], 1);
    expect(afterFirstMove).toStrictEqual({
      board: [
        [null, null, null],
        [null, 'X', null],
        [null, null, null],
      ],
      nextPlayer: 0,
    });

    // Player 0 (O) makes second move
    const afterSecondMove = ticTacToeLogic.update(afterFirstMove!, [0, 0], 0);
    expect(afterSecondMove).toStrictEqual({
      board: [
        ['O', null, null],
        [null, 'X', null],
        [null, null, null],
      ],
      nextPlayer: 1,
    });
  });

  it('Should correctly alternate players', () => {
    const initialState = ticTacToeLogic.start(2);
    let state = initialState;

    // Player 1 moves
    state = ticTacToeLogic.update(state, [0, 0], 1)!;
    expect(state.nextPlayer).toBe(0);

    // Player 0 moves
    state = ticTacToeLogic.update(state, [0, 1], 0)!;
    expect(state.nextPlayer).toBe(1);

    // Player 1 moves again
    state = ticTacToeLogic.update(state, [0, 2], 1)!;
    expect(state.nextPlayer).toBe(0);
  });
});

describe(`Tic-Tac-Toe's isDone() logic`, () => {
  it('Should return false for an empty board', () => {
    const initialState = ticTacToeLogic.start(2);
    expect(ticTacToeLogic.isDone(initialState)).toBe(false);
  });

  it('Should return false for an ongoing game', () => {
    const state: TicTacToeState = {
      board: [
        ['X', 'O', null],
        [null, 'X', null],
        [null, null, null],
      ],
      nextPlayer: 0,
    };
    expect(ticTacToeLogic.isDone(state)).toBe(false);
  });

  it('Should return true when player 1 (X) wins with a row', () => {
    const state: TicTacToeState = {
      board: [
        ['X', 'X', 'X'],
        ['O', 'O', null],
        [null, null, null],
      ],
      nextPlayer: 0,
    };
    expect(ticTacToeLogic.isDone(state)).toBe(true);
  });

  it('Should return true when player 0 (O) wins with a row', () => {
    const state: TicTacToeState = {
      board: [
        ['X', 'X', null],
        ['O', 'O', 'O'],
        [null, null, null],
      ],
      nextPlayer: 1,
    };
    expect(ticTacToeLogic.isDone(state)).toBe(true);
  });

  it('Should return true when player 1 (X) wins with a column', () => {
    const state: TicTacToeState = {
      board: [
        ['X', 'O', null],
        ['X', 'O', null],
        ['X', null, null],
      ],
      nextPlayer: 0,
    };
    expect(ticTacToeLogic.isDone(state)).toBe(true);
  });

  it('Should return true when player 0 (O) wins with a column', () => {
    const state: TicTacToeState = {
      board: [
        ['X', 'O', 'X'],
        ['X', 'O', null],
        [null, 'O', null],
      ],
      nextPlayer: 1,
    };
    expect(ticTacToeLogic.isDone(state)).toBe(true);
  });

  it('Should return true when player 1 (X) wins with the main diagonal', () => {
    const state: TicTacToeState = {
      board: [
        ['X', 'O', null],
        ['O', 'X', null],
        [null, null, 'X'],
      ],
      nextPlayer: 0,
    };
    expect(ticTacToeLogic.isDone(state)).toBe(true);
  });

  it('Should return true when player 0 (O) wins with the main diagonal', () => {
    const state: TicTacToeState = {
      board: [
        ['O', 'X', 'X'],
        ['X', 'O', null],
        [null, null, 'O'],
      ],
      nextPlayer: 1,
    };
    expect(ticTacToeLogic.isDone(state)).toBe(true);
  });

  it('Should return true when player 1 (X) wins with the anti-diagonal', () => {
    const state: TicTacToeState = {
      board: [
        ['O', 'O', 'X'],
        ['O', 'X', null],
        ['X', null, null],
      ],
      nextPlayer: 0,
    };
    expect(ticTacToeLogic.isDone(state)).toBe(true);
  });

  it('Should return true when player 0 (O) wins with the anti-diagonal', () => {
    const state: TicTacToeState = {
      board: [
        ['X', 'X', 'O'],
        ['X', 'O', null],
        ['O', null, null],
      ],
      nextPlayer: 1,
    };
    expect(ticTacToeLogic.isDone(state)).toBe(true);
  });

  it('Should return true when the board is full (draw)', () => {
    const state: TicTacToeState = {
      board: [
        ['X', 'O', 'X'],
        ['O', 'O', 'X'],
        ['O', 'X', 'O'],
      ],
      nextPlayer: 1,
    };
    expect(ticTacToeLogic.isDone(state)).toBe(true);
  });
});

describe(`Tic-Tac-Toe's viewAs() logic`, () => {
  it('Should return null winningEntry for an empty board', () => {
    const initialState = ticTacToeLogic.start(2);
    const view = ticTacToeLogic.viewAs(initialState, -1);
    expect(view.winningEntry).toBeNull();
  });

  it('Should return null winningEntry for an ongoing game', () => {
    const state: TicTacToeState = {
      board: [
        ['X', 'O', null],
        [null, 'X', null],
        [null, null, null],
      ],
      nextPlayer: 0,
    };
    const view = ticTacToeLogic.viewAs(state, -1);
    expect(view.winningEntry).toBeNull();
  });

  it('Should identify winning row for player 1 (X)', () => {
    const state: TicTacToeState = {
      board: [
        ['X', 'X', 'X'],
        ['O', 'O', null],
        [null, null, null],
      ],
      nextPlayer: 0,
    };
    const view = ticTacToeLogic.viewAs(state, -1);
    expect(view.winningEntry).toStrictEqual([
      [0, 0],
      [0, 1],
      [0, 2],
    ]);
  });

  it('Should identify winning row for player 0 (O)', () => {
    const state: TicTacToeState = {
      board: [
        ['X', 'X', null],
        ['O', 'O', 'O'],
        [null, null, null],
      ],
      nextPlayer: 1,
    };
    const view = ticTacToeLogic.viewAs(state, -1);
    expect(view.winningEntry).toStrictEqual([
      [1, 0],
      [1, 1],
      [1, 2],
    ]);
  });

  it('Should identify winning column for player 1 (X)', () => {
    const state: TicTacToeState = {
      board: [
        ['X', 'O', null],
        ['X', 'O', null],
        ['X', null, null],
      ],
      nextPlayer: 0,
    };
    const view = ticTacToeLogic.viewAs(state, -1);
    expect(view.winningEntry).toStrictEqual([
      [0, 0],
      [1, 0],
      [2, 0],
    ]);
  });

  it('Should identify winning column for player 0 (O)', () => {
    const state: TicTacToeState = {
      board: [
        ['X', 'O', 'X'],
        ['X', 'O', null],
        [null, 'O', null],
      ],
      nextPlayer: 1,
    };
    const view = ticTacToeLogic.viewAs(state, -1);
    expect(view.winningEntry).toStrictEqual([
      [0, 1],
      [1, 1],
      [2, 1],
    ]);
  });

  it('Should identify winning main diagonal for player 1 (X)', () => {
    const state: TicTacToeState = {
      board: [
        ['X', 'O', null],
        ['O', 'X', null],
        [null, null, 'X'],
      ],
      nextPlayer: 0,
    };
    const view = ticTacToeLogic.viewAs(state, -1);
    expect(view.winningEntry).toStrictEqual([
      [0, 0],
      [1, 1],
      [2, 2],
    ]);
  });

  it('Should identify winning anti-diagonal for player 0 (O)', () => {
    const state: TicTacToeState = {
      board: [
        ['X', 'X', 'O'],
        ['X', 'O', null],
        ['O', null, null],
      ],
      nextPlayer: 1,
    };
    const view = ticTacToeLogic.viewAs(state, -1);
    expect(view.winningEntry).toStrictEqual([
      [0, 2],
      [1, 1],
      [2, 0],
    ]);
  });

  it('Should return null winningEntry for a draw', () => {
    const state: TicTacToeState = {
      board: [
        ['X', 'O', 'X'],
        ['O', 'O', 'X'],
        ['O', 'X', 'O'],
      ],
      nextPlayer: 1,
    };
    const view = ticTacToeLogic.viewAs(state, -1);
    expect(view.winningEntry).toBeNull();
  });

  it('Should return the same view for all players and watchers', () => {
    const state: TicTacToeState = {
      board: [
        ['X', 'O', null],
        [null, 'X', null],
        [null, null, null],
      ],
      nextPlayer: 0,
    };
    const viewPlayer0 = ticTacToeLogic.viewAs(state, 0);
    const viewPlayer1 = ticTacToeLogic.viewAs(state, 1);
    const viewWatcher = ticTacToeLogic.viewAs(state, -1);
    expect(viewPlayer0).toStrictEqual(viewPlayer1);
    expect(viewPlayer1).toStrictEqual(viewWatcher);
  });
});

describe(`Tic-Tac-Toe's tagView() logic`, () => {
  it('Should appropriately tag the view', () => {
    const view: TicTacToeView = {
      board: [
        ['X', 'O', null],
        [null, null, null],
        [null, null, null],
      ],
      nextPlayer: 1,
      winningEntry: null,
    };
    expect(ticTacToeLogic.tagView(view)).toStrictEqual({
      type: 'tictactoe',
      view,
    });
  });
});


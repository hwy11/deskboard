import { describe, expect, it } from 'vitest';

import type { BoardConfig } from './types';
import {
  mergeBoardState,
  resetModuleFrames,
  snapFrame,
  snapFrameToGuides,
  toggleTodo,
} from './layoutState';

const board: BoardConfig = {
  version: 2,
  board: { title: 'June', accent: '#9B8B6E', appearance: 'glass-light' },
  modules: [
    { id: 'fortune', type: 'text', title: 'Fortune', content: 'Text' },
    {
      id: 'todos',
      type: 'todo',
      title: 'Todos',
      groups: [{ id: 'math', name: 'Math', items: [{ id: 'math-1000', text: '1000 problems' }] }],
    },
  ],
};

describe('layout state', () => {
  it('merges saved module placement with board modules', () => {
    const merged = mergeBoardState(board, {
      version: 1,
      modules: { fortune: { x: 10, y: 20, width: 300, height: 200, z: 5 } },
      todos: {},
    });

    expect(merged.modules[0].frame).toEqual({ x: 10, y: 20, width: 300, height: 200, z: 5 });
    expect(merged.modules[1].frame.width).toBeGreaterThan(0);
  });

  it('keys todo checks by module id and task id', () => {
    const next = toggleTodo({ version: 1, modules: {}, todos: {} }, 'todos', 'math-1000', true);

    expect(next.todos.todos['math-1000']).toBe(true);
    expect(mergeBoardState(board, next).modules[1]).toMatchObject({
      module: { id: 'todos' },
      todoChecks: { 'math-1000': true },
    });
  });

  it('snaps module frames to the edit grid', () => {
    expect(snapFrame({ x: 17, y: 29, width: 333, height: 211, z: 2 })).toEqual({
      x: 12,
      y: 24,
      width: 336,
      height: 216,
      z: 2,
    });
  });

  it('resets module frames without clearing todo checks', () => {
    const next = resetModuleFrames({
      version: 1,
      modules: { fortune: { x: 10, y: 20, width: 300, height: 200, z: 5 } },
      todos: { todos: { 'math-1000': true } },
    });

    expect(next.modules).toEqual({});
    expect(next.todos.todos['math-1000']).toBe(true);
  });

  it('snaps a moving frame to nearby module edges and centers', () => {
    const result = snapFrameToGuides(
      { x: 96, y: 132, width: 300, height: 180, z: 3 },
      [{ x: 100, y: 48, width: 300, height: 180, z: 1 }],
    );

    expect(result.frame).toEqual({ x: 100, y: 138, width: 300, height: 180, z: 3 });
    expect(result.guides).toEqual([
      { axis: 'x', position: 100 },
      { axis: 'y', position: 138 },
    ]);
  });

  it('keeps grid snapping when no nearby module guide is close enough', () => {
    const result = snapFrameToGuides(
      { x: 137, y: 91, width: 300, height: 180, z: 3 },
      [{ x: 500, y: 500, width: 300, height: 180, z: 1 }],
    );

    expect(result.frame).toEqual({ x: 132, y: 96, width: 300, height: 180, z: 3 });
    expect(result.guides).toEqual([]);
  });
});

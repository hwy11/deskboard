import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { emptyLayoutState, mergeBoardState } from '../core/layoutState';
import type { BoardConfig } from '../core/types';
import { Canvas } from './Canvas';

const boardConfig: BoardConfig = {
  version: 2,
  board: { title: 'June', accent: '#9B8B6E', appearance: 'glass-light' },
  modules: [{ id: 'fortune', type: 'text', title: 'Fortune', content: 'Text' }],
};

afterEach(() => cleanup());

describe('Canvas', () => {
  it('shows resize handles only in edit mode', () => {
    const state = emptyLayoutState();
    const board = mergeBoardState(boardConfig, state);

    const { rerender } = render(
      <Canvas
        board={board}
        layoutState={state}
        editMode={false}
        onLayoutStateChange={vi.fn()}
        onResetLayout={vi.fn()}
      />,
    );
    expect(screen.queryByLabelText('Resize fortune')).not.toBeInTheDocument();

    rerender(
      <Canvas
        board={board}
        layoutState={state}
        editMode
        onLayoutStateChange={vi.fn()}
        onResetLayout={vi.fn()}
      />,
    );
    expect(screen.getByLabelText('Resize fortune')).toBeInTheDocument();
  });

  it('shows edit controls only in edit mode', () => {
    const state = emptyLayoutState();
    const board = mergeBoardState(boardConfig, state);
    const onResetLayout = vi.fn();

    const { rerender } = render(
      <Canvas
        board={board}
        layoutState={state}
        editMode={false}
        onLayoutStateChange={vi.fn()}
        onResetLayout={onResetLayout}
      />,
    );
    expect(screen.queryByRole('button', { name: 'Reset layout' })).not.toBeInTheDocument();

    rerender(
      <Canvas
        board={board}
        layoutState={state}
        editMode
        onLayoutStateChange={vi.fn()}
        onResetLayout={onResetLayout}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Reset layout' }));

    expect(onResetLayout).toHaveBeenCalledTimes(1);
  });
});

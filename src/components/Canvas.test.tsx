import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { emptyLayoutState, mergeBoardState } from '../core/layoutState';
import type { BoardConfig } from '../core/types';
import { Canvas } from './Canvas';

const boardConfig: BoardConfig = {
  version: 2,
  board: { title: 'June', accent: '#9B8B6E', appearance: 'glass-light' },
  modules: [{ id: 'fortune', type: 'text', title: 'Fortune', content: 'Text' }],
};

describe('Canvas', () => {
  it('shows resize handles only in edit mode', () => {
    const state = emptyLayoutState();
    const board = mergeBoardState(boardConfig, state);

    const { rerender } = render(
      <Canvas board={board} layoutState={state} editMode={false} onLayoutStateChange={vi.fn()} />,
    );
    expect(screen.queryByLabelText('Resize fortune')).not.toBeInTheDocument();

    rerender(<Canvas board={board} layoutState={state} editMode onLayoutStateChange={vi.fn()} />);
    expect(screen.getByLabelText('Resize fortune')).toBeInTheDocument();
  });
});

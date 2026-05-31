import { useMemo, useState } from 'react';

import { Canvas } from './components/Canvas';
import { emptyLayoutState, mergeBoardState, type LayoutState } from './core/layoutState';
import type { BoardConfig } from './core/types';

const sampleBoard: BoardConfig = {
  version: 2,
  board: { title: '2026 年 6 月', accent: '#9B8B6E', appearance: 'glass-light' },
  modules: [
    {
      id: 'fortune',
      type: 'text',
      title: '本月运势',
      content: '**起势** **启动月**\n\n6 月适合推进重要的事，但要看住睡眠、情绪冲动和训练伤。',
      layout_hint: { size: 'large', priority: 1 },
    },
    {
      id: 'todos',
      type: 'todo',
      title: '本月 TODO',
      groups: [
        {
          id: 'math',
          name: '数学',
          items: [
            { id: 'math-1000', text: '数学 1000 题，高数和线代基础' },
            { id: 'math-chapters', text: '过完高数武忠祥前六章' },
          ],
        },
      ],
    },
  ],
};

export function App() {
  const [editMode, setEditMode] = useState(false);
  const [layoutState, setLayoutState] = useState<LayoutState>(() => emptyLayoutState());
  const board = useMemo(() => mergeBoardState(sampleBoard, layoutState), [layoutState]);

  return (
    <main className="app-shell">
      <button className="mode-toggle" onClick={() => setEditMode((value) => !value)}>
        {editMode ? 'Done' : 'Edit'}
      </button>
      <Canvas
        board={board}
        layoutState={layoutState}
        editMode={editMode}
        onLayoutStateChange={setLayoutState}
      />
    </main>
  );
}

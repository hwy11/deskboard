import { listen } from '@tauri-apps/api/event';
import { useEffect, useMemo, useState } from 'react';

import { Canvas } from './components/Canvas';
import { loadBoardConfig, loadLayoutState, saveLayoutState } from './core/fileApi';
import { mergeBoardState, type LayoutState } from './core/layoutState';
import type { BoardConfig } from './core/types';

type LoadState =
  | { status: 'loading' }
  | { status: 'ready'; config: BoardConfig; layoutState: LayoutState }
  | { status: 'error'; message: string };

function hasTauriRuntime() {
  return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
}

export function App() {
  const [editMode, setEditMode] = useState(false);
  const [loadState, setLoadState] = useState<LoadState>({ status: 'loading' });

  useEffect(() => {
    Promise.all([loadBoardConfig(), loadLayoutState()])
      .then(([config, layoutState]) => setLoadState({ status: 'ready', config, layoutState }))
      .catch((error) => setLoadState({ status: 'error', message: String(error) }));
  }, []);

  useEffect(() => {
    if (!hasTauriRuntime()) return;

    const cleanups = [
      listen('deskboard://toggle-edit', () => setEditMode((value) => !value)),
      listen('deskboard://reload', () => {
        Promise.all([loadBoardConfig(), loadLayoutState()])
          .then(([config, layoutState]) => setLoadState({ status: 'ready', config, layoutState }))
          .catch((error) => setLoadState({ status: 'error', message: String(error) }));
      }),
    ];

    return () => {
      cleanups.forEach((cleanup) => {
        void cleanup.then((unlisten) => unlisten());
      });
    };
  }, []);

  const board = useMemo(() => {
    if (loadState.status !== 'ready') return null;
    return mergeBoardState(loadState.config, loadState.layoutState);
  }, [loadState]);

  function updateLayoutState(layoutState: LayoutState) {
    if (loadState.status !== 'ready') return;
    setLoadState({ ...loadState, layoutState });
    void saveLayoutState(layoutState);
  }

  if (loadState.status === 'loading') {
    return <main className="app-shell status-panel">Loading Deskboard...</main>;
  }

  if (loadState.status === 'error' || !board) {
    const message = loadState.status === 'error' ? loadState.message : 'Board not ready';
    return <main className="app-shell status-panel">配置读取失败：{message}</main>;
  }

  return (
    <main className="app-shell">
      <button className="mode-toggle" onClick={() => setEditMode((value) => !value)}>
        {editMode ? 'Done' : 'Edit'}
      </button>
      <Canvas
        board={board}
        layoutState={loadState.layoutState}
        editMode={editMode}
        onLayoutStateChange={updateLayoutState}
      />
    </main>
  );
}

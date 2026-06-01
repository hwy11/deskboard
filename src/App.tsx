import { listen } from '@tauri-apps/api/event';
import { useCallback, useEffect, useMemo, useState } from 'react';

import { Canvas } from './components/Canvas';
import { loadBoardConfig, loadLayoutState, saveLayoutState } from './core/fileApi';
import { mergeBoardState, resetModuleFrames, type LayoutState } from './core/layoutState';
import type { BoardConfig } from './core/types';

const TOGGLE_EDIT_EVENT = 'deskboard-toggle-edit';
const CURTAIN_EVENT = 'deskboard-curtain-open';
const RELOAD_EVENT = 'deskboard-reload';

type LoadState =
  | { status: 'loading' }
  | { status: 'ready'; config: BoardConfig; layoutState: LayoutState }
  | { status: 'error'; message: string };

function hasTauriRuntime() {
  return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
}

export function App() {
  const [curtainOpen, setCurtainOpen] = useState(!hasTauriRuntime());
  const [editMode, setEditMode] = useState(false);
  const [loadState, setLoadState] = useState<LoadState>({ status: 'loading' });

  const reloadBoard = useCallback(() => {
    return Promise.all([loadBoardConfig(), loadLayoutState()])
      .then(([config, layoutState]) => setLoadState({ status: 'ready', config, layoutState }))
      .catch((error) => setLoadState({ status: 'error', message: String(error) }));
  }, []);

  useEffect(() => {
    void reloadBoard();
  }, [reloadBoard]);

  useEffect(() => {
    if (!hasTauriRuntime()) return;

    const setEditModeFromNative = (event: Event) => {
      setEditMode(Boolean((event as CustomEvent<boolean>).detail));
    };
    const setCurtainFromNative = (event: Event) => {
      setCurtainOpen(Boolean((event as CustomEvent<boolean>).detail));
    };

    window.addEventListener('deskboard-edit-mode', setEditModeFromNative);
    window.addEventListener('deskboard-curtain-open', setCurtainFromNative);

    const curtainListener = listen<boolean>(CURTAIN_EVENT, (event) => {
      setCurtainOpen(Boolean(event.payload));
    });
    const toggleEditListener = listen<boolean>(TOGGLE_EDIT_EVENT, (event) => {
      setEditMode(Boolean(event.payload));
    });
    const reloadListener = listen(RELOAD_EVENT, () => {
      void reloadBoard();
    });

    return () => {
      window.removeEventListener('deskboard-edit-mode', setEditModeFromNative);
      window.removeEventListener('deskboard-curtain-open', setCurtainFromNative);
      void curtainListener.then((unlisten) => unlisten());
      void toggleEditListener.then((unlisten) => unlisten());
      void reloadListener.then((unlisten) => unlisten());
    };
  }, [reloadBoard]);

  const board = useMemo(() => {
    if (loadState.status !== 'ready') return null;
    return mergeBoardState(loadState.config, loadState.layoutState);
  }, [loadState]);

  const updateLayoutState = useCallback((layoutState: LayoutState) => {
    if (loadState.status !== 'ready') return;
    setLoadState({ ...loadState, layoutState });
    void saveLayoutState(layoutState);
  }, [loadState]);

  if (loadState.status === 'loading') {
    return <main className="app-shell status-panel">Loading Deskboard...</main>;
  }

  if (loadState.status === 'error' || !board) {
    const message = loadState.status === 'error' ? loadState.message : 'Board not ready';
    return <main className="app-shell status-panel">配置读取失败：{message}</main>;
  }

  return (
    <main className={curtainOpen ? 'app-shell is-curtain-open' : 'app-shell'}>
      {!hasTauriRuntime() ? (
        <button className="mode-toggle" onClick={() => setCurtainOpen((value) => !value)}>
          {curtainOpen ? 'Hide' : 'Show'}
        </button>
      ) : null}
      <Canvas
        board={board}
        layoutState={loadState.layoutState}
        editMode={editMode}
        onLayoutStateChange={updateLayoutState}
        onResetLayout={() => updateLayoutState(resetModuleFrames(loadState.layoutState))}
        onDoneEditing={() => setEditMode(false)}
      />
    </main>
  );
}

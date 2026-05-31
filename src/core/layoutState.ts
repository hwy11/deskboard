import type { BoardConfig, BoardModule } from './types';

export interface ModuleFrame {
  x: number;
  y: number;
  width: number;
  height: number;
  z: number;
}

export interface LayoutState {
  version: 1;
  modules: Record<string, ModuleFrame>;
  todos: Record<string, Record<string, boolean>>;
}

export interface RenderModule {
  module: BoardModule;
  frame: ModuleFrame;
  todoChecks: Record<string, boolean>;
}

export interface RenderBoard {
  title: string;
  accent: string;
  modules: RenderModule[];
}

export function emptyLayoutState(): LayoutState {
  return { version: 1, modules: {}, todos: {} };
}

function defaultFrame(module: BoardModule, index: number): ModuleFrame {
  const hint = module.layout_hint?.size ?? 'medium';
  const width = hint === 'large' ? 620 : hint === 'wide' ? 760 : hint === 'small' ? 320 : 420;
  const height = hint === 'large' ? 520 : hint === 'small' ? 220 : 360;
  const column = index % 2;
  const row = Math.floor(index / 2);

  return {
    x: 48 + column * 460,
    y: 48 + row * 400,
    width,
    height,
    z: index + 1,
  };
}

export function mergeBoardState(board: BoardConfig, state: LayoutState = emptyLayoutState()): RenderBoard {
  return {
    title: board.board.title,
    accent: board.board.accent,
    modules: board.modules.map((module, index) => ({
      module,
      frame: state.modules[module.id] ?? defaultFrame(module, index),
      todoChecks: state.todos[module.id] ?? {},
    })),
  };
}

export function updateModuleFrame(state: LayoutState, moduleId: string, frame: ModuleFrame): LayoutState {
  return {
    ...state,
    modules: {
      ...state.modules,
      [moduleId]: frame,
    },
  };
}

export function toggleTodo(
  state: LayoutState,
  moduleId: string,
  itemId: string,
  checked: boolean,
): LayoutState {
  return {
    ...state,
    todos: {
      ...state.todos,
      [moduleId]: {
        ...(state.todos[moduleId] ?? {}),
        [itemId]: checked,
      },
    },
  };
}

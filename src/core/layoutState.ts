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

export const EDIT_GRID_SIZE = 12;
export const MIN_MODULE_WIDTH = 240;
export const MIN_MODULE_HEIGHT = 160;
export const MODULE_SNAP_THRESHOLD = 8;

export interface SnapGuide {
  axis: 'x' | 'y';
  position: number;
}

export interface SnapResult {
  frame: ModuleFrame;
  guides: SnapGuide[];
}

export function emptyLayoutState(): LayoutState {
  return { version: 1, modules: {}, todos: {} };
}

function snapValue(value: number, gridSize = EDIT_GRID_SIZE) {
  return Math.round(value / gridSize) * gridSize;
}

export function snapFrame(frame: ModuleFrame, gridSize = EDIT_GRID_SIZE): ModuleFrame {
  return {
    x: snapValue(frame.x, gridSize),
    y: snapValue(frame.y, gridSize),
    width: Math.max(MIN_MODULE_WIDTH, snapValue(frame.width, gridSize)),
    height: Math.max(MIN_MODULE_HEIGHT, snapValue(frame.height, gridSize)),
    z: frame.z,
  };
}

function frameAnchors(frame: ModuleFrame) {
  return {
    x: [frame.x, frame.x + frame.width / 2, frame.x + frame.width],
    y: [frame.y, frame.y + frame.height / 2, frame.y + frame.height],
  };
}

function closestSnapDelta(
  movingAnchors: number[],
  targetAnchors: number[],
  threshold: number,
) {
  let best: { delta: number; position: number; distance: number } | null = null;

  for (const moving of movingAnchors) {
    for (const target of targetAnchors) {
      const delta = target - moving;
      const distance = Math.abs(delta);
      if (distance <= threshold && (!best || distance < best.distance)) {
        best = { delta, position: target, distance };
      }
    }
  }

  return best;
}

export function snapFrameToGuides(
  frame: ModuleFrame,
  peers: ModuleFrame[],
  gridSize = EDIT_GRID_SIZE,
  threshold = MODULE_SNAP_THRESHOLD,
): SnapResult {
  const snapped = snapFrame(frame, gridSize);
  const movingAnchors = frameAnchors(snapped);
  const peerAnchors = peers.reduce(
    (anchors, peer) => {
      const next = frameAnchors(peer);
      anchors.x.push(...next.x);
      anchors.y.push(...next.y);
      return anchors;
    },
    { x: [] as number[], y: [] as number[] },
  );

  const xSnap = closestSnapDelta(movingAnchors.x, peerAnchors.x, threshold);
  const ySnap = closestSnapDelta(movingAnchors.y, peerAnchors.y, threshold);

  return {
    frame: {
      ...snapped,
      x: xSnap ? snapped.x + xSnap.delta : snapped.x,
      y: ySnap ? snapped.y + ySnap.delta : snapped.y,
    },
    guides: [
      ...(xSnap ? [{ axis: 'x' as const, position: xSnap.position }] : []),
      ...(ySnap ? [{ axis: 'y' as const, position: ySnap.position }] : []),
    ],
  };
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

export function resetModuleFrames(state: LayoutState): LayoutState {
  return {
    ...state,
    modules: {},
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

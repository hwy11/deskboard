import interact from 'interactjs';
import type { CSSProperties } from 'react';
import { useEffect, useRef, useState } from 'react';

import type { LayoutState, RenderBoard } from '../core/layoutState';
import {
  EDIT_GRID_SIZE,
  MIN_MODULE_HEIGHT,
  MIN_MODULE_WIDTH,
  type SnapGuide,
  snapFrame,
  snapFrameToGuides,
  toggleTodo,
  updateModuleFrame,
  type ModuleFrame,
} from '../core/layoutState';
import type { BoardModule } from '../core/types';
import { ImageModule } from './ImageModule';
import { ModuleCard } from './ModuleCard';
import { QuoteModule } from './QuoteModule';
import { TextModule } from './TextModule';
import { TodoModule } from './TodoModule';

interface CanvasProps {
  board: RenderBoard;
  layoutState: LayoutState;
  editMode: boolean;
  onLayoutStateChange: (state: LayoutState) => void;
  onResetLayout: () => void;
  onDoneEditing?: () => void;
}

function renderModule(
  module: BoardModule,
  checks: Record<string, boolean>,
  onToggle: (itemId: string, checked: boolean) => void,
) {
  switch (module.type) {
    case 'text':
      return <TextModule module={module} />;
    case 'todo':
      return <TodoModule module={module} checks={checks} onToggle={onToggle} />;
    case 'image':
      return <ImageModule module={module} />;
    case 'quote':
      return <QuoteModule module={module} />;
  }
}

function numericStyleValue(value: string) {
  return Number(value.replace('px', ''));
}

function readFrameValue(element: HTMLElement, field: keyof ModuleFrame) {
  const rawValue = element.dataset[`raw${field}`];
  if (rawValue) return Number(rawValue);

  if (field === 'x') return Number(element.dataset.x ?? numericStyleValue(element.style.left));
  if (field === 'y') return Number(element.dataset.y ?? numericStyleValue(element.style.top));
  if (field === 'width') return element.offsetWidth;
  if (field === 'height') return element.offsetHeight;
  return Number(element.style.zIndex || 1);
}

function applyFrame(element: HTMLElement, frame: ModuleFrame) {
  element.dataset.x = String(frame.x);
  element.dataset.y = String(frame.y);
  element.style.left = `${frame.x}px`;
  element.style.top = `${frame.y}px`;
  element.style.width = `${frame.width}px`;
  element.style.height = `${frame.height}px`;
  element.style.zIndex = String(frame.z);
}

function toFrame(element: HTMLElement): ModuleFrame {
  return snapFrame({
    x: readFrameValue(element, 'x'),
    y: readFrameValue(element, 'y'),
    width: element.offsetWidth,
    height: element.offsetHeight,
    z: Number(element.style.zIndex || 1),
  });
}

function rawDragFrame(element: HTMLElement, dx = 0, dy = 0): ModuleFrame {
  return {
    x: readFrameValue(element, 'x') + dx,
    y: readFrameValue(element, 'y') + dy,
    width: element.offsetWidth,
    height: element.offsetHeight,
    z: Number(element.style.zIndex || 1),
  };
}

export function Canvas({
  board,
  layoutState,
  editMode,
  onLayoutStateChange,
  onResetLayout,
  onDoneEditing,
}: CanvasProps) {
  const [activeGuides, setActiveGuides] = useState<SnapGuide[]>([]);
  const latestState = useRef(layoutState);
  const moduleFrames = useRef<{ id: string; frame: ModuleFrame }[]>([]);
  latestState.current = layoutState;
  moduleFrames.current = board.modules.map(({ module, frame }) => ({ id: module.id, frame }));

  function peerFramesFor(moduleId: string) {
    return moduleFrames.current
      .filter((item) => item.id !== moduleId)
      .map((item) => item.frame);
  }

  useEffect(() => {
    if (!editMode) {
      setActiveGuides([]);
      return;
    }

    const interaction = interact('.canvas-item')
      .draggable({
        ignoreFrom: 'input, button, textarea, a, .resize-handle',
        listeners: {
          start(event) {
            const target = event.target as HTMLElement;
            target.dataset.rawx = String(readFrameValue(target, 'x'));
            target.dataset.rawy = String(readFrameValue(target, 'y'));
          },
          move(event) {
            const target = event.target as HTMLElement;
            const moduleId = target.dataset.moduleId;
            const rawFrame = rawDragFrame(target, event.dx, event.dy);
            const snap = snapFrameToGuides(rawFrame, moduleId ? peerFramesFor(moduleId) : []);
            target.dataset.rawx = String(rawFrame.x);
            target.dataset.rawy = String(rawFrame.y);
            applyFrame(target, snap.frame);
            setActiveGuides(snap.guides);
          },
          end(event) {
            const target = event.target as HTMLElement;
            const moduleId = target.dataset.moduleId;
            if (!moduleId) return;
            const frame = snapFrameToGuides(rawDragFrame(target), peerFramesFor(moduleId)).frame;
            applyFrame(target, frame);
            delete target.dataset.rawx;
            delete target.dataset.rawy;
            setActiveGuides([]);
            onLayoutStateChange(updateModuleFrame(latestState.current, moduleId, frame));
          },
        },
        modifiers: [
          interact.modifiers.restrictRect({
            restriction: 'parent',
            endOnly: false,
          }),
        ],
      })
      .resizable({
        edges: { right: true, bottom: true },
        listeners: {
          start(event) {
            const target = event.target as HTMLElement;
            target.dataset.rawwidth = String(target.offsetWidth);
            target.dataset.rawheight = String(target.offsetHeight);
          },
          move(event) {
            const target = event.target as HTMLElement;
            const rawFrame = {
              x: readFrameValue(target, 'x'),
              y: readFrameValue(target, 'y'),
              width: event.rect.width,
              height: event.rect.height,
              z: Number(target.style.zIndex || 1),
            };
            target.dataset.rawwidth = String(rawFrame.width);
            target.dataset.rawheight = String(rawFrame.height);
            applyFrame(target, snapFrame(rawFrame));
            setActiveGuides([]);
          },
          end(event) {
            const target = event.target as HTMLElement;
            const moduleId = target.dataset.moduleId;
            if (!moduleId) return;
            const frame = toFrame(target);
            applyFrame(target, frame);
            delete target.dataset.rawwidth;
            delete target.dataset.rawheight;
            setActiveGuides([]);
            onLayoutStateChange(updateModuleFrame(latestState.current, moduleId, frame));
          },
        },
        modifiers: [
          interact.modifiers.restrictSize({
            min: { width: MIN_MODULE_WIDTH, height: MIN_MODULE_HEIGHT },
          }),
        ],
      });

    return () => {
      setActiveGuides([]);
      interaction.unset();
    };
  }, [editMode, onLayoutStateChange]);

  return (
      <div className={editMode ? 'canvas is-editing' : 'canvas'} style={{ '--edit-grid': `${EDIT_GRID_SIZE}px` } as CSSProperties}>
      <div className="board-title">{board.title}</div>
      {editMode
        ? activeGuides.map((guide) => (
            <span
              className={`snap-guide snap-guide--${guide.axis}`}
              key={`${guide.axis}-${guide.position}`}
              style={(guide.axis === 'x' ? { left: guide.position } : { top: guide.position }) as CSSProperties}
            />
          ))
        : null}
      {editMode ? (
        <div className="edit-toolbar" aria-label="Layout editing controls">
          <button type="button" aria-label="Reset layout" title="Reset layout" onClick={onResetLayout}>
            Reset
          </button>
          {onDoneEditing ? (
            <button type="button" aria-label="Done editing" title="Done editing" onClick={onDoneEditing}>
              Done
            </button>
          ) : null}
        </div>
      ) : null}
      {board.modules.map(({ module, frame, todoChecks }) => (
        <div
          className="canvas-item"
          data-module-id={module.id}
          data-x={frame.x}
          data-y={frame.y}
          key={module.id}
          style={{
            left: frame.x,
            top: frame.y,
            width: frame.width,
            height: frame.height,
            zIndex: frame.z,
          }}
        >
          <ModuleCard title={module.title} accent={board.accent}>
            {renderModule(module, todoChecks, (itemId, checked) => {
              onLayoutStateChange(toggleTodo(layoutState, module.id, itemId, checked));
            })}
          </ModuleCard>
          {editMode ? <span className="resize-handle" aria-label={`Resize ${module.id}`} /> : null}
        </div>
      ))}
    </div>
  );
}

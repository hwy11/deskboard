import interact from 'interactjs';
import { useEffect, useRef } from 'react';

import type { LayoutState, RenderBoard } from '../core/layoutState';
import { toggleTodo, updateModuleFrame, type ModuleFrame } from '../core/layoutState';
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

function toFrame(element: HTMLElement): ModuleFrame {
  return {
    x: Number(element.dataset.x ?? numericStyleValue(element.style.left)),
    y: Number(element.dataset.y ?? numericStyleValue(element.style.top)),
    width: element.offsetWidth,
    height: element.offsetHeight,
    z: Number(element.style.zIndex || 1),
  };
}

export function Canvas({ board, layoutState, editMode, onLayoutStateChange }: CanvasProps) {
  const latestState = useRef(layoutState);
  latestState.current = layoutState;

  useEffect(() => {
    if (!editMode) return;

    const interaction = interact('.canvas-item')
      .draggable({
        listeners: {
          move(event) {
            const target = event.target as HTMLElement;
            const x = Number(target.dataset.x ?? numericStyleValue(target.style.left)) + event.dx;
            const y = Number(target.dataset.y ?? numericStyleValue(target.style.top)) + event.dy;
            target.dataset.x = String(x);
            target.dataset.y = String(y);
            target.style.left = `${x}px`;
            target.style.top = `${y}px`;
          },
          end(event) {
            const target = event.target as HTMLElement;
            const moduleId = target.dataset.moduleId;
            if (!moduleId) return;
            onLayoutStateChange(updateModuleFrame(latestState.current, moduleId, toFrame(target)));
          },
        },
      })
      .resizable({
        edges: { right: true, bottom: true },
        listeners: {
          move(event) {
            const target = event.target as HTMLElement;
            target.style.width = `${event.rect.width}px`;
            target.style.height = `${event.rect.height}px`;
          },
          end(event) {
            const target = event.target as HTMLElement;
            const moduleId = target.dataset.moduleId;
            if (!moduleId) return;
            onLayoutStateChange(updateModuleFrame(latestState.current, moduleId, toFrame(target)));
          },
        },
      });

    return () => interaction.unset();
  }, [editMode, onLayoutStateChange]);

  return (
    <div className={editMode ? 'canvas is-editing' : 'canvas'}>
      <div className="board-title">{board.title}</div>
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

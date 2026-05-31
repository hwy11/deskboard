import type { LayoutState, RenderBoard } from '../core/layoutState';
import { toggleTodo } from '../core/layoutState';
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

export function Canvas({ board, layoutState, editMode, onLayoutStateChange }: CanvasProps) {
  return (
    <div className={editMode ? 'canvas is-editing' : 'canvas'}>
      <div className="board-title">{board.title}</div>
      {board.modules.map(({ module, frame, todoChecks }) => (
        <div
          className="canvas-item"
          data-module-id={module.id}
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
        </div>
      ))}
    </div>
  );
}

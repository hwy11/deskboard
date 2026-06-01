import type { TodoModule as TodoModuleConfig } from '../core/types';

interface TodoModuleProps {
  module: TodoModuleConfig;
  checks: Record<string, boolean>;
  onToggle: (itemId: string, checked: boolean) => void;
}

export function TodoModule({ module, checks, onToggle }: TodoModuleProps) {
  return (
    <div className="todo-module">
      {module.groups.map((group) => (
        <section className="todo-group" key={group.id}>
          <h3>{group.name}</h3>
          <ul>
            {group.items.map((item) => {
              const checked = checks[item.id] ?? false;
              return (
                <li key={item.id} className={checked ? 'is-done' : ''}>
                  <label>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(event) => onToggle(item.id, event.currentTarget.checked)}
                    />
                    <span>{item.text}</span>
                  </label>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}

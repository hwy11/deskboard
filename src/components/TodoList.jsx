import { React } from 'uebersicht';

import { Card } from './Card.jsx';

export function TodoList({ module, styles }) {
  return (
    <Card title={module.title} icon={module.icon} styles={styles} tone={module.tone}>
      {module.groups.map((group) => (
        <section key={group.name} style={styles.todoGroup}>
          <div style={styles.todoGroupHeader}>
            <span style={styles.todoGroupAccentLine} />
            <h3 style={styles.todoGroupTitle}>{group.name}</h3>
          </div>
          <ul style={styles.todoList}>
            {group.items.map((item, index) => (
              <li key={`${group.name}-${index}`} className="deskboard-todo-item" style={styles.todoItem}>
                <div className="deskboard-todo-line" style={styles.todoLeftLine} />
                {item.done ? (
                  <span style={styles.todoCheck}>✓</span>
                ) : null}
                <span style={item.done ? styles.todoDone : styles.todoText}>{item.text}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </Card>
  );
}

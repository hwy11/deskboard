import { React } from 'uebersicht';

import { Card } from './Card.jsx';

export function Quote({ module, styles }) {
  if (!module.items || module.items.length === 0) {
    return (
      <Card title={module.title} icon={module.icon} styles={styles} tone={module.tone}>
        <div />
      </Card>
    );
  }

  return (
    <Card title={module.title} icon={module.icon} styles={styles} tone={module.tone}>
      <div style={styles.quoteList}>
        {module.items.map((item, index) => (
          <blockquote key={`${item.author}-${index}`} style={styles.quoteBlock}>
            <p style={styles.quoteText}>{item.text}</p>
            {item.author ? (
              <footer style={styles.quoteAuthor}>{item.author}</footer>
            ) : null}
          </blockquote>
        ))}
      </div>
    </Card>
  );
}

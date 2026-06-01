import { React } from 'uebersicht';

export function Card({ title, icon, children, styles, tone = 'reference' }) {
  const cardStyle = {
    ...styles.card,
    ...(tone === 'action' ? styles.cardAction : styles.cardReference),
  };

  return (
    <section style={cardStyle}>
      <header style={styles.cardHeader}>
        <div style={styles.cardTitleWrap}>
          {icon ? <span style={styles.cardIcon}>{icon}</span> : null}
          <h2 style={styles.cardTitle}>{title}</h2>
        </div>
      </header>
      <div style={styles.body}>{children}</div>
    </section>
  );
}

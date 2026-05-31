import { React } from 'uebersicht';

export function Banner({ banner, todayLabel, styles, onToggleMode }) {
  const progressText = banner.daysUntilMonthEnd === '今天月底'
    ? '今天月底'
    : `距月底 ${banner.daysUntilMonthEnd} 天`;

  const bannerStyle = onToggleMode
    ? { ...styles.banner, pointerEvents: 'auto', cursor: 'default' }
    : styles.banner;

  return (
    <section
      style={bannerStyle}
      onDoubleClick={onToggleMode}
      title={onToggleMode ? '双击展开或收起完整版' : undefined}
    >
      <div style={styles.bannerLeft}>
        <h1 style={styles.bannerTitle}>{banner.title}</h1>
        {banner.motto ? <div style={styles.bannerMotto}>{banner.motto}</div> : null}
      </div>
      <div style={styles.bannerRight}>
        <div style={styles.progressBarContainer}>
          <div style={styles.progressBar}>
            <div style={{ ...styles.progressBarFill, width: `${banner.monthProgress || 0}%` }} />
          </div>
          <div style={styles.progressLabel}>{progressText} · {banner.subtitle}</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px', marginTop: '8px' }}>
          <div style={styles.progressLabel}>{todayLabel}</div>
          <div style={styles.romanDate}>{banner.romanDate}</div>
        </div>
      </div>
    </section>
  );
}

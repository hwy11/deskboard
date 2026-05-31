import { React } from 'uebersicht';

import { Banner } from '../../components/Banner.jsx';

function formatTrack(value) {
  return typeof value === 'number' ? `${value}` : value;
}

function getTrackStart(value) {
  if (typeof value === 'number') {
    return value;
  }

  const match = `${value}`.match(/\d+/);
  return match ? Number.parseInt(match[0], 10) : 1;
}

function getStaggerDelay(cell, columns) {
  const row = getTrackStart(cell.row);
  const col = getTrackStart(cell.col);
  return ((row - 1) * columns + (col - 1)) * 40 + 90;
}

export function Layout({ config, modules, styles }) {
  return (
    <div style={styles.frame}>
      <div style={styles.noiseLayer} />
      <div style={styles.dateBadge}>{config.todayLabel}</div>
      {config.banner?.enabled ? (
        <Banner banner={config.banner} styles={styles} onToggleMode={config.toggleMode} />
      ) : null}
      <div style={styles.grid}>
        {config.layout.cells.map((cell, index) => (
          <div
            key={`${cell.module}-${index}`}
            style={{
              ...styles.cell,
              gridColumn: formatTrack(cell.col),
              gridRow: formatTrack(cell.row),
              animationDelay: `${getStaggerDelay(cell, config.layout.columns)}ms`,
            }}
          >
            {modules[cell.module]}
          </div>
        ))}
      </div>
    </div>
  );
}

import { React } from 'uebersicht';

import { Banner } from '../../components/Banner.jsx';

function parseGridLine(value) {
  if (typeof value === 'number') return value;
  const matches = `${value}`.match(/\d+/g);
  if (!matches) return 1;
  return Math.max(...matches.map(m => parseInt(m, 10)));
}

function getRowCount(layout) {
  if (!layout || !Array.isArray(layout.cells)) return 1;
  return Math.max(1, ...layout.cells.map(cell => parseGridLine(cell.row)));
}

function getColSpan(col) {
  if (typeof col === 'string' && col.includes('/')) {
    return col;
  }
  return col;
}

function MissingModuleCard({ moduleName, styles, col, row, colCounts, totalRows, index }) {
  const colNum = typeof col === 'number' ? col : parseInt(col, 10);
  const gridRow = colCounts[colNum] === 1 ? `1 / ${totalRows + 1}` : row;

  return (
    <div
      style={{
        ...styles.cell,
        gridColumn: getColSpan(col),
        gridRow,
        animationDelay: `${index * 60}ms`,
      }}
    >
      <div style={styles.card}>
        <header style={styles.cardHeader}>
          <div style={styles.cardTitleWrap}>
            <h2 style={styles.cardTitle}>⚠ 模块 "{moduleName}" 未定义</h2>
          </div>
        </header>
      </div>
    </div>
  );
}

export function Layout({ config, modules, styles }) {
  // 统计每列的模块数
  const colCounts = {};
  const totalRows = getRowCount(config.layout);
  config.layout.cells.forEach(cell => {
    const colNum = typeof cell.col === 'number' ? cell.col : parseInt(cell.col, 10);
    colCounts[colNum] = (colCounts[colNum] || 0) + 1;
  });

  return (
    <div style={styles.frame}>
      {config.banner?.enabled ? (
        <Banner
          banner={config.banner}
          todayLabel={config.todayLabel}
          styles={styles}
          onToggleMode={config.toggleMode}
        />
      ) : null}
      <div style={styles.grid}>
        {config.layout.cells.map((cell, index) => {
          const colNum = typeof cell.col === 'number' ? cell.col : parseInt(cell.col, 10);
          // 如果该列只有一个模块，让它占满所有行
          const gridRow = colCounts[colNum] === 1 ? `1 / ${totalRows + 1}` : cell.row;

          if (!modules[cell.module]) {
            return (
              <MissingModuleCard
                key={`missing-${cell.module}-${index}`}
                moduleName={cell.module}
                styles={styles}
                col={cell.col}
                row={cell.row}
                colCounts={colCounts}
                totalRows={totalRows}
                index={index}
              />
            );
          }

          return (
            <div
              key={`${cell.module}-${index}`}
              style={{
                ...styles.cell,
                gridColumn: getColSpan(cell.col),
                gridRow,
                animationDelay: `${index * 60}ms`,
              }}
            >
              {modules[cell.module]}
            </div>
          );
        })}
      </div>
    </div>
  );
}

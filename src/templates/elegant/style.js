// 不用 data-uri SVG 里的 url(#id)，WebKit 在 Übersicht webview 里可能误解析成相对路径请求

import { getDesktopMaxHeight } from '../../core/rendering.js';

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

export function createElegantStyles(config) {
  const accent = config.meta.accent_color || '#9B8B6E';
  const columns = config.layout?.columns || 2;
  const gap = config.layout?.gap || 24;
  const rowCount = getRowCount(config.layout);
  const gridTemplateColumns = columns === 2 ? '55fr 45fr' : `repeat(${columns}, 1fr)`;

  // 不透明「玻璃」：渐变 + 描边 + 阴影模拟 iOS 材质，不用 backdrop-filter（滚动时会闪透明）
  const frameBg = 'linear-gradient(165deg, #FAFAFC 0%, #F4F4F8 52%, #EEEAF3 100%)';
  const cardBg = 'linear-gradient(180deg, #FFFFFF 0%, #F8F8FA 100%)';

  return {
    frame: {
      position: 'relative',
      width: '100%',
      maxHeight: getDesktopMaxHeight(),
      display: 'flex',
      flexDirection: 'column',
      gap: '28px',
      padding: '32px 36px 40px',
      boxSizing: 'border-box',
      borderRadius: '28px',
      animation: 'deskboardFrameIn 560ms cubic-bezier(0.2, 0.8, 0.2, 1) both',
      background: frameBg,
      border: '1px solid rgba(255, 255, 255, 0.95)',
      boxShadow: '0 28px 72px rgba(15, 15, 35, 0.14), 0 8px 24px rgba(15, 15, 35, 0.06), inset 0 1px 0 rgba(255, 255, 255, 1), inset 0 0 0 1px rgba(0, 0, 0, 0.04)',
      color: '#1C1C1E',
      fontFamily: '"PingFang SC", "SF Pro Text", -apple-system, sans-serif',
    },
    dateBadge: {
      position: 'absolute',
      top: '80px',
      right: '32px',
      zIndex: 2,
      fontSize: '12px',
      fontWeight: 400,
      lineHeight: 1,
      color: '#8E8E93',
      letterSpacing: '0.05em',
      whiteSpace: 'nowrap',
      background: 'rgba(242, 237, 228, 0.95)',
      padding: '4px 8px',
      borderRadius: '6px',
      fontVariantNumeric: 'tabular-nums',
    },
    banner: {
      flex: '0 0 auto',
      position: 'relative',
      zIndex: 1,
      display: 'flex',
      alignItems: 'flex-end',
      justifyContent: 'space-between',
      gap: '24px',
      overflow: 'hidden',
      minWidth: 0,
    },
    bannerLeft: {
      display: 'flex',
      flexDirection: 'column',
      gap: '8px',
      minWidth: 0,
    },
    bannerTitle: {
      margin: 0,
      fontSize: '44px',
      lineHeight: 1.08,
      fontWeight: 600,
      fontFamily: '"PingFang SC", "SF Pro Display", -apple-system, sans-serif',
      letterSpacing: '-0.03em',
      color: '#1C1C1E',
    },
    bannerMotto: {
      fontSize: '15px',
      fontWeight: 400,
      lineHeight: 1.5,
      color: '#636366',
      maxWidth: '100%',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
    },
    bannerRight: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'flex-end',
      gap: '6px',
      minWidth: 0,
      flexShrink: 0,
    },
    progressBarContainer: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'flex-end',
      gap: '4px',
    },
    progressBar: {
      width: '128px',
      height: '4px',
      borderRadius: '4px',
      background: 'rgba(0, 0, 0, 0.06)',
      overflow: 'hidden',
    },
    progressBarFill: {
      height: '100%',
      borderRadius: '2px',
      background: accent,
      transition: 'width 600ms ease',
    },
    progressLabel: {
      fontSize: '12px',
      fontWeight: 500,
      color: '#8E8E93',
      whiteSpace: 'nowrap',
    },
    romanDate: {
      fontSize: '10px',
      fontWeight: 400,
      color: '#B5AC9F',
      letterSpacing: '0.2em',
      opacity: 0.4,
      whiteSpace: 'nowrap',
    },
    grid: {
      flex: '0 0 auto',
      display: 'grid',
      gridTemplateColumns,
      gridTemplateRows: `repeat(${rowCount}, auto)`,
      gridAutoRows: 'auto',
      gap: `${gap}px`,
      alignContent: 'start',
    },
    cell: {
      minHeight: 0,
      minWidth: 0,
      animation: 'deskboardCardIn 480ms cubic-bezier(0.2, 0.8, 0.2, 1) both',
    },
    card: {
      minHeight: 0,
      minWidth: 0,
      border: '1px solid rgba(0, 0, 0, 0.05)',
      borderRadius: '20px',
      padding: '22px 24px',
      boxSizing: 'border-box',
      display: 'flex',
      flexDirection: 'column',
      gap: '14px',
      pointerEvents: 'auto',
      background: cardBg,
      boxShadow: '0 1px 2px rgba(0, 0, 0, 0.03), 0 8px 24px rgba(0, 0, 0, 0.05), inset 0 1px 0 rgba(255, 255, 255, 1)',
    },
    cardReference: {
      // 背景由 card 统一设置，此处不覆盖以保留 glass 质感
    },
    cardAction: {
      // 背景由 card 统一设置，此处不覆盖以保留 glass 质感
    },
    cardHeader: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: '12px',
      flexShrink: 0,
    },
    cardTitleWrap: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      minWidth: 0,
    },
    cardIcon: {
      color: accent,
      fontSize: '14px',
      lineHeight: 1,
    },
    cardTitle: {
      margin: 0,
      fontSize: '20px',
      fontWeight: 600,
      fontFamily: '"PingFang SC", "SF Pro Text", -apple-system, sans-serif',
      color: '#2C2825',
    },
    body: {
      minHeight: 0,
      display: 'flex',
      flexDirection: 'column',
      gap: '12px',
      color: '#2C2825',
      overflowX: 'hidden',
      overflowY: 'visible',
    },
    markdownBlock: {
      margin: 0,
      fontSize: '14.5px',
      fontWeight: 400,
      lineHeight: 1.75,
      fontFamily: '"PingFang SC", "SF Pro Text", -apple-system, sans-serif',
      color: '#2C2825',
      letterSpacing: '0.02em',
    },
    list: {
      margin: 0,
      paddingLeft: '18px',
      display: 'flex',
      flexDirection: 'column',
      gap: '8px',
      color: '#2C2825',
      fontSize: '14.5px',
      fontWeight: 400,
      lineHeight: 1.75,
      fontFamily: '"PingFang SC", "SF Pro Text", -apple-system, sans-serif',
      letterSpacing: '0.02em',
    },
    emptyText: {
      color: '#B5AC9F',
      fontStyle: 'italic',
      fontSize: '0.9em',
    },
    todoGroup: {
      display: 'flex',
      flexDirection: 'column',
      gap: '24px',
      flexShrink: 0,
    },
    todoGroupHeader: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      marginBottom: '12px',
    },
    todoGroupAccentLine: {
      width: '2px',
      height: '12px',
      background: accent,
      borderRadius: '1px',
      opacity: 0.6,
    },
    todoGroupTitle: {
      margin: 0,
      fontSize: '11px',
      fontWeight: 600,
      letterSpacing: '0.12em',
      color: accent,
      textTransform: 'uppercase',
    },
    todoList: {
      margin: 0,
      padding: 0,
      listStyle: 'none',
      display: 'flex',
      flexDirection: 'column',
      gap: '6px',
    },
    todoItem: {
      display: 'flex',
      alignItems: 'baseline',
      gap: '8px',
      fontSize: '14.5px',
      fontWeight: 400,
      lineHeight: 1.6,
      fontFamily: '"PingFang SC", "SF Pro Text", -apple-system, sans-serif',
      color: '#2C2825',
      position: 'relative',
      paddingLeft: '20px',
      cursor: 'default',
      letterSpacing: '0.02em',
    },
    todoLeftLine: {
      position: 'absolute',
      left: '0',
      top: '6px',
      bottom: '6px',
      width: '3px',
      background: 'transparent',
      borderRadius: '3px',
      transition: 'background 200ms ease',
    },
    todoCheck: {
      position: 'absolute',
      left: '0',
      top: '1px',
      fontSize: '12px',
      color: '#8E8E93',
    },
    todoText: {
      color: '#2C2825',
    },
    todoDone: {
      color: '#8E8E93',
      opacity: 0.35,
      textDecoration: 'line-through',
    },
    quoteList: {
      display: 'flex',
      flexDirection: 'column',
      gap: '16px',
    },
    quoteBlock: {
      margin: 0,
      padding: '0 0 0 16px',
      borderLeft: `2px solid ${accent}`,
      display: 'flex',
      flexDirection: 'column',
      gap: '8px',
      opacity: 0.8,
    },
    quoteText: {
      margin: 0,
      fontSize: '14.5px',
      fontWeight: 400,
      lineHeight: 1.75,
      fontFamily: '"PingFang SC", "SF Pro Text", -apple-system, sans-serif',
      color: '#2C2825',
      letterSpacing: '0.02em',
    },
    quoteAuthor: {
      fontSize: '12px',
      fontWeight: 400,
      color: '#8E8E93',
      letterSpacing: '0.05em',
    },
    errorCard: {
      padding: '18px 20px',
      background: '#FEE2E2',
      color: '#991B1B',
      borderRadius: '12px',
      fontFamily: '"PingFang SC", "SF Pro Text", -apple-system, sans-serif',
      lineHeight: 1.6,
      whiteSpace: 'pre-wrap',
      boxShadow: '0 1px 2px rgba(120, 100, 80, 0.04)',
    },
  };
}

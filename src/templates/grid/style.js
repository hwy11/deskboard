function resolveTheme(meta = {}) {
  if (meta.theme === 'dark') {
    return {
      background: 'rgba(22, 23, 24, 0.78)',
      panel: 'rgba(44, 46, 48, 0.58)',
      panelAction: 'rgba(58, 60, 62, 0.66)',
      shell: 'rgba(28, 29, 30, 0.68)',
      border: 'rgba(255, 255, 255, 0.13)',
      text: '#F5F1E8',
      muted: '#C0B7AA',
      track: 'rgba(255, 255, 255, 0.06)',
      shadow: '0 1px 2px rgba(0, 0, 0, 0.24), 0 8px 24px rgba(0, 0, 0, 0.24)',
      shellShadow: '0 1px 2px rgba(0, 0, 0, 0.16), 0 24px 70px rgba(0, 0, 0, 0.22)',
    };
  }

  return {
    background: 'rgba(238, 234, 225, 0.72)',
    panel: 'rgba(255, 252, 245, 0.52)',
    panelAction: 'rgba(255, 255, 250, 0.68)',
    shell: 'rgba(244, 239, 229, 0.66)',
    border: 'rgba(67, 58, 44, 0.13)',
    text: '#2E261D',
    muted: '#6B5B4A',
    track: 'rgba(67, 58, 44, 0.055)',
    shadow: '0 1px 2px rgba(66, 48, 26, 0.08), 0 8px 24px rgba(66, 48, 26, 0.12)',
    shellShadow: '0 1px 2px rgba(66, 48, 26, 0.08), 0 18px 60px rgba(66, 48, 26, 0.16)',
  };
}

const noiseTexture =
  'url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%27120%27 height=%27120%27 viewBox=%270 0 120 120%27%3E%3Cfilter id=%27n%27%3E%3CfeTurbulence type=%27fractalNoise%27 baseFrequency=%270.85%27 numOctaves=%273%27 stitchTiles=%27stitch%27/%3E%3C/filter%3E%3Crect width=%27120%27 height=%27120%27 filter=%27url(%23n)%27 opacity=%270.16%27/%3E%3C/svg%3E")';

function parseGridLine(value) {
  if (typeof value === 'number') {
    return value;
  }

  const matches = `${value}`.match(/\d+/g);
  if (!matches) {
    return 1;
  }

  return Math.max(...matches.map((match) => Number.parseInt(match, 10)));
}

function getRowCount(layout) {
  if (!layout || !Array.isArray(layout.cells)) {
    return 1;
  }
  return Math.max(
    1,
    ...layout.cells.map((cell) => parseGridLine(cell.row)),
  );
}

export function createGridStyles(config) {
  const theme = resolveTheme(config.meta);
  const accent = config.meta.accent_color || '#D4A574';
  const fontFamily = config.meta.font || 'SF Pro Display';
  const rowCount = getRowCount(config.layout);

  return {
    frame: {
      position: 'relative',
      width: '100%',
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      gap: '20px',
      padding: '30px',
      boxSizing: 'border-box',
      overflow: 'hidden',
      animation: 'deskboardFrameIn 560ms cubic-bezier(0.2, 0.8, 0.2, 1) both',
      backgroundColor: theme.shell,
      backgroundImage: `
        linear-gradient(135deg, rgba(255,255,255,0.28), rgba(255,255,255,0.04) 48%, rgba(0,0,0,0.035)),
        ${noiseTexture}
      `,
      backgroundBlendMode: 'soft-light, overlay',
      border: `1px solid ${theme.border}`,
      borderRadius: '30px',
      boxShadow: theme.shellShadow,
      backdropFilter: 'blur(26px) saturate(1.08)',
      color: theme.text,
      fontFamily,
    },
    noiseLayer: {
      position: 'absolute',
      inset: 0,
      pointerEvents: 'none',
      opacity: 0.16,
      backgroundImage: noiseTexture,
      mixBlendMode: 'multiply',
    },
    dateBadge: {
      position: 'absolute',
      top: '14px',
      right: '22px',
      zIndex: 2,
      fontSize: '11px',
      fontWeight: 400,
      lineHeight: 1,
      color: theme.muted,
      opacity: 0.62,
      letterSpacing: 0,
      whiteSpace: 'nowrap',
    },
    banner: {
      maxHeight: '80px',
      flex: '0 0 auto',
      position: 'relative',
      zIndex: 1,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      gap: '8px',
      overflow: 'hidden',
      paddingBottom: '10px',
      boxSizing: 'border-box',
      borderBottom: `1px solid ${theme.border}`,
    },
    bannerHeader: {
      display: 'flex',
      alignItems: 'baseline',
      justifyContent: 'space-between',
      gap: '18px',
      minWidth: 0,
    },
    bannerTitle: {
      margin: 0,
      fontSize: '32px',
      lineHeight: 1,
      letterSpacing: 0,
      fontWeight: 650,
      whiteSpace: 'nowrap',
    },
    bannerSubtitle: {
      paddingRight: '170px',
      fontSize: '11px',
      fontWeight: 400,
      color: theme.muted,
      opacity: 0.6,
      letterSpacing: 0,
      textTransform: 'uppercase',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
    },
    bannerMotto: {
      fontSize: '13px',
      fontWeight: 400,
      lineHeight: 1.35,
      color: theme.text,
      opacity: 0.8,
      maxWidth: '100%',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
    },
    grid: {
      flex: 1,
      position: 'relative',
      zIndex: 1,
      display: 'grid',
      gridTemplateColumns: `repeat(${config.layout.columns}, minmax(0, 1fr))`,
      gridTemplateRows: `repeat(${rowCount}, minmax(0, 1fr))`,
      gridAutoRows: 'minmax(0, 1fr)',
      gap: `${config.layout.gap}px`,
      minHeight: 0,
      minWidth: 0,
      overflow: 'hidden',
    },
    cell: {
      minHeight: 0,
      minWidth: 0,
      overflow: 'hidden',
      opacity: 0,
      transform: 'translateY(8px)',
      animation: 'deskboardCardIn 520ms cubic-bezier(0.2, 0.8, 0.2, 1) both',
    },
    card: {
      height: '100%',
      minHeight: 0,
      minWidth: 0,
      border: `1px solid ${theme.border}`,
      borderRadius: '18px',
      padding: '16px 18px',
      boxSizing: 'border-box',
      display: 'flex',
      flexDirection: 'column',
      gap: '14px',
      overflow: 'hidden',
      backdropFilter: 'blur(20px) saturate(1.08)',
      boxShadow: theme.shadow,
    },
    cardReference: {
      background: theme.panel,
    },
    cardAction: {
      background: theme.panelAction,
    },
    cardHeader: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: '12px',
    },
    cardTitleWrap: {
      display: 'flex',
      alignItems: 'center',
      gap: '10px',
      minWidth: 0,
    },
    cardIcon: {
      color: accent,
      fontSize: '13px',
      lineHeight: 1,
    },
    cardTitle: {
      margin: 0,
      fontSize: '16px',
      fontWeight: 600,
      color: theme.text,
      letterSpacing: 0,
    },
    accentRule: {
      width: '44px',
      height: '2px',
      borderRadius: '999px',
      background: accent,
      flexShrink: 0,
    },
    body: {
      flex: 1,
      minHeight: 0,
      display: 'flex',
      flexDirection: 'column',
      gap: '12px',
      color: theme.text,
      overflow: 'hidden',
    },
    markdownBlock: {
      margin: 0,
      fontSize: '13px',
      fontWeight: 400,
      lineHeight: 1.65,
      color: theme.text,
    },
    list: {
      margin: 0,
      paddingLeft: '18px',
      display: 'flex',
      flexDirection: 'column',
      gap: '8px',
      color: theme.text,
      fontSize: '13px',
      fontWeight: 400,
      lineHeight: 1.6,
    },
    emptyText: {
      color: theme.muted,
      opacity: 0.35,
      fontStyle: 'italic',
      fontSize: '0.9em',
    },
    todoGroup: {
      display: 'flex',
      flexDirection: 'column',
      gap: '8px',
      padding: '10px 12px',
      borderRadius: '12px',
      background: theme.track,
    },
    todoGroupTitle: {
      margin: 0,
      fontSize: '11px',
      fontWeight: 400,
      letterSpacing: 0,
      color: theme.muted,
      opacity: 0.6,
      textTransform: 'uppercase',
    },
    todoList: {
      margin: 0,
      padding: 0,
      listStyle: 'none',
      display: 'flex',
      flexDirection: 'column',
      gap: '7px',
    },
    todoItem: {
      display: 'flex',
      alignItems: 'baseline',
      gap: '9px',
      fontSize: '13px',
      fontWeight: 400,
      lineHeight: 1.5,
    },
    todoBullet: {
      color: accent,
      fontSize: '13px',
      lineHeight: 1,
    },
    todoDone: {
      color: theme.muted,
      textDecoration: 'line-through',
    },
    quoteList: {
      display: 'flex',
      flexDirection: 'column',
      gap: '12px',
    },
    quoteBlock: {
      margin: 0,
      padding: '0 0 0 14px',
      borderLeft: `2px solid ${accent}`,
      display: 'flex',
      flexDirection: 'column',
      gap: '7px',
    },
    quoteText: {
      margin: 0,
      fontSize: '13px',
      fontWeight: 400,
      lineHeight: 1.6,
      color: theme.text,
    },
    quoteAuthor: {
      fontSize: '11px',
      fontWeight: 400,
      color: theme.muted,
      opacity: 0.6,
      letterSpacing: 0,
    },
    errorCard: {
      padding: '18px 20px',
      background: 'rgba(120, 27, 27, 0.88)',
      color: '#FFF4EF',
      borderRadius: '18px',
      fontFamily,
      lineHeight: 1.6,
      whiteSpace: 'pre-wrap',
    },
  };
}

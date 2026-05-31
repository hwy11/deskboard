export function pickQuoteItems(moduleConfig, randomFn = Math.random) {
  if (!moduleConfig.random) {
    return moduleConfig.items;
  }

  const index = Math.min(
    moduleConfig.items.length - 1,
    Math.floor(randomFn() * moduleConfig.items.length),
  );

  return [moduleConfig.items[index]];
}

function normalizeTextContent(content) {
  if (Array.isArray(content)) {
    return {
      mode: 'list',
      items: content,
      text: '',
    };
  }

  return {
    mode: 'markdown',
    items: [],
    text: content,
  };
}

export function prepareModuleViewModels(modules) {
  return Object.fromEntries(
    Object.entries(modules).map(([name, moduleConfig]) => {
      if (moduleConfig.type === 'text') {
        const normalized = normalizeTextContent(moduleConfig.content ?? '');
        return [
          name,
          {
            ...moduleConfig,
            kind: 'text',
            tone: 'reference',
            ...normalized,
          },
        ];
      }

      if (moduleConfig.type === 'todo') {
        return [
          name,
          {
            ...moduleConfig,
            kind: 'todo',
            tone: 'action',
          },
        ];
      }

      return [
        name,
        {
          ...moduleConfig,
          kind: 'quote',
          tone: 'reference',
          items: pickQuoteItems(moduleConfig),
        },
      ];
    }),
  );
}

export function getBoardFitMetrics(behavior, screenBounds) {
  const width = behavior.size.width;
  const height = behavior.size.height;
  const maxWidth = screenBounds.width * 0.9;
  const maxHeight = screenBounds.height * 0.9;
  const scale = Math.min(1, maxWidth / width, maxHeight / height);

  return {
    width,
    height,
    scale,
  };
}

// 避开顶部菜单栏和底部 Dock，避免内容被挡住
export const DESKTOP_INSETS = {
  top: 36,
  bottom: 96,
  horizontal: 48,
};

export function getDesktopMaxHeight() {
  const { top, bottom } = DESKTOP_INSETS;
  return `calc(100vh - ${top + bottom}px)`;
}

export function getTodayLabel(date = new Date()) {
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  const daysUntilMonthEnd = lastDay - day;

  return `今天 ${month} 月 ${day} 日 · 距月底 ${daysUntilMonthEnd} 天`;
}

// 桌面常驻：顶部居中；不用 flex:1 撑高，否则在 height:auto 容器里会被压成 0
export function getBoardPlacementStyle(behavior, screenBounds) {
  const fit = screenBounds
    ? getBoardFitMetrics(behavior, screenBounds)
    : { width: behavior.size.width, height: behavior.size.height, scale: 1 };

  return {
    position: 'absolute',
    opacity: behavior.opacity ?? 1,
    top: `${DESKTOP_INSETS.top}px`,
    left: '50%',
    transform: 'translateX(-50%)',
    width: `min(${Math.round(fit.width * fit.scale)}px, calc(100vw - ${DESKTOP_INSETS.horizontal * 2}px))`,
    maxHeight: getDesktopMaxHeight(),
    boxSizing: 'border-box',
    pointerEvents: 'none',
    zIndex: 1,
  };
}

export function getPanelStyle() {
  return {
    position: 'relative',
    width: '100%',
    maxHeight: getDesktopMaxHeight(),
    boxSizing: 'border-box',
    pointerEvents: 'none',
  };
}

// frame 滚动区共用：不用 backdrop-filter，避免 WebKit 滚动时透明层闪烁
export function getScrollSurfaceStyle() {
  return {
    overflow: 'auto',
    WebkitOverflowScrolling: 'touch',
    overscrollBehavior: 'contain',
    pointerEvents: 'auto',
  };
}

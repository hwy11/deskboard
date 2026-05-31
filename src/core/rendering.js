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

export function prepareModuleViewModels(modules, mode = 'desktop') {
  return Object.fromEntries(
    Object.entries(modules).map(([name, moduleConfig]) => {
      if (moduleConfig.type === 'text') {
        // desktop 模式优先用 short（即使为空字符串），否则用 full 或 content
        const rawContent = mode === 'desktop' && moduleConfig.short !== undefined
          ? moduleConfig.short
          : moduleConfig.full || moduleConfig.content;
        const normalized = normalizeTextContent(rawContent);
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

export function getTodayLabel(date = new Date()) {
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  const daysUntilMonthEnd = lastDay - day;

  return `今天 ${month} 月 ${day} 日 · 距月底 ${daysUntilMonthEnd} 天`;
}

export function getBoardPlacementStyle(behavior, screenBounds, mode = 'overlay') {
  const fit = screenBounds
    ? getBoardFitMetrics(behavior, screenBounds)
    : { width: behavior.size.width, height: behavior.size.height, scale: 1 };

  if (mode === 'desktop') {
    return {
      position: 'absolute',
      opacity: behavior.opacity ?? 1,
      top: '60px',
      left: '50%',
      transform: 'translateX(-50%)',
      width: `min(${Math.round(fit.width * fit.scale)}px, calc(100vw - 120px))`,
      height: 'auto',
      boxSizing: 'border-box',
      pointerEvents: 'none',
      zIndex: 1,
    };
  }

  // overlay 外壳：全屏遮罩；滚动放在内层 frame，避免 shell overflow:hidden 裁掉底部
  return {
    position: 'fixed',
    inset: '0',
    opacity: behavior.opacity ?? 1,
    width: '100vw',
    height: '100vh',
    boxSizing: 'border-box',
    pointerEvents: 'auto',
    zIndex: 9999,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    backdropFilter: 'blur(8px)',
    padding: '32px',
  };
}

export function getPanelStyle(mode) {
  if (mode === 'overlay') {
    return {
      position: 'relative',
      width: 'min(1400px, calc(100vw - 64px))',
      height: 'calc(100vh - 64px)',
      maxHeight: 'calc(100vh - 64px)',
      boxSizing: 'border-box',
      pointerEvents: 'auto',
      display: 'flex',
      flexDirection: 'column',
      minHeight: 0,
    };
  }

  return {
    position: 'relative',
    width: '100%',
    boxSizing: 'border-box',
    pointerEvents: 'none',
  };
}

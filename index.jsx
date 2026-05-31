import { React, css } from 'uebersicht';

import { TextBlock } from './src/components/TextBlock.jsx';
import { TodoList } from './src/components/TodoList.jsx';
import { Quote } from './src/components/Quote.jsx';
import { parseConfigDocument } from './src/core/config.js';
import { applyModeEvent, resolveMode } from './src/core/mode.js';
import { ModeChrome } from './src/components/ModeChrome.jsx';
import {
  getBoardPlacementStyle,
  getPanelStyle,
  getTodayLabel,
  prepareModuleViewModels,
} from './src/core/rendering.js';
import { Layout as GridLayout } from './src/templates/grid/layout.jsx';
import { createGridStyles } from './src/templates/grid/style.js';
import { Layout as ElegantLayout } from './src/templates/elegant/layout.jsx';
import { createElegantStyles } from './src/templates/elegant/style.js';

const TEMPLATE_REGISTRY = {
  grid: { Layout: GridLayout, createStyles: createGridStyles },
  elegant: { Layout: ElegantLayout, createStyles: createElegantStyles },
};

export const refreshFrequency = 5000;

export const command = `
CONFIG_PATH="\${DESKBOARD_CONFIG_PATH:-$HOME/Library/Application Support/Übersicht/widgets/deskboard/config.yaml}"
EXAMPLES_DIR="\${DESKBOARD_EXAMPLES_DIR:-$HOME/Library/Application Support/Übersicht/widgets/deskboard/EXAMPLES}"

if [ -f "$CONFIG_PATH" ]; then
  cat "$CONFIG_PATH"
elif [ -f "./config.yaml" ]; then
  cat "./config.yaml"
elif [ -f "$EXAMPLES_DIR/default.yaml" ]; then
  cat "$EXAMPLES_DIR/default.yaml"
else
  printf '__DESKBOARD_CONFIG_MISSING__'
fi
`;

function toRoman(num) {
  const roman = { M: 1000, CM: 900, D: 500, CD: 400, C: 100, XC: 90, L: 50, XL: 40, X: 10, IX: 9, V: 5, IV: 4, I: 1 };
  let result = '';
  for (let key in roman) {
    while (num >= roman[key]) {
      result += key;
      num -= roman[key];
    }
  }
  return result;
}

export const className = css`
  position: fixed;
  inset: 0;
  pointer-events: none;

  @keyframes deskboardFrameIn {
    from {
      opacity: 0;
      transform: translateY(8px);
    }

    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  @keyframes deskboardCardIn {
    from {
      opacity: 0;
      transform: translateY(8px);
    }

    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .deskboard-markdown strong {
    font-weight: 600;
    color: #2C2825;
  }

  .deskboard-markdown em {
    font-style: italic;
    color: #3A3530;
  }

  .deskboard-markdown code {
    font-family: 'SF Mono', 'Fira Code', monospace;
    font-size: 0.9em;
    background: rgba(155, 139, 110, 0.1);
    padding: 0 4px;
    border-radius: 3px;
    color: #7A7269;
  }

  .deskboard-markdown mark {
    background: rgba(155, 139, 110, 0.15);
    padding: 0 4px;
    border-radius: 3px;
  }

  .deskboard-markdown blockquote {
    margin: 0 0 18px 0;
    padding-left: 16px;
    border-left: 2px solid #9B8B6E;
    color: #7A7269;
    font-style: italic;
  }

  .deskboard-markdown blockquote p {
    margin-bottom: 0;
  }

  .deskboard-todo-item:hover .deskboard-todo-line {
    background: #9B8B6E;
  }
`;

export const initialState = {
  config: null,
  error: null,
  renderVersion: 0,
  lastOutput: null,
  mode: 'desktop',
};

function formatConfigError(error) {
  const lineMatch = error.message.match(/line (\d+)/i);
  const line = lineMatch ? lineMatch[1] : null;
  
  let friendly = '⚠ 配置错误';
  if (line) {
    friendly += `：第 ${line} 行`;
  }
  
  const yamlMatch = error.message.match(/YAMLException[\s\S]*?^\s*(.+)/m);
  if (yamlMatch) {
    friendly += `\n${yamlMatch[1].trim()}`;
  } else {
    friendly += `\n${error.message}`;
  }
  
  return friendly;
}

export function updateState(event, previousState = initialState) {
  const modeState = applyModeEvent(event, previousState);
  if (modeState) {
    return modeState;
  }

  const outputChanged = event.output !== previousState.lastOutput;
  const nextRenderVersion = outputChanged
    ? (previousState.renderVersion || 0) + 1
    : previousState.renderVersion || 0;

  try {
    if (event.output === '__DESKBOARD_CONFIG_MISSING__') {
      throw new Error(
        '找不到 config.yaml。请先把本仓库放到 Übersicht widgets 目录，或设置 DESKBOARD_CONFIG_PATH。',
      );
    }

    return {
      config: parseConfigDocument(event.output),
      error: null,
      renderVersion: nextRenderVersion,
      lastOutput: event.output,
      mode: resolveMode(previousState),
    };
  } catch (error) {
    return {
      config: null,
      error: formatConfigError(error),
      renderVersion: nextRenderVersion,
      lastOutput: event.output,
      mode: resolveMode(previousState),
    };
  }
}

function renderModule(module, styles) {
  // 不再过滤空内容模块，让各组件自己处理空状态
  switch (module.kind) {
    case 'text':
      return <TextBlock module={module} styles={styles} />;
    case 'todo':
      return <TodoList module={module} styles={styles} />;
    case 'quote':
      return <Quote module={module} styles={styles} />;
    default:
      return null;
  }
}

export function init(dispatch) {
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      dispatch({ type: 'SET_MODE', mode: 'desktop' });
    }
  });
}

function renderBoard(config, renderVersion, mode = 'desktop', dispatch) {

  // 过滤当前模式的模块
  const filteredModules = Object.fromEntries(
    Object.entries(config.modules).filter(([name, moduleConfig]) => {
      const showIn = moduleConfig.show_in || ['desktop', 'overlay'];
      return showIn.includes(mode);
    })
  );

  // 选择当前模式的 layout
  const layoutConfig = config.layout[mode] || config.layout;

  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  const day = today.getDate();
  const lastDayOfMonth = new Date(year, month + 1, 0).getDate();
  const daysUntilMonthEnd = lastDayOfMonth - day;
  const monthProgress = (day / lastDayOfMonth) * 100;

  const monthAbbrs = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const monthAbbr = monthAbbrs[month];
  const romanYear = toRoman(year);
  const monthNames = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'];
  const autoTitle = `${year} 年 ${monthNames[month]} 月`;

  const configWithRuntimeMeta = {
    ...config,
    layout: layoutConfig,
    modules: filteredModules,
    mode,
    todayLabel: getTodayLabel(today),
    toggleMode: dispatch
      ? () => dispatch({ type: 'SET_MODE', mode: mode === 'desktop' ? 'overlay' : 'desktop' })
      : undefined,
    banner: {
      ...config.banner,
      title: config.banner?.title || autoTitle,
      monthProgress,
      daysUntilMonthEnd: daysUntilMonthEnd === 0 ? '今天月底' : `距月底 ${daysUntilMonthEnd} 天`,
      romanDate: `${monthAbbr} · ${romanYear}`,
    },
  };

  const templateConfig = TEMPLATE_REGISTRY[configWithRuntimeMeta.meta.template] || TEMPLATE_REGISTRY.grid;
  const styles = templateConfig.createStyles(configWithRuntimeMeta);
  const moduleViewModels = prepareModuleViewModels(configWithRuntimeMeta.modules, mode);
  
  // 检查 layout 引用的模块是否都存在
  const definedModules = new Set(Object.keys(moduleViewModels));
  const missingModules = configWithRuntimeMeta.layout.cells
    .filter(cell => !definedModules.has(cell.module))
    .map(cell => cell.module);
  
  if (missingModules.length > 0) {
    console.warn('Deskboard: missing modules:', missingModules);
  }
  
  const moduleNodes = Object.fromEntries(
    Object.entries(moduleViewModels).map(([name, module]) => [
      name,
      renderModule(module, styles),
    ]),
  );
  const Template = templateConfig.Layout;

  const screenBounds = {
    width: window.screen?.availWidth || window.innerWidth,
    height: window.screen?.availHeight || window.innerHeight,
  };

  const shellStyle = getBoardPlacementStyle(configWithRuntimeMeta.behavior, screenBounds, mode);

  if (mode === 'overlay') {
    return (
      <div
        key={`deskboard-render-${renderVersion}`}
        style={shellStyle}
        onClick={() => dispatch({ type: 'SET_MODE', mode: 'desktop' })}
      >
        <div
          style={getPanelStyle('overlay')}
          onClick={(event) => event.stopPropagation()}
        >
          <ModeChrome mode={mode} dispatch={dispatch} />
          <Template config={configWithRuntimeMeta} modules={moduleNodes} styles={styles} />
        </div>
      </div>
    );
  }

  return (
    <div
      key={`deskboard-render-${renderVersion}`}
      style={shellStyle}
    >
      <div style={getPanelStyle('desktop')}>
        <ModeChrome mode={mode} dispatch={dispatch} />
        <Template config={configWithRuntimeMeta} modules={moduleNodes} styles={styles} />
      </div>
    </div>
  );
}

function ErrorState({ error }) {
  const styles = createGridStyles({
    meta: {
      theme: 'dark',
      font: 'SF Pro Display',
      accent_color: '#9B8B6E',
    },
    layout: { columns: 1, gap: 0, cells: [] },
  });

  return (
    <div
      style={{
        position: 'absolute',
        left: '50%',
        top: '32px',
        width: 'min(720px, calc(100vw - 64px))',
        transform: 'translateX(-50%)',
      }}
    >
      <div style={styles.errorCard}>{error}</div>
    </div>
  );
}

export function render({ config, error, renderVersion, mode }, dispatch) {
  if (error) {
    return <ErrorState error={error} />;
  }

  if (!config) {
    return null;
  }

  return renderBoard(config, renderVersion, mode || 'desktop', dispatch);
}

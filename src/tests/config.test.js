import { describe, expect, it } from 'vitest';

import { parseConfigDocument } from '../core/config.js';

const validConfig = `
meta:
  template: grid
  theme: light
  font: "SF Pro Display"
  accent_color: "#D4A574"
banner:
  enabled: true
  title: "2026 年 5 月"
  subtitle: "沉淀与输出"
  motto: "把事情做完，比做完美更重要"
layout:
  columns: 2
  gap: 20
  cells:
    - module: fortune
      col: 1
      row: 1
    - module: todos
      col: 2
      row: 1
modules:
  fortune:
    type: text
    title: "本月运势"
    content: "整体平稳"
  todos:
    type: todo
    title: "本月 TODO"
    groups:
      - name: "P0"
        items:
          - text: "完成项目 X 上线"
            done: false
behavior:
  hotkey: "Cmd+Shift+D"
  show_on_desktop: true
  opacity: 0.95
  position: center
  size:
    width: 1400
    height: 900
`;

describe('parseConfigDocument', () => {
  it('parses and validates a phase-one config document', () => {
    const config = parseConfigDocument(validConfig);

    expect(config.meta.template).toBe('grid');
    expect(config.layout.cells).toHaveLength(2);
    expect(config.modules.todos.groups[0].items[0].done).toBe(false);
  });

  it('rejects layouts that reference missing modules', () => {
    const invalidConfig = validConfig.replace('module: todos', 'module: missing');

    expect(() => parseConfigDocument(invalidConfig)).toThrow(
      'Layout references unknown module "missing"',
    );
  });

  it('rejects unsupported module shapes', () => {
    const invalidConfig = validConfig.replace('type: todo', 'type: unsupported');

    expect(() => parseConfigDocument(invalidConfig)).toThrow(
      'Config validation failed',
    );
  });

  it('migrates legacy layout.overlay to a single layout', () => {
    const legacyConfig = `
meta:
  template: grid
layout:
  desktop:
    columns: 4
    gap: 16
    cells:
      - module: fortune
        col: 1
  overlay:
    columns: 2
    gap: 20
    cells:
      - module: fortune
        col: 1
modules:
  fortune:
    type: text
    title: "运势"
    full: "完整正文"
behavior:
  show_on_desktop: true
  opacity: 1
  position: center
  size:
    width: 1200
    height: 800
`;

    const config = parseConfigDocument(legacyConfig);

    expect(config.layout.columns).toBe(2);
    expect(config.modules.fortune.content).toBe('完整正文');
  });
});

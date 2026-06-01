import { describe, expect, it } from 'vitest';

import { parseBoardYaml } from './config';

const validYaml = `
version: 2
board:
  title: "2026 年 6 月"
  accent: "#9B8B6E"
modules:
  - id: fortune
    type: text
    title: "本月运势"
    content: "保持节奏"
    layout_hint:
      size: large
      priority: 1
  - id: todos
    type: todo
    title: "本月 TODO"
    groups:
      - id: math
        name: "数学"
        items:
          - id: math-1000
            text: "数学 1000 题"
  - id: cover
    type: image
    title: "参考图"
    source: "https://example.com/month.png"
    fit: cover
  - id: quote
    type: quote
    title: "指导思想"
    items:
      - text: "长期定价权"
        author: ""
`;

describe('parseBoardYaml', () => {
  it('parses v2 board content with all first-release module types', () => {
    const board = parseBoardYaml(validYaml);

    expect(board.version).toBe(2);
    expect(board.modules.map((module) => module.id)).toEqual(['fortune', 'todos', 'cover', 'quote']);
    expect(board.modules[2]).toMatchObject({ type: 'image', fit: 'cover' });
  });

  it('defaults image fit to contain', () => {
    const board = parseBoardYaml(validYaml.replace('    fit: cover\n', ''));

    expect(board.modules[2]).toMatchObject({ type: 'image', fit: 'contain' });
  });

  it('rejects duplicate module ids', () => {
    expect(() => parseBoardYaml(validYaml.replace('id: quote', 'id: todos'))).toThrow(
      'Duplicate module id "todos"',
    );
  });

  it('requires stable todo item ids', () => {
    expect(() => parseBoardYaml(validYaml.replace('          - id: math-1000\n', '          - '))).toThrow(
      'Todo item in group "math" is missing id',
    );
  });
});

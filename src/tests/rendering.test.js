import { describe, expect, it, vi } from 'vitest';

import {
  getBoardFitMetrics,
  getBoardPlacementStyle,
  getPanelStyle,
  getTodayLabel,
  pickQuoteItems,
  prepareModuleViewModels,
} from '../core/rendering.js';

describe('pickQuoteItems', () => {
  it('returns one random quote when random mode is enabled', () => {
    const random = vi.fn(() => 0.75);

    const picked = pickQuoteItems(
      {
        random: true,
        items: [
          { text: 'A', author: 'One' },
          { text: 'B', author: 'Two' },
          { text: 'C', author: 'Three' },
          { text: 'D', author: 'Four' },
        ],
      },
      random,
    );

    expect(picked).toEqual([{ text: 'D', author: 'Four' }]);
  });

  it('returns all quotes when random mode is disabled', () => {
    const picked = pickQuoteItems({
      random: false,
      items: [{ text: 'A', author: 'One' }],
    });

    expect(picked).toEqual([{ text: 'A', author: 'One' }]);
  });
});

describe('prepareModuleViewModels', () => {
  it('normalizes text, todo, and quote modules for rendering', () => {
    const viewModels = prepareModuleViewModels({
      notes: {
        type: 'text',
        title: '随手记',
        content: ['第一条', '第二条'],
      },
      todos: {
        type: 'todo',
        title: '本月 TODO',
        groups: [
          {
            name: 'P0',
            items: [{ text: 'Ship it', done: true }],
          },
        ],
      },
      quotes: {
        type: 'quote',
        title: '本月语录',
        random: true,
        items: [{ text: 'Done is better than perfect', author: 'Sheryl' }],
      },
    });

    expect(viewModels.notes.kind).toBe('text');
    expect(viewModels.notes.items).toEqual(['第一条', '第二条']);
    expect(viewModels.todos.groups[0].items[0].done).toBe(true);
    expect(viewModels.quotes.items[0].author).toBe('Sheryl');
  });
});

describe('getBoardPlacementStyle', () => {
  it('centers the board using the configured size', () => {
    const style = getBoardPlacementStyle({
      position: 'center',
      opacity: 0.95,
      size: { width: 1400, height: 900 },
    });

    expect(style.position).toBe('fixed');
    expect(style.inset).toBe('0');
    expect(style.zIndex).toBe(9999);
    expect(style.backgroundColor).toBe('rgba(0, 0, 0, 0.4)');
    expect(style.display).toBe('flex');
    expect(style.pointerEvents).toBe('auto');
  });

  it('positions the board at top for desktop mode', () => {
    const style = getBoardPlacementStyle({
      position: 'center',
      opacity: 0.95,
      size: { width: 1400, height: 900 },
    }, null, 'desktop');

    expect(style.top).toBe('60px');
    expect(style.left).toBe('50%');
    expect(style.transform).toBe('translateX(-50%)');
    expect(style.width).toBe('min(1400px, calc(100vw - 120px))');
    expect(style.height).toBe('auto');
    expect(style.boxSizing).toBe('border-box');
  });

  it('scales the board down to 90% of the available screen while preserving ratio', () => {
    const metrics = getBoardFitMetrics(
      {
        size: { width: 1400, height: 900 },
      },
      { width: 1280, height: 720 },
    );

    expect(metrics.width).toBe(1400);
    expect(metrics.height).toBe(900);
    expect(metrics.scale).toBeCloseTo(0.72, 2);

    const style = getBoardPlacementStyle(
      {
        position: 'center',
        opacity: 0.95,
        size: { width: 1400, height: 900 },
      },
      { width: 1280, height: 720 },
    );

    expect(style.width).toBe('100vw');
    expect(style.height).toBe('100vh');
    expect(style.position).toBe('fixed');
    expect(style.zIndex).toBe(9999);

    // desktop 模式
    const desktopStyle = getBoardPlacementStyle(
      {
        position: 'center',
        opacity: 0.95,
        size: { width: 1400, height: 900 },
      },
      { width: 1280, height: 720 },
      'desktop',
    );

    expect(desktopStyle.width).toBe('min(1008px, calc(100vw - 120px))');
    expect(desktopStyle.height).toBe('auto');
    expect(desktopStyle.transform).toBe('translateX(-50%)');
  });

  it('sizes the overlay panel as a flex column for internal scrolling', () => {
    const panel = getPanelStyle('overlay');

    expect(panel.height).toBe('calc(100vh - 64px)');
    expect(panel.display).toBe('flex');
    expect(panel.minHeight).toBe(0);
  });

  it('keeps the board at full size when it fits within 90% of the screen', () => {
    const metrics = getBoardFitMetrics(
      {
        size: { width: 1200, height: 760 },
      },
      { width: 1440, height: 900 },
    );

    expect(metrics.scale).toBe(1);
  });
});

describe('getTodayLabel', () => {
  it('formats the current date and remaining days in the month', () => {
    const label = getTodayLabel(new Date(2026, 4, 26));

    expect(label).toBe('今天 5 月 26 日 · 距月底 5 天');
  });
});

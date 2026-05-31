import { describe, expect, it, vi } from 'vitest';

import { normalizeLayout } from '../core/config.js';
import {
  DESKTOP_INSETS,
  getBoardFitMetrics,
  getBoardPlacementStyle,
  getDesktopMaxHeight,
  getPanelStyle,
  getScrollSurfaceStyle,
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

  it('uses content field for text modules', () => {
    const viewModels = prepareModuleViewModels({
      fortune: {
        type: 'text',
        title: '运势',
        content: '完整正文',
      },
    });

    expect(viewModels.fortune.text).toBe('完整正文');
  });
});

describe('normalizeLayout', () => {
  it('prefers overlay layout when migrating legacy dual layouts', () => {
    const layout = normalizeLayout({
      desktop: { columns: 4, gap: 16, cells: [{ module: 'a', col: 1 }] },
      overlay: { columns: 2, gap: 24, cells: [{ module: 'b', col: 1 }] },
    });

    expect(layout.columns).toBe(2);
    expect(layout.cells[0].module).toBe('b');
  });
});

describe('getBoardPlacementStyle', () => {
  it('anchors the board between menu bar and dock safe areas', () => {
    const style = getBoardPlacementStyle({
      position: 'center',
      opacity: 0.95,
      size: { width: 1400, height: 900 },
    });

    expect(style.position).toBe('absolute');
    expect(style.top).toBe(`${DESKTOP_INSETS.top}px`);
    expect(style.left).toBe('50%');
    expect(style.transform).toBe('translateX(-50%)');
    expect(style.maxHeight).toBe(getDesktopMaxHeight());
    expect(style.pointerEvents).toBe('none');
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

    expect(style.width).toBe(`min(1008px, calc(100vw - ${DESKTOP_INSETS.horizontal * 2}px))`);
    expect(style.transform).toBe('translateX(-50%)');
  });

  it('sizes the panel with dock-aware max height', () => {
    const panel = getPanelStyle();

    expect(panel.maxHeight).toBe(getDesktopMaxHeight());
    expect(panel.width).toBe('100%');
  });

  it('enables momentum scroll on the frame without backdrop blur', () => {
    const scroll = getScrollSurfaceStyle();

    expect(scroll.WebkitOverflowScrolling).toBe('touch');
    expect(scroll.overscrollBehavior).toBe('contain');
    expect(scroll.pointerEvents).toBe('auto');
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

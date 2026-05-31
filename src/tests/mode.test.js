import { describe, expect, it } from 'vitest';

import { applyModeEvent, resolveMode } from '../core/mode.js';

describe('applyModeEvent', () => {
  const baseState = {
    config: { meta: { template: 'grid' } },
    error: null,
    renderVersion: 2,
    lastOutput: 'cached yaml',
    mode: 'desktop',
  };

  it('switches to overlay without touching config cache', () => {
    const next = applyModeEvent({ type: 'SET_MODE', mode: 'overlay' }, baseState);

    expect(next.mode).toBe('overlay');
    expect(next.config).toBe(baseState.config);
    expect(next.lastOutput).toBe(baseState.lastOutput);
    expect(next.renderVersion).toBe(2);
  });

  it('switches back to desktop', () => {
    const next = applyModeEvent(
      { type: 'SET_MODE', mode: 'desktop' },
      { ...baseState, mode: 'overlay' },
    );

    expect(next.mode).toBe('desktop');
  });

  it('ignores unknown events', () => {
    expect(applyModeEvent({ type: 'NOPE' }, baseState)).toBeNull();
    expect(applyModeEvent({ type: 'SET_MODE', mode: 'fullscreen' }, baseState)).toBeNull();
  });
});

describe('resolveMode', () => {
  it('defaults to desktop', () => {
    expect(resolveMode({})).toBe('desktop');
    expect(resolveMode({ mode: 'overlay' })).toBe('overlay');
  });
});

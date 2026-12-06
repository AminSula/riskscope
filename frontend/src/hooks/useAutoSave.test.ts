import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useAutoSave } from './useAutoSave';

describe('useAutoSave', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('does not save the first loaded value', () => {
    const save = vi.fn();
    renderHook(({ v }) => useAutoSave(v, save), { initialProps: { v: { age: 1 } } });
    vi.advanceTimersByTime(1000);
    expect(save).not.toHaveBeenCalled();
  });

  it('saves once, half a second after the last change', () => {
    const save = vi.fn();
    const first = { age: 1 };
    const { rerender } = renderHook(({ v }) => useAutoSave(v, save), { initialProps: { v: first } });
    rerender({ v: { age: 2 } });
    vi.advanceTimersByTime(300);
    const last = { age: 3 };
    rerender({ v: last });
    vi.advanceTimersByTime(499);
    expect(save).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(save).toHaveBeenCalledTimes(1);
    expect(save).toHaveBeenCalledWith(last, first);
  });

  it('saves straight away when the component goes away', () => {
    const save = vi.fn();
    const { rerender, unmount } = renderHook(({ v }) => useAutoSave(v, save), { initialProps: { v: { age: 1 } } });
    rerender({ v: { age: 2 } });
    unmount();
    expect(save).toHaveBeenCalledTimes(1);
  });
});

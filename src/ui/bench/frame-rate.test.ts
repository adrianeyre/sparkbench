import { describe, expect, it } from 'vitest';
import { LOW_FPS_SECONDS, LowFrameRateWatch, lowerQuality } from './frame-rate';

describe('low frame rate suggestion (#113)', () => {
  it('suggests lowering quality only when the frame rate stays low', () => {
    const watch = new LowFrameRateWatch();
    expect(watch.update(20, 0)).toBe(false);
    expect(watch.update(20, LOW_FPS_SECONDS - 0.5)).toBe(false);
    expect(watch.update(20, LOW_FPS_SECONDS)).toBe(true);
  });

  it('a moment of smooth frames starts the wait again', () => {
    const watch = new LowFrameRateWatch();
    watch.update(20, 0);
    watch.update(60, 3);
    expect(watch.update(20, 6)).toBe(false);
    expect(watch.update(20, 6 + LOW_FPS_SECONDS)).toBe(true);
  });

  it('steps down one level at a time and stops at low', () => {
    expect(lowerQuality('high')).toBe('medium');
    expect(lowerQuality('medium')).toBe('low');
    expect(lowerQuality('low')).toBeNull();
  });
});

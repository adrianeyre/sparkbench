import { describe, expect, it } from 'vitest';
import type { DigitalMessage } from '../../sim/digital';
import { busAudio } from './sounding';

describe('I2S audio from Run messages (#270)', () => {
  it('picks out the samples amplifiers played, in order', () => {
    const messages: DigitalMessage[] = [
      { type: 'serial', text: 'hi', time: 0, component: 'mcu' },
      { type: 'audio', rate: 16_000, samples: [0.1, 0.2], time: 0.1, component: 'amp' },
      { type: 'audio', rate: 16_000, samples: [0.3], time: 0.2, component: 'amp' },
    ];
    expect(busAudio(messages)).toEqual([
      { component: 'amp', rate: 16_000, samples: [0.1, 0.2] },
      { component: 'amp', rate: 16_000, samples: [0.3] },
    ]);
  });
});

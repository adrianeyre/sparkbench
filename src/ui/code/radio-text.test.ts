import { describe, expect, it } from 'vitest';
import { radioBytes, radioPhoneLines } from './radio-text';

describe('radio text (#223)', () => {
  it('shows bytes in hex, with printable text after them', () => {
    expect(radioBytes([1, 0])).toBe('01 00');
    expect(radioBytes([104, 105])).toBe('68 69 “hi”');
    expect(radioBytes(new Array<number>(20).fill(0))).toMatch(/ …$/);
  });

  it('keeps only the text to and from the pretend phone', () => {
    const lines = radioPhoneLines([
      { id: 1, time: 0, link: 'bluetooth', from: 'H1', to: ['phone'], bytes: [104, 105] },
      { id: 2, time: 0, link: 'bluetooth', from: 'phone', to: ['H1'], bytes: [111, 107] },
      { id: 3, time: 0, link: 'bluetooth', from: 'H1', to: ['H2'], bytes: [120] },
      { id: 4, time: 0, link: 'nrf24', from: 'R1', to: ['R2'], bytes: [1] },
    ]);
    expect(lines).toEqual([
      { id: 1, fromPhone: false, text: 'hi' },
      { id: 2, fromPhone: true, text: 'ok' },
    ]);
  });
});

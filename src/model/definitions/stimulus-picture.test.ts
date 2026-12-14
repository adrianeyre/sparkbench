import { describe, expect, it } from 'vitest';
import {
  BYTES_PER_PIXEL,
  isPictureValue,
  PICTURES,
  pictureIndex,
  pictureStimulus,
  renderPicture,
} from './stimulus-picture';
import { stimulusValueProblem } from './stimulus-colour';

/** The picture Stimulus (#279, ADR-0114). */

const mean = (frame: Uint8Array) => frame.reduce((a, b) => a + b, 0) / frame.length;

describe('the picture Stimulus (ADR-0114)', () => {
  it('keeps each picture at its index: the list only grows', () => {
    expect(PICTURES.map((p) => p.id)).toEqual([
      'wall',
      'face',
      'person',
      'redBall',
      'sunset',
      'night',
      'colourBars',
    ]);
    expect(pictureIndex('night')).toBe(5);
  });

  it('a value is a whole-number index of a picture', () => {
    expect(isPictureValue(0)).toBe(true);
    expect(isPictureValue(PICTURES.length - 1)).toBe(true);
    expect(isPictureValue(PICTURES.length)).toBe(false);
    expect(isPictureValue(1.5)).toBe(false);
    expect(isPictureValue('wall')).toBe(false);
    expect(stimulusValueProblem({ type: 'picture', default: 0 }, 99)).not.toBeNull();
    expect(stimulusValueProblem({ type: 'picture', default: 0 }, 2)).toBeNull();
  });

  it('renders a frame of the right size in each format', () => {
    for (const format of ['grayscale', 'rgb565', 'rgb888'] as const) {
      const frame = renderPicture(0, 32, 24, format);
      expect(frame.length).toBe(32 * 24 * BYTES_PER_PIXEL[format]);
    }
  });

  it('the night picture is dark and the wall bright', () => {
    expect(mean(renderPicture(pictureIndex('night'), 48, 48, 'grayscale'))).toBeLessThan(40);
    expect(mean(renderPicture(pictureIndex('wall'), 48, 48, 'grayscale'))).toBeGreaterThan(150);
  });

  it('the red ball is red in the middle in RGB565, big-endian', () => {
    const frame = renderPicture(pictureIndex('redBall'), 9, 9, 'rgb565');
    const middle = (4 * 9 + 4) * 2;
    const value = (frame[middle]! << 8) | frame[middle + 1]!;
    const red = value >> 11;
    const green = (value >> 5) & 0x3f;
    expect(red).toBeGreaterThan(20);
    expect(green).toBeLessThan(20);
  });

  it('reads a digital block’s Stimuli, falling back to its default', () => {
    expect(pictureStimulus({ picture: 5 }).id).toBe('night');
    expect(pictureStimulus({}).id).toBe('wall');
    expect(pictureStimulus({ picture: true }).index).toBe(0);
  });
});

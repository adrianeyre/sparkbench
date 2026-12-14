import { describe, expect, it } from 'vitest';
import type { Circuit } from '../../model';
import { hoverLabel } from './hover-label';

const circuit = {
  boards: [{ id: 'bb', kind: 'breadboard', position: { x: 0, y: 0, z: 0 }, rotation: 0 }],
  components: [
    {
      id: 'r1',
      definitionId: 'resistor',
      placement: { type: 'board', boardId: 'bb', pins: {} },
      rotation: 0,
      settings: {},
    },
    {
      id: 'led',
      definitionId: 'led',
      label: 'Status light',
      placement: { type: 'board', boardId: 'bb', pins: {} },
      rotation: 0,
      settings: {},
    },
  ],
  wires: [
    {
      id: 'w1',
      from: { type: 'hole', boardId: 'bb', holeId: 'a1' },
      to: { type: 'pin', componentId: 'r1', pinId: '1' },
      bendPoints: [],
      colour: '#d62828',
    },
  ],
} as unknown as Circuit;

describe('Bench hover names (ADR-0053)', () => {
  it('names a Component by its kind, or by its own label', () => {
    expect(hoverLabel(circuit, { type: 'component', id: 'r1' })).toBe('Resistor');
    expect(hoverLabel(circuit, { type: 'component', id: 'led' })).toBe('Status light');
  });

  it('names a Wire by its number and ends, as the Components list does', () => {
    expect(hoverLabel(circuit, { type: 'wire', id: 'w1' })).toBe('Wire 1: a1 to Resistor');
  });

  it('names a Board, and nothing once a thing has gone', () => {
    expect(hoverLabel(circuit, { type: 'board', id: 'bb' })).toBe('Breadboard');
    expect(hoverLabel(circuit, { type: 'component', id: 'gone' })).toBeNull();
  });
});

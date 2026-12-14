import { describe, expect, it } from 'vitest';
import { builtInDefinitions as definitions } from './definitions';
import {
  codePinName,
  pinCallouts,
  placeLabels,
  rectsOverlap,
  schematicNetLabels,
  type LabelRequest,
} from './pin-callouts';
import { layoutSchematic } from './schematic/layout';
import { breadboardAt, circuit, hole, onBench, onBoard, pin, wire } from './testing/builders';

const profile = (id: string) => {
  const board = definitions.component(id)?.board;
  if (!board) throw new Error(`${id} is not a board`);
  return board;
};

describe('codePinName: a board Pin named as a Program names it (#252)', () => {
  it.each([
    ['microcontroller', 'D7', 'D7'],
    ['microcontroller', 'A0', 'A0'],
    ['uno-board', 'D7', 'D7'],
    ['uno-board', 'A0', 'A0'],
    ['mega-board', 'D22', 'D22'],
    ['esp32-board', 'D5', 'GPIO 5'],
    ['esp32-board', 'VP', 'GPIO 36'],
    ['pico-board', 'GP15', 'GP15'],
    ['pi-board', 'GPIO17', 'GPIO17'],
    ['nodemcu-board', 'D5', 'D5'],
    ['nodemcu-board', 'A0', 'A0'],
    ['blue-pill-board', 'PA0', 'PA0'],
  ])('%s Pin %s is %s', (board, pinId, name) => {
    expect(codePinName(profile(board), pinId)).toBe(name);
  });

  it('gives no name for power, ground or an internal Node', () => {
    expect(codePinName(profile('microcontroller'), 'GND')).toBeNull();
    expect(codePinName(profile('uno-board'), '5V')).toBeNull();
    expect(codePinName(profile('esp32-board'), '3V3')).toBeNull();
    expect(codePinName(profile('pico-board'), '#GP25')).toBeNull();
  });
});

describe('pinCallouts: board Pins and the Component Pins on their Net (#252)', () => {
  it('follows Wires straight to a Pin and through breadboard strips', () => {
    // A Nano on the breadboard (D13 in d10) and an Uno on the Bench.
    const c = circuit({
      boards: [breadboardAt()],
      components: [
        onBoard('nano', 'microcontroller', { D13: 'd10', GND: 'd23' }),
        onBoard('r1', 'resistor', { 1: 'e30', 2: 'e34' }),
        onBench('uno', 'uno-board'),
        onBench('us', 'ultrasonic-sensor'),
      ],
      wires: [
        wire('w1', hole('a10'), hole('a30')),
        wire('w2', pin('uno', 'D7'), pin('us', 'trig')),
        wire('w3', pin('uno', 'D8'), pin('us', 'echo')),
        // Ground is not named in code: no callout.
        wire('w4', pin('uno', 'GND'), pin('us', 'gnd')),
      ],
    });
    const callouts = pinCallouts(c, definitions);
    expect(callouts.map((x) => [x.codeName, x.target.componentId, x.target.pinId])).toEqual([
      ['D13', 'r1', '1'],
      ['D7', 'us', 'trig'],
      ['D8', 'us', 'echo'],
    ]);
    expect(callouts[1]!.target.definitionId).toBe('ultrasonic-sensor');
    // Same Net id as the netlist's.
    expect(new Set(callouts.map((x) => x.netId)).size).toBe(3);
  });

  it('names ESP32 Pins by GPIO number and gives nothing for an unwired board', () => {
    const c = circuit({
      components: [onBench('esp', 'esp32-board'), onBench('us', 'ultrasonic-sensor')],
      wires: [wire('w1', pin('esp', 'D5'), pin('us', 'trig'))],
    });
    expect(pinCallouts(c, definitions).map((x) => x.codeName)).toEqual(['GPIO 5']);
    expect(
      pinCallouts(circuit({ components: [onBench('esp', 'esp32-board')] }), definitions),
    ).toEqual([]);
  });

  it('gives one callout for a Wire between two boards', () => {
    const c = circuit({
      components: [onBench('a', 'uno-board'), onBench('b', 'uno-board')],
      wires: [wire('w1', pin('a', 'D1'), pin('b', 'D0'))],
    });
    const callouts = pinCallouts(c, definitions);
    expect(callouts).toHaveLength(1);
    expect(callouts[0]!.board).toEqual({ componentId: 'a', pinId: 'D1' });
  });

  it('is the same whatever order the Circuit lists things in', () => {
    const parts = {
      components: [
        onBench('uno', 'uno-board'),
        onBench('us', 'ultrasonic-sensor'),
        onBench('led', 'led'),
      ],
      wires: [
        wire('w1', pin('uno', 'D7'), pin('us', 'trig')),
        wire('w2', pin('uno', 'D3'), pin('led', 'anode')),
      ],
    };
    const a = pinCallouts(circuit(parts), definitions);
    const b = pinCallouts(
      circuit({ components: [...parts.components].reverse(), wires: [...parts.wires].reverse() }),
      definitions,
    );
    expect(b).toEqual(a);
  });
});

describe('placeLabels: no two labels overlap (#252)', () => {
  const box = (id: string, x: number, y: number, width = 60, height = 20): LabelRequest => ({
    id,
    anchor: { x, y },
    width,
    height,
  });
  const rects = (labels: readonly LabelRequest[]) => {
    const placed = placeLabels(labels);
    return placed.map((p, i) => ({
      x: p.x,
      y: p.y,
      width: labels[i]!.width,
      height: labels[i]!.height,
    }));
  };
  const noOverlaps = (rs: ReturnType<typeof rects>) => {
    for (let i = 0; i < rs.length; i += 1)
      for (let j = i + 1; j < rs.length; j += 1) expect(rectsOverlap(rs[i]!, rs[j]!)).toBe(false);
  };

  it('puts a lone label just above its anchor, centred', () => {
    expect(placeLabels([box('a', 100, 100)], { gap: 10 })).toEqual([{ id: 'a', x: 70, y: 70 }]);
  });

  it('spreads labels that share one anchor so none overlap', () => {
    const labels = Array.from({ length: 12 }, (_, i) => box(`l${i}`, 200, 200));
    noOverlaps(rects(labels));
  });

  it('separates labels with close anchors in a row', () => {
    const labels = Array.from({ length: 8 }, (_, i) => box(`l${i}`, 100 + i * 7, 100 + (i % 2)));
    noOverlaps(rects(labels));
  });

  it('is deterministic and keeps the input order', () => {
    const labels = [box('b', 50, 50), box('a', 50, 50), box('c', 300, 10)];
    const first = placeLabels(labels);
    expect(first.map((p) => p.id)).toEqual(['b', 'a', 'c']);
    expect(placeLabels([...labels].reverse())).toEqual([...first].reverse());
  });

  it('keeps labels inside the bounds when there is room', () => {
    const bounds = { x: 0, y: 0, width: 400, height: 300 };
    // Above would leave the top edge, so it goes below.
    const [p] = placeLabels([box('a', 100, 5)], { bounds, gap: 10 });
    expect(p!.y).toBeGreaterThanOrEqual(0);
  });
});

describe('schematicNetLabels: callouts as net labels in the Schematic (#252)', () => {
  it('labels the Net between a board Pin and a Component Pin with its code name', () => {
    const c = circuit({
      components: [onBench('uno', 'uno-board'), onBench('us', 'ultrasonic-sensor')],
      wires: [wire('w1', pin('uno', 'D7'), pin('us', 'trig'))],
    });
    const callouts = pinCallouts(c, definitions);
    const layout = layoutSchematic(c, definitions);
    const labels = schematicNetLabels(layout, callouts);
    expect(labels).toHaveLength(1);
    expect(labels[0]!.text).toBe('D7');
    expect(labels[0]!.netId).toBe(callouts[0]!.netId);
    const net = layout.nets.find((n) => n.id === labels[0]!.netId)!;
    const xs = net.segments.flatMap((s) => [s.from.x, s.to.x]);
    expect(labels[0]!.x).toBeGreaterThanOrEqual(Math.min(...xs));
    expect(labels[0]!.x).toBeLessThanOrEqual(Math.max(...xs));
    expect(schematicNetLabels(layout, [])).toEqual([]);
  });
});

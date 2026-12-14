import { describe, expect, it } from 'vitest';
import type { ComponentDefinition, PrimitiveDefinition } from './types';
import { PRIMITIVE_KINDS } from './types';
import { validateComponentDefinition } from './validate';
import { evaluateParam } from './params';
import { Definitions, definitions } from './index';
import {
  battery,
  isElectrolytic,
  led,
  LED_SATURATION_CURRENT,
  phase1Components,
  WIPER_END,
  potentiometer,
  resistor,
} from './components';
import { E12_RESISTANCES, resistorColourBands } from './e12';
import { builtInComponents, builtInComponents as allComponents } from './builtins';

const base: ComponentDefinition = {
  id: 'test',
  nameKey: 'x',
  descriptionKey: 'x',
  category: 'passive',
  group: 'passives',
  geometry: { kind: 'test' },
  pins: [
    { id: 'a', name: 'a', nameKey: 'pin.lead1', offset: { x: 0, z: 0 } },
    { id: 'b', name: 'b', nameKey: 'pin.lead2', offset: { x: 1, z: 0 } },
  ],
  settings: { r: { type: 'number', unit: 'Ω', min: 1, max: 10, default: 5 } },
  electrical: [{ id: 'r', kind: 'resistor', terminals: ['a', 'b'], resistance: { setting: 'r' } }],
};

/** A resistor primitive's resistance for the given Settings. */
const resistance = (
  def: ComponentDefinition,
  primitive: PrimitiveDefinition | undefined,
  settings = {},
) => {
  if (primitive?.kind !== 'resistor') throw new Error('not a resistor');
  return evaluateParam(primitive.resistance, def, settings);
};

describe('definition validation (#21)', () => {
  it('accepts a valid definition', () => {
    expect(validateComponentDefinition(base)).toEqual([]);
  });

  it('rejects Pins with duplicate ids', () => {
    const def = { ...base, pins: [base.pins[0]!, { ...base.pins[1]!, id: 'a' }] };
    expect(validateComponentDefinition(def).join()).toMatch(/Duplicate Pin id "a"/);
  });

  it('rejects primitives outside the closed set', () => {
    const def = {
      ...base,
      electrical: [{ id: 'm', kind: 'memristor', terminals: ['a', 'b'] }],
    } as unknown as ComponentDefinition;
    expect(validateComponentDefinition(def).join()).toMatch(/not in the closed primitive set/);
  });

  it('rejects Settings defaults outside their range', () => {
    const def: ComponentDefinition = {
      ...base,
      settings: { r: { type: 'number', unit: 'Ω', min: 1, max: 10, default: 11 } },
    };
    expect(validateComponentDefinition(def).join()).toMatch(/outside 1–10/);
  });

  it('rejects a primitive wired to a Pin the Component does not have', () => {
    const def: ComponentDefinition = {
      ...base,
      electrical: [{ id: 'r', kind: 'resistor', terminals: ['a', 'c'], resistance: 1 }],
    };
    expect(validateComponentDefinition(def).join()).toMatch(/unknown Pin "c"/);
  });

  it('a registry built with validation throws on an invalid definition', () => {
    const bad = { ...base, pins: [base.pins[0]!, base.pins[0]!] };
    expect(() => new Definitions([bad], [], { validate: true })).toThrow(/Invalid definition/);
  });
});

describe('example resistor (#21)', () => {
  it('is a single resistor primitive between its two Pins, valued from its resistance Setting', () => {
    expect(resistor.electrical).toHaveLength(1);
    expect(resistor.electrical[0]).toMatchObject({ kind: 'resistor', terminals: ['1', '2'] });
    expect(resistance(resistor, resistor.electrical[0], { resistance: 4700 })).toBe(4700);
    expect(resistance(resistor, resistor.electrical[0])).toBe(220);
  });
});

describe('Phase 1 Components (#23)', () => {
  it('has the nine Components', () => {
    expect(phase1Components.map((d) => d.id).sort()).toEqual([
      'battery',
      'capacitor',
      'dc-supply',
      'ground',
      'led',
      'potentiometer',
      'push-button',
      'resistor',
      'toggle-switch',
    ]);
  });

  it.each(allComponents.map((d) => [d.id, d] as const))(
    '%s validates and uses only engine primitives',
    (_, def) => {
      expect(validateComponentDefinition(def)).toEqual([]);
      for (const p of def.electrical) expect(PRIMITIVE_KINDS).toContain(p.kind);
    },
  );

  it.each(allComponents.map((d) => [d.id, d] as const))(
    '%s Pins sit on the 2.54 mm grid',
    (_, def) => {
      // #279: a Bench part with no headers (the micro:bit-style board's edge) may use the half grid.
      const grid = def.mount === 'bench' && def.headers === undefined ? 2 : 1;
      for (const pin of def.pins) {
        expect(Number.isInteger(pin.offset.x * grid)).toBe(true);
        expect(Number.isInteger(pin.offset.z * grid)).toBe(true);
      }
    },
  );

  it('every definition is in the app registry', () => {
    for (const def of allComponents) expect(definitions.component(def.id)).toBe(def);
  });

  it('potentiometer at wiper 0.25 with 10 kΩ total gives 2.5 kΩ and 7.5 kΩ', () => {
    const settings = { resistance: 10_000, wiper: 0.25 };
    const [a, b] = potentiometer.electrical;
    expect(a).toMatchObject({ terminals: ['1', 'wiper'] });
    expect(resistance(potentiometer, a, settings)).toBeCloseTo(2500 + WIPER_END);
    expect(b).toMatchObject({ terminals: ['wiper', '2'] });
    expect(resistance(potentiometer, b, settings)).toBeCloseTo(7500 + WIPER_END);
  });

  it('LED saturation current (and so forward voltage) follows its colour', () => {
    const diode = led.electrical[0];
    if (diode?.kind !== 'diode') throw new Error('LED is not a diode');
    expect(evaluateParam(diode.saturationCurrent, led, { colour: 'red' })).toBe(
      LED_SATURATION_CURRENT.red,
    );
    expect(evaluateParam(diode.saturationCurrent, led, { colour: 'blue' })).toBe(
      LED_SATURATION_CURRENT.blue,
    );
  });

  it('battery is a voltage source with 1 Ω internal resistance', () => {
    const source = battery.electrical[0];
    if (source?.kind !== 'voltageSource') throw new Error('not a voltage source');
    expect(evaluateParam(source.voltage, battery, {})).toBe(9);
    expect(source.seriesResistance).toBe(1);
  });

  it('capacitor body depends on capacitance', () => {
    expect(isElectrolytic(1e-4)).toBe(true);
    expect(isElectrolytic(1e-7)).toBe(false);
  });
});

describe('save-format catalogue', () => {
  it('is derived from the full definitions', async () => {
    const { componentDefinitions, boardDefinitions } = await import('./catalogue');
    expect([...componentDefinitions.keys()].sort()).toEqual(
      builtInComponents.map((d) => d.id).sort(),
    );
    expect(componentDefinitions.get('resistor')).toEqual({
      id: 'resistor',
      pins: ['1', '2'],
      settings: resistor.settings,
      program: false,
      languages: [],
      socket: false,
      clips: false,
    });
    expect(componentDefinitions.get('dip-ic-socket')?.socket).toBe(true);
    expect(componentDefinitions.get('crocodile-clip-leads')?.clips).toBe(true);
    expect(componentDefinitions.get('microcontroller')?.program).toBe(true);
    expect(componentDefinitions.get('microcontroller')?.languages).toEqual(['c']);
    expect(componentDefinitions.get('pico-board')?.languages).toEqual(['c', 'python']);
    expect([...boardDefinitions.keys()].slice(0, 5)).toEqual([
      'breadboard',
      'perfboard',
      'stripboard',
      'half-size-breadboard',
      'mini-breadboard',
    ]);
    // The Shields (#267, #280) follow.
    expect([...boardDefinitions.keys()]).toContain('prototyping-shield');
  });
});

describe('resistor colour bands (#23)', () => {
  it.each([
    [220, ['red', 'red', 'brown', 'gold']],
    [4700, ['yellow', 'violet', 'red', 'gold']],
    [1_000_000, ['brown', 'black', 'green', 'gold']],
    [1, ['brown', 'black', 'gold', 'gold']],
    [10, ['brown', 'black', 'black', 'gold']],
    [8.2, ['grey', 'red', 'gold', 'gold']],
    [10_000_000, ['brown', 'black', 'blue', 'gold']],
    [3300, ['orange', 'orange', 'red', 'gold']],
  ])('%d Ω → %j', (ohms, bands) => {
    expect(resistorColourBands(ohms)).toEqual(bands);
  });

  it('every E12 value across all decades has valid bands that round-trip', () => {
    const digit = [
      'black',
      'brown',
      'red',
      'orange',
      'yellow',
      'green',
      'blue',
      'violet',
      'grey',
      'white',
    ];
    const mult: Record<string, number> = { silver: -2, gold: -1 };
    digit.forEach((c, i) => (mult[c] = i));
    expect(E12_RESISTANCES).toHaveLength(85);
    for (const ohms of E12_RESISTANCES) {
      const [a, b, m, t] = resistorColourBands(ohms);
      const value = (digit.indexOf(a) * 10 + digit.indexOf(b)) * 10 ** mult[m]!;
      expect(value).toBeCloseTo(ohms, 6);
      expect(t).toBe('gold');
    }
  });
});

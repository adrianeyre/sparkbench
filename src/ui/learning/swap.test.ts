import { describe, expect, it } from 'vitest';
import type { Circuit } from '../../model/circuit';
import { builtInDefinitions, libraryComponents } from '../../model/definitions';

const LIBRARY = new Set(libraryComponents.map((d) => d.id));
/** Swap options among the original parts; library parts (ADR-0059) are checked on their own. */
const originalOptions = (id: string) =>
  swapOptions(id, builtInDefinitions)
    .map((d) => d.id)
    .filter((option) => !LIBRARY.has(option));
import { swapComponent, swapOptions } from './swap';

const circuit: Circuit = {
  boards: [{ id: 'bb', kind: 'breadboard', position: { x: 0, y: 0, z: 0 }, rotation: 0 }],
  components: [
    {
      id: 'led',
      definitionId: 'led',
      placement: {
        type: 'board',
        boardId: 'bb',
        pins: { anode: { type: 'hole', holeId: 'h14' }, cathode: { type: 'hole', holeId: 'h15' } },
      },
      rotation: 0,
      settings: { colour: 'red' },
    },
  ],
  wires: [],
};

describe('swapping a Lesson part (#57)', () => {
  it('offers only parts that fit the same Holes', () => {
    expect(swapOptions('resistor', builtInDefinitions).map((d) => d.id)).toContain(
      'precision-resistor',
    );
    expect(originalOptions('led')).toEqual([
      'capacitor',
      'ceramic-capacitor',
      'tantalum-capacitor',
      'supercapacitor',
      // Two-Pin sound modules: VCC and GND sit one Hole apart, like an LED's legs.
      'tone-module',
      'music-box',
      'siren-module',
      'alarm-sounder',
      'electric-bell',
      'phone-ringer',
      'metronome-module',
      'noise-module',
      'theremin-module',
      'ir-phototransistor',
      // Two-Pin weather sensors and a bare electret microphone.
      'anemometer',
      'wind-vane',
      'rain-gauge',
      'electret-mic',
      'ne2-neon-lamp',
      'flashing-led',
      // Its two leads sit one Hole apart (#274).
      'watch-crystal',
      // Two-lead actuators (#288): their leads also sit one Hole apart.
      'linear-actuator',
      'peristaltic-pump',
      'solenoid-valve',
      'solenoid-lock',
      'peltier-module',
      'usb-heating-pad',
    ]);
    expect(originalOptions('battery')).toEqual([
      'dc-supply',
      'function-generator',
      'aa-battery',
      'battery-pack-4aa',
      'coin-cell',
      'lipo-battery',
      'usb-supply',
      'battery-snap-9v',
    ]);
    // Axial diodes share the resistor's 10.16 mm footprint; three legs in a row are shared too.
    expect(originalOptions('resistor')).toEqual([
      'diode',
      'zener-diode',
      'reed-switch',
      'fuse',
      'schottky-diode',
      'germanium-diode',
      'rectifier-diode-3a',
      'speaker',
      // Two-Pin panel meters on the same 10.16 mm spacing.
      'panel-voltmeter',
      'panel-ammeter',
      'star-power-led',
      // Its two tags are four Holes apart (#274).
      'tuning-capacitor',
      'db3-diac',
    ]);
    expect(originalOptions('npn-transistor')).toEqual([
      'potentiometer',
      'pnp-transistor',
      'hall-sensor',
      'servo',
      'continuous-servo',
      'regulator-7805',
      'regulator-7809',
      'regulator-3v3',
      'trimmer-potentiometer',
      'slide-potentiometer',
      'bc547-transistor',
      'bc557-transistor',
      '2n2222-transistor',
      'bd139-transistor',
      'darlington-npn',
      'darlington-pnp',
      'slide-switch',
      'pir-sensor',
      'sound-sensor',
      'ir-obstacle-sensor',
      'melody-ic',
      'doorbell-chime',
      'drum-module',
      'sound-effects-module',
      'vco-module',
      'step-sequencer',
      'ir-receiver',
      'ad-keypad',
      'capacitive-soil-sensor',
      'gp2y0a21',
      'sw420',
      // The DS18B20 probe and the LM35 (#238).
      'ds18b20-probe',
      'lm35',
      // Three-Pin sensor and radio modules in a row (#281, #283, #285).
      'pulse-sensor',
      'ask433-transmitter',
      'guva-s12sd',
      'speed-sensor',
      'tds-sensor',
      'turbidity-sensor',
      'max4466-mic',
      'geiger-counter',
      'laser-diode',
      'ky008-laser-module',
      'laser-receiver-module',
      'electromagnet-module',
      // Three legs in a row (#274).
      'ceramic-resonator',
      '2n7000-mosfet',
      'bs170-mosfet',
      'irlz44n-mosfet',
      'irf540n-mosfet',
      'irf9540-mosfet',
      'ao3400-breakout',
      'j201-jfet',
      '2n5457-jfet',
      'c106-scr',
      'bt136-triac',
      '2n2646-ujt',
      'regulator-lm317',
      'regulator-lm337',
      'regulator-7905',
      'regulator-7912',
      'regulator-mcp1700',
      'tl431-reference',
      // Three leads in a row (#288): the brushless motor's phase wires.
      'brushless-motor',
    ]);
  });

  it("keeps the Holes pin for pin, with the new part's default Settings", () => {
    const swapped = swapComponent(circuit, 'led', 'capacitor', builtInDefinitions);
    const [c] = swapped.components;
    expect(c!.definitionId).toBe('capacitor');
    expect(c!.placement).toEqual({
      type: 'board',
      boardId: 'bb',
      pins: {
        positive: { type: 'hole', holeId: 'h14' },
        negative: { type: 'hole', holeId: 'h15' },
      },
    });
    expect(Object.keys(c!.settings)).toEqual(
      Object.keys(builtInDefinitions.component('capacitor')!.settings),
    );
    // The input is left alone.
    expect(circuit.components[0]!.definitionId).toBe('led');
  });
});

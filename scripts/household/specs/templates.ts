/** Household wiring Templates (ADR-0059): between them they use all twenty household Components. */
import type { TemplateSpec } from '../types';
import {
  behindMcb,
  behindRcd,
  consumerUnit,
  corridor,
  doorbell,
  lne,
  LNE,
  mains,
  metered,
  OUTLET,
  onLead,
  part,
  PLUG_PINS,
  plugged,
  primary,
  stairs,
  switchedLamp,
  tank,
} from './parts';
import { GATE } from './gate';

const ON = 0.2;

export const TEMPLATES: TemplateSpec[] = [
  {
    id: 'mains-lamp-and-switch',
    title: 'A lamp and a switch',
    summary: 'A Mains supply lights a 60 W lamp through a one-way wall switch.',
    run: 'Press **Run**, then select the switch and turn it on. The lamp lights. The switch breaks the brown live wire, so the lamp is safe to touch when it is off.',
    circuit: switchedLamp(),
    expect: [
      { play: [{ run: ON }], current: ['lamp/filament', 0, 0.001] },
      {
        play: [{ stimulus: ['switch', 'on', true] }, { run: ON }],
        current: ['lamp/filament', 0.25, 0.27],
      },
    ],
  },
  {
    id: 'stairs-lighting',
    title: 'Stairs lighting',
    summary:
      'Two two-way switches, one at the top of the stairs and one at the bottom, work one lamp.',
    run: 'Press **Run**: the lamp is lit. Select either switch and flip it, and the lamp goes out. Flip the other one and it lights again. Each switch changes the lamp.',
    circuit: stairs(),
    expect: [
      { play: [{ run: ON }], current: ['lamp/filament', 0.25, 0.27] },
      {
        play: [{ stimulus: ['top', 'on', true] }, { run: ON }],
        current: ['lamp/filament', 0, 0.001],
      },
      {
        play: [
          { stimulus: ['top', 'on', true] },
          { stimulus: ['bottom', 'on', true] },
          { run: ON },
        ],
        current: ['lamp/filament', 0.25, 0.27],
      },
    ],
  },
  {
    id: 'corridor-lighting',
    title: 'Corridor lighting',
    summary: 'A two-way, an intermediate and a two-way switch work one lamp from three places.',
    run: 'Press **Run**: the lamp is off. Flip any one of the three switches and it lights. Flip another and it goes out. Each switch changes the lamp, wherever you stand.',
    circuit: corridor(),
    expect: [
      { play: [{ run: ON }], current: ['lamp/filament', 0, 0.001] },
      {
        play: [{ stimulus: ['middle', 'on', true] }, { run: ON }],
        current: ['lamp/filament', 0.25, 0.27],
      },
    ],
  },
  {
    id: 'dimmer-lamp',
    title: 'Dimmer and lamp',
    summary:
      'A dimmer cuts each half of the mains wave short, so a 100 W lamp glows at part power.',
    run: 'Press **Run**: the lamp glows at about half power. Select the dimmer and change its level. Put the oscilloscope across the lamp to see each half wave cut short.',
    circuit: {
      parts: [
        mains(),
        part('dimmer', 'dimmer', { level: 50 }),
        part('lamp', 'lamp-holder', { wattage: 100 }),
      ],
      wires: [
        ['mains.L', 'dimmer.L'],
        ['dimmer.Lout', 'lamp.L'],
        ['lamp.N', 'mains.N'],
      ],
    },
    expect: [{ play: [{ run: 0.3 }], current: ['lamp/filament', 0.26, 0.36] }],
  },
  {
    id: 'timed-stair-light',
    title: 'Timed stair light',
    summary:
      'A timer switch keeps a lamp on for a set time after one press, then turns it off by itself.',
    run: 'Press **Run**, then select the timer switch and press it. The lamp lights and stays on for 5 seconds of simulated time. Then it goes out by itself.',
    circuit: {
      parts: [
        mains(),
        part('timer', 'timer-switch', { time: 5 }),
        part('lamp', 'lamp-holder', { wattage: 60 }),
      ],
      wires: [
        ['mains.L', 'timer.L'],
        ['timer.Lout', 'lamp.L'],
        ['lamp.N', 'mains.N'],
      ],
    },
    expect: [
      {
        play: [
          { run: 0.1 },
          { stimulus: ['timer', 'pressed', true] },
          { run: 0.1 },
          { stimulus: ['timer', 'pressed', false] },
          { run: 1 },
        ],
        current: ['lamp/filament', 0.25, 0.27],
      },
    ],
  },
  {
    id: 'motion-porch-light',
    title: 'Motion porch light',
    summary:
      'A PIR switch turns a porch light on when it sees someone move, and off once they have gone.',
    run: 'Press **Run**, then select the PIR switch and set motion on. The lamp lights. Set motion off: the lamp stays on for 3 more seconds, then goes out.',
    circuit: {
      parts: [
        mains(),
        part('pir', 'pir-switch', { holdTime: 3 }),
        part('lamp', 'lamp-holder', { wattage: 40 }),
      ],
      wires: [
        ['mains.L', 'pir.L'],
        ['pir.Lout', 'lamp.L'],
        ['lamp.N', 'mains.N'],
      ],
    },
    expect: [
      { play: [{ run: ON }], current: ['lamp/filament', 0, 0.001] },
      {
        play: [{ stimulus: ['pir', 'motion', true] }, { run: 0.3 }],
        current: ['lamp/filament', 0.16, 0.18],
      },
    ],
  },
  {
    id: 'plug-and-kettle',
    title: 'Plug and kettle',
    summary: 'A 2 kW kettle on a fused plug in a socket, with live, neutral and earth all wired.',
    run: 'Press **Run**: the kettle draws about 8.6 A through the plug. Its 13 A fuse is fine. Change the fuse to 3 A and Run again, and the fuse blows.',
    circuit: plugged(),
    expect: [{ play: [{ run: ON }], current: ['kettle/element', 8.4, 8.8] }],
  },
  {
    id: 'extension-lead-load',
    title: 'Extension lead load',
    summary:
      'Three appliances share one extension lead, and all their current goes through its one plug.',
    run: 'Press **Run**: the three appliances draw about 10 A between them through the lead. Raise the heater to 3000 W and Run again: now the lead is overloaded.',
    circuit: onLead([
      { power: 800, kind: 'toaster' },
      { power: 1000, kind: 'heater' },
      { power: 500, kind: 'washer' },
    ]),
    expect: [{ play: [{ run: ON }], current: ['lead/cable', 9.5, 10.2] }],
  },
  {
    id: 'mcb-and-heater',
    title: 'MCB and heater',
    summary: 'An MCB guards the wiring to a 2 kW heater and trips if the current gets too high.',
    run: 'Press **Run**: the heater draws about 8.6 A, well under the 16 A rating. Set the heater’s fault to live-to-neutral: the MCB trips at once. Set it back, then press **Reset** on the MCB.',
    circuit: behindMcb(16, [{ power: 2000, kind: 'heater' }]),
    expect: [{ play: [{ run: ON }], current: ['heater/element', 8.4, 8.8] }],
  },
  {
    id: 'rcd-protection',
    title: 'RCD protection',
    summary: 'An RCD switches off a washing machine as soon as current leaks to earth.',
    run: 'Press **Run**, then select the RCD and press its test button. It trips and the washer stops. Press its reset to turn the power back on.',
    circuit: behindRcd(),
    expect: [{ play: [{ run: ON }], current: ['washer/element', 8.4, 8.8] }],
  },
  {
    id: 'consumer-unit-three-circuits',
    title: 'Consumer unit with three circuits',
    summary:
      'A consumer unit feeds a lamp on circuit 1, a socket and kettle on circuit 2 and a cooker on circuit 3.',
    run: 'Press **Run**: all three circuits work. Set the cooker’s fault to live-to-neutral. Only circuit 3’s MCB trips, and the lamp and kettle stay on.',
    circuit: consumerUnit(),
    expect: [
      { play: [{ run: ON }], current: ['lamp/filament', 0.24, 0.27] },
      { play: [{ run: ON }], current: ['cooker/element', 12.5, 13.1] },
    ],
  },
  {
    id: 'electricity-meter',
    title: 'Electricity meter',
    summary: 'An electricity meter counts the energy a 1 kW heater uses, in kilowatt-hours.',
    run: 'Press **Run** and watch the meter count. A 1 kW heater uses 1 kWh, one unit, in an hour of simulated time. Speed time up to see the units add up.',
    circuit: metered(),
    expect: [{ play: [{ run: ON }], current: ['heater/element', 4.2, 4.4] }],
  },
  {
    id: 'step-down-transformer',
    title: 'Step-down transformer',
    summary: 'A transformer turns 230 V into 120 V for a lamp made for 120 V.',
    run: 'Press **Run**: the lamp glows fully. Its 230 and 120 turns give 120 V out for 230 V in. Change the turns and watch the lamp change.',
    circuit: {
      parts: [
        mains(),
        part('transformer', 'transformer', { primaryTurns: 230, secondaryTurns: 120 }),
        part('lamp', 'lamp-holder', { wattage: 60, voltage: '120' }),
      ],
      wires: [...primary, ['transformer.S1', 'lamp.L'], ['transformer.S2', 'lamp.N']],
    },
    expect: [{ play: [{ run: ON }], current: ['lamp/filament', 0.48, 0.51] }],
  },
  {
    id: 'mains-doorbell',
    title: 'Doorbell',
    summary: 'A transformer gives 12 V for a bell push and an electromagnet that strikes the bell.',
    run: 'Press **Run**, then hold the push button on the breadboard. Current flows through the coil, and the electromagnet pulls in its iron striker.',
    circuit: doorbell(),
    expect: [
      { play: [{ run: ON }], current: ['bell/coil', 0, 0.001] },
      {
        play: [{ stimulus: ['button', 'pressed', true] }, { run: 0.3 }],
        current: ['bell/coil', 0.4, 0.55],
      },
    ],
  },
  {
    id: 'fan-speeds',
    title: 'Fan with three speeds',
    summary: 'A switch and a mains fan whose speed control uses more or less of its winding.',
    run: 'Press **Run**, then turn the switch on. The fan spins at speed 3. Change its speed to 1: less current flows and it turns more slowly.',
    circuit: {
      parts: [mains(), part('switch', 'one-way-switch'), part('fan', 'fan-motor', { speed: '3' })],
      wires: [
        ['mains.L', 'switch.COM'],
        ['switch.L1', 'fan.L'],
        ['fan.N', 'mains.N'],
      ],
    },
    expect: [
      {
        play: [{ stimulus: ['switch', 'on', true] }, { run: ON }],
        current: ['fan/winding', 0.6, 0.66],
      },
    ],
  },
  {
    id: 'tank-filler',
    title: 'A tank that fills itself',
    summary:
      'A float switch runs a pump while the water is low and stops it when the tank is full.',
    run: 'Press **Run**: the water is low, so the float switch is closed and the pump runs. Raise the water level above 80%. The float switch opens and the pump stops.',
    circuit: tank(),
    expect: [
      { play: [{ run: ON }], current: ['pump/winding', 0.6, 0.66] },
      {
        play: [{ stimulus: ['float', 'level', 90] }, { run: ON }],
        current: ['pump/winding', 0, 0.001],
      },
    ],
  },
  {
    id: 'socket-ring',
    title: 'Socket from a socket',
    summary:
      'A new socket is wired from an old one, and a heater on a plug works from the new one.',
    run: 'Press **Run**: the heater on the new socket draws about 4.3 A. The new socket gets its live, neutral and earth from the back of the old one.',
    circuit: {
      parts: [
        mains(),
        part('old-socket', 'socket'),
        part('new-socket', 'socket'),
        part('plug', 'plug', { fuse: 5 }),
        part('heater', 'appliance', { power: 1000, kind: 'heater' }),
      ],
      wires: [
        ...lne('mains', LNE, 'old-socket', LNE),
        ...lne('old-socket', LNE, 'new-socket', LNE),
        ...lne('new-socket', OUTLET, 'plug', PLUG_PINS),
        ...lne('plug', LNE, 'heater', LNE),
      ],
    },
    expect: [{ play: [{ run: ON }], current: ['heater/element', 4.2, 4.4] }],
  },
  {
    id: 'gate-limit-stop',
    title: 'A gate that stops at its limit',
    summary:
      'A 9 V motor drives a gate until it presses a limit switch, which stops the motor through a relay.',
    run: 'Press **Run**: the motor turns. Select the limit switch and hold **Press and hold**, as the gate would when it gets there. The relay clicks over and the motor stops.',
    circuit: GATE,
    expect: [
      { play: [{ run: ON }], current: ['motor/armature', 0.01, 10] },
      {
        play: [{ stimulus: ['limit', 'pressed', true] }, { run: ON }],
        current: ['motor/armature', 0, 0.001],
      },
    ],
  },
];

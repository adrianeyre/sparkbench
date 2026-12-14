/**
 * Missions for more household fittings (#291): interlinked smoke alarms, a
 * ceiling rose, a fused spur, a USB wall socket, a contactor, an immersion
 * heater and a shaver socket. Each names its fitting in a Step's check, by
 * definition id. Household Steps have no Ghost hints, so each Step's tip is
 * the hint for its first check, and each Mission ends with the safety note.
 */
import type { Check } from '../../../../src/model/checks/types';
import {
  all,
  brightness,
  current,
  exists,
  MINUS,
  not,
  pin,
  PLUS,
  sameNet,
  temperature,
} from '../../../missions/types';
import type { Action, BenchSpec, Issue, MissionSpec } from '../../types';
import { firstReason, renamedAction, renamedCheck } from '../heat-solar/parts';
import {
  bench as chained,
  type NetBench,
  contactorHeater,
  immersion,
  roseLamp,
  shaverLamp,
  smokeAlarms,
  spur,
  usbLed,
} from './parts';

interface FittingStep {
  readonly id: string;
  readonly text: string;
  readonly add?: readonly string[];
  readonly play?: readonly Action[];
  readonly check: readonly Check[];
}

interface FittingMission extends Omit<MissionSpec, 'steps' | 'issue' | 'circuit'> {
  readonly circuit: NetBench;
  readonly steps: readonly FittingStep[];
}

const ISSUE: Issue = 291;
const SAFETY =
  'This is a simulation. Never work on real mains wiring: it is a job for a qualified electrician.';
const EARTH = pin('mains-supply', 'E');

/** A part's live and neutral terminals on the supply's. */
const fed = (reason: string, kind: string, live = 'L', neutral = 'N') =>
  all([
    exists(reason, kind),
    sameNet(reason, pin(kind, live), PLUS),
    sameNet(reason, pin(kind, neutral), MINUS),
  ]);

const SPECS: FittingMission[] = [
  {
    id: 'interlink-smoke-alarms',
    title: 'Interlinked smoke alarms',
    summary:
      'Fit two mains smoke alarms and link them, so smoke in the hall wakes the whole house.',
    complete: `Both alarms now sound together. The one that senses smoke drives the IC wire, and every alarm on that wire sounds too. ${SAFETY}`,
    circuit: smokeAlarms(),
    steps: [
      {
        id: 'add-hall',
        text: 'Add a **mains smoke alarm** for the hall. Wire its L to the brown live and its N to the blue neutral.',
        add: ['hall'],
        check: [fed('no-hall', 'smoke-alarm')],
      },
      {
        id: 'add-landing',
        text: 'Add a second **smoke alarm** for the landing, on the same live and neutral. Join its **IC** terminal to the hall alarm’s IC. Press **Run**, select the hall alarm and hold **Test button**: both alarms sound.',
        add: ['landing'],
        play: [{ run: 0.2 }, { stimulus: ['hall', 'test', true] }, { run: 0.3 }],
        check: [
          exists('no-landing', 'smoke-alarm', 2),
          brightness('all-quiet', 'smoke-alarm', { min: 0.5 }),
          not('landing-quiet', brightness('landing-quiet', 'smoke-alarm', { max: 0.5 })),
        ],
      },
      {
        id: 'let-go',
        text: 'Let go of **Test button**. Both alarms go quiet, as only the alarm that set itself off drives the IC wire.',
        play: [{ stimulus: ['hall', 'test', false] }, { run: 0.3 }],
        check: [not('still-sounding', brightness('still-sounding', 'smoke-alarm', { min: 0.5 }))],
      },
    ],
    hints: {
      'no-hall': 'Add a smoke alarm. Its L goes to the brown live and its N to the blue neutral.',
      'no-landing': 'Add a second smoke alarm on the same live and neutral.',
      'all-quiet':
        'Neither alarm is sounding. Press **Run**, then select the hall alarm and hold **Test button**.',
      'landing-quiet':
        'Only one alarm is sounding. Join the two alarms’ **IC** terminals with a Wire.',
      'still-sounding': 'An alarm is still sounding. Let go of the hall alarm’s **Test button**.',
    },
    deeper: {
      'battery-backup':
        'Each alarm has a 9 V battery inside. In a power cut the green light goes out, but the alarms still sense smoke and still sound together, as the IC wire runs from the batteries.',
    },
  },
  {
    id: 'wire-a-ceiling-rose',
    title: 'Wire a ceiling rose',
    summary: 'Wire a loop-in ceiling rose, its wall switch and the lamp that hangs from it.',
    complete: `The lamp lights from the switch. The live loops down to the switch and comes back as the switched live; the neutral goes straight to the lamp. ${SAFETY}`,
    circuit: roseLamp(),
    steps: [
      {
        id: 'add-rose',
        text: 'Add a **ceiling rose**. Wire the brown live to its loop terminal L1, the blue neutral to N1 and the green and yellow earth to E1.',
        add: ['rose'],
        check: [
          exists('no-rose', 'ceiling-rose'),
          sameNet('no-rose', pin('ceiling-rose', 'L1'), PLUS),
          sameNet('rose-neutral', pin('ceiling-rose', 'N1'), MINUS),
          sameNet('rose-earth', pin('ceiling-rose', 'E1'), EARTH),
        ],
      },
      {
        id: 'add-switch',
        text: 'Add a **one-way switch**. Wire the rose’s L2 down to the switch’s COM, and the switch’s L1 back up to the rose’s switched live, SL1.',
        add: ['switch'],
        check: [
          sameNet('no-switch', pin('one-way-switch', 'COM'), pin('ceiling-rose', 'L2')),
          sameNet('switch-return', pin('one-way-switch', 'L1'), pin('ceiling-rose', 'SL1')),
        ],
      },
      {
        id: 'add-lamp',
        text: 'Add a **lamp holder**. Its L goes to the rose’s SL2 and its N to N2. Press **Run** and switch on: the lamp lights.',
        add: ['lamp'],
        play: [{ stimulus: ['switch', 'on', true] }, { run: 0.3 }],
        check: [
          sameNet('no-lamp', pin('lamp-holder', 'L'), pin('ceiling-rose', 'SL2')),
          sameNet('lamp-neutral', pin('lamp-holder', 'N'), MINUS),
          current('lamp-dark', 'lamp-holder', { min: 0.2 }),
        ],
      },
    ],
    hints: {
      'no-rose': 'Add a ceiling rose with the brown live on L1.',
      'rose-neutral': 'The blue neutral goes to the rose’s N1.',
      'rose-earth': 'The earth goes to the rose’s E1.',
      'no-switch': 'Add a one-way switch with its COM on the rose’s L2.',
      'switch-return': 'The switch’s L1 must go back to the rose’s SL1: the switched live.',
      'no-lamp': 'Add a lamp holder with its L on the rose’s SL2.',
      'lamp-neutral': 'The lamp’s N goes to the rose’s N2.',
      'lamp-dark':
        'The lamp is dark. Press **Run** and switch on. Is the switch between L2 and SL1?',
    },
    deeper: {
      'loop-in':
        'L3 can carry the live on to the next rose, and N3 the neutral. That is why it is called loop-in: each rose passes the supply along the ceiling to the next.',
    },
  },
  {
    id: 'towel-rail-spur',
    title: 'Fit a fused spur',
    summary: 'Feed a towel rail from a fused spur with a fuse to suit it, then switch it off.',
    complete: `The towel rail runs through its own 3 A fuse, so a fault in its thin flex blows that fuse long before the cable gets hot. ${SAFETY}`,
    circuit: spur(3, 500),
    steps: [
      {
        id: 'add-spur',
        text: 'Add a **fused spur**. Wire the live, neutral and earth to its supply side: L in, N in and E.',
        add: ['spur'],
        check: [
          fed('no-spur', 'fused-spur', 'Lin', 'Nin'),
          sameNet('spur-earth', pin('fused-spur', 'E'), EARTH),
        ],
      },
      {
        id: 'add-rail',
        text: 'Add an **appliance** for the towel rail on the spur’s load side, and set its **Power** to 500 W. Set the spur’s **Fuse** to 3 A, then press **Run**: the rail warms.',
        add: ['rail'],
        play: [{ set: ['rail', 'power', 500] }, { set: ['spur', 'fuse', 3] }, { run: 0.3 }],
        check: [
          sameNet('no-rail', pin('appliance', 'L'), pin('fused-spur', 'Lout')),
          exists('fuse-too-big', 'fused-spur', 1, { fuse: { max: 5 } }),
          current('rail-cold', 'appliance', { min: 1.8 }),
        ],
      },
      {
        id: 'switch-off',
        text: 'Select the spur and untick **Switch on**. The neon goes out and the rail stops.',
        play: [{ stimulus: ['spur', 'on', false] }, { run: 0.3 }],
        check: [current('rail-on', 'appliance', { max: 0.01 })],
      },
    ],
    hints: {
      'no-spur': 'Add a fused spur with the live on L in and the neutral on N in.',
      'spur-earth': 'The earth goes to the spur’s E terminal.',
      'no-rail': 'Add an appliance with its L on the spur’s L out and its N on N out.',
      'fuse-too-big': 'A 500 W rail needs only a 3 A fuse. Set the spur’s **Fuse** to 3 A.',
      'rail-cold': 'The rail is cold. Press **Run**. Is the spur switched on?',
      'rail-on': 'The rail is still on. Select the spur and untick **Switch on**.',
    },
    deeper: {
      'double-pole':
        'The spur’s switch breaks the live and the neutral together. That is called double-pole. With both cut, nothing in the rail is joined to the supply at all.',
    },
  },
  {
    id: 'usb-socket-light',
    title: 'Power from a USB socket',
    summary: 'Fit a socket with USB ports, then light an LED from its 5 V port.',
    complete: `The LED lights from the socket’s 5 V. The small supply inside keeps the port isolated from the mains, so its pins are safe to touch. ${SAFETY}`,
    circuit: usbLed(),
    steps: [
      {
        id: 'add-socket',
        text: 'Add a **USB wall socket**. Wire its L to the brown live and its N to the blue neutral.',
        add: ['socket'],
        check: [fed('no-socket', 'usb-wall-socket')],
      },
      {
        id: 'add-led',
        text: 'Put a 220 Ω **resistor** and a green **LED** on the breadboard. Wire the socket’s 5V to the resistor and its GND to the LED’s short leg. Press **Run**: the LED lights.',
        add: ['resistor', 'led'],
        play: [{ run: 0.5 }],
        check: [current('led-dark', 'led', { min: 0.005 })],
      },
    ],
    hints: {
      'no-socket':
        'Add a USB wall socket with its L on the brown live and its N on the blue neutral.',
      'led-dark':
        'The LED is dark. Is it wired from the socket’s 5V, through the resistor, to its GND? Its long leg must face the resistor.',
    },
    deeper: {
      'how-much':
        'The LED takes about 13 mA. The port can give about 2 A, enough to charge a phone. Its supply is a tiny transformer, a rectifier and a regulator, all inside the socket.',
    },
  },
  {
    id: 'contactor-heater-control',
    title: 'Switch a heater with a contactor',
    summary: 'Use a small switch and a contactor to turn a big 3 kW heater on and off.',
    complete: `The small switch only carries the coil’s few milliamps. The contactor’s main contact carries the heater’s 13 A. ${SAFETY}`,
    circuit: contactorHeater(),
    steps: [
      {
        id: 'add-contactor',
        text: 'Add a **contactor**. Wire the brown live to its main contact 1/L1, and the blue neutral to its coil’s A2.',
        add: ['contactor'],
        check: [
          exists('no-contactor', 'contactor'),
          sameNet('no-contactor', pin('contactor', 'l1'), PLUS),
          sameNet('coil-neutral', pin('contactor', 'A2'), MINUS),
        ],
      },
      {
        id: 'add-heater',
        text: 'Add an **appliance** for the heater, from the contactor’s 2/T1 to the neutral. Set its **Power** to 3000 W and press **Run**: it stays off, as the coil has no power.',
        add: ['heater'],
        play: [{ set: ['heater', 'power', 3000] }, { run: 0.3 }],
        check: [
          sameNet('no-heater', pin('appliance', 'L'), pin('contactor', 't1')),
          current('heater-on', 'appliance', { max: 0.01 }),
        ],
      },
      {
        id: 'add-switch',
        text: 'Add a **one-way switch** from the live to the coil’s A1. Switch it on: the coil pulls in, and the heater runs.',
        add: ['switch'],
        play: [{ stimulus: ['switch', 'on', true] }, { run: 0.5 }],
        check: [
          sameNet('no-switch', pin('one-way-switch', 'L1'), pin('contactor', 'A1')),
          current('heater-off', 'appliance', { min: 12 }),
        ],
      },
    ],
    hints: {
      'no-contactor': 'Add a contactor with the brown live on its 1/L1 terminal.',
      'coil-neutral': 'The coil’s A2 goes to the blue neutral.',
      'no-heater': 'Add an appliance with its L on the contactor’s 2/T1.',
      'heater-on': 'The heater should stay off until the coil has power. Is it wired through 2/T1?',
      'no-switch': 'Add a one-way switch with its L1 on the coil’s A1, and its COM on the live.',
      'heater-off':
        'The heater is off. Switch the switch on. Is the contactor’s **Coil voltage** 230 V?',
    },
    deeper: {
      'wrong-coil':
        'A 24 V coil on 230 V takes ten times its current and burns out. A 230 V coil on 24 V never pulls in. Always match the coil to the control circuit.',
    },
  },
  {
    id: 'immersion-hot-water',
    title: 'Heat the hot water tank',
    summary: 'Fit an immersion heater, earth it, and let its thermostat hold the water hot.',
    complete: `The water warms, then the thermostat holds it near its set temperature. The safety cut-out would open at 85 °C if the thermostat ever stuck. ${SAFETY}`,
    circuit: immersion(),
    steps: [
      {
        id: 'add-immersion',
        text: 'Add an **immersion heater**. Wire its L, N and E to the live, neutral and earth. The earth matters: its metal sheath sits in the water.',
        add: ['immersion'],
        check: [
          fed('no-immersion', 'immersion-heater'),
          sameNet('no-earth', pin('immersion-heater', 'E'), EARTH),
        ],
      },
      {
        id: 'heat-it',
        text: 'Set its **Warm-up time** to 10 s and press **Run**. Watch its temperature climb, then hold near 60 °C.',
        play: [{ set: ['immersion', 'warmUpTime', 10] }, { run: 30 }],
        check: [
          temperature(
            'not-held',
            'immersion-heater',
            { min: 55, max: 65 },
            { settle: 25, window: 4, tooLow: 'too-cold', tooHigh: 'not-held' },
          ),
        ],
      },
    ],
    hints: {
      'no-immersion': 'Add an immersion heater with its L on the live and its N on the neutral.',
      'no-earth': 'Wire the heater’s E to the green and yellow earth.',
      'too-cold': 'The water is not hot yet. Set the **Warm-up time** to 10 s and keep it running.',
      'not-held': 'The water should settle near 60 °C. Is its **Set temperature** 60 °C?',
    },
    deeper: {
      'two-stats':
        'The thermostat clicks off and on to hold the water. The cut-out is a second, separate switch that opens once and stays open. It is there in case the first one fails.',
    },
  },
  {
    id: 'shaver-socket-light',
    title: 'Light from a shaver socket',
    summary:
      'Light a mirror lamp from a shaver socket, then see why an LED bulb needs its full voltage.',
    complete: `The mirror lamp runs from the socket’s isolated outlet. An LED bulb’s driver needs most of its rated voltage: on 115 V it simply goes out, where a filament bulb would glow dimly. ${SAFETY}`,
    circuit: shaverLamp(),
    steps: [
      {
        id: 'add-shaver',
        text: 'Add a **shaver socket**. Wire its L, N and E to the live, neutral and earth.',
        add: ['shaver'],
        check: [
          fed('no-shaver', 'shaver-socket'),
          sameNet('shaver-earth', pin('shaver-socket', 'E'), EARTH),
        ],
      },
      {
        id: 'add-mirror',
        text: 'Add a **lamp holder** across the socket’s two outlet pins. Set its **Bulb** to LED and press **Run**: the mirror lights.',
        add: ['mirror'],
        play: [{ set: ['mirror', 'bulb', 'led'] }, { run: 0.5 }],
        check: [
          sameNet('no-mirror', pin('lamp-holder', 'L'), pin('shaver-socket', 'S1')),
          brightness('mirror-dark', 'lamp-holder', { min: 0.5 }),
        ],
      },
      {
        id: 'half-voltage',
        text: 'Select the socket and set its **Voltage** to 115 V. The LED bulb’s driver needs most of its 230 V, so the mirror goes out.',
        play: [{ set: ['shaver', 'voltage', '115'] }, { run: 0.5 }],
        check: [brightness('still-lit', 'lamp-holder', { max: 0.05 })],
      },
    ],
    hints: {
      'no-shaver': 'Add a shaver socket with its L on the live and its N on the neutral.',
      'shaver-earth': 'Wire the socket’s E to the earth.',
      'no-mirror': 'Add a lamp holder with its L on the socket’s first outlet pin.',
      'mirror-dark': 'The mirror is dark. Set the lamp’s **Bulb** to LED and press **Run**.',
      'still-lit':
        'The lamp is still lit. Set the socket’s **Voltage** to 115 V and keep it running.',
    },
    deeper: {
      isolated:
        'Neither outlet pin is joined to earth. Touching one pin while standing in a wet bath gives no shock, as the current has no way back. That is why only this socket is allowed near a bath.',
      'cut-out':
        'A shaver socket gives only about 20 W. Put a 60 W filament bulb on it and its cut-out opens. Hold **Reset** once the load is right.',
    },
  },
];

/** The parts' arrival Steps, and each Step's new Wires: those whose later end arrives in it. */
function toMission({ circuit, steps, ...spec }: FittingMission): MissionSpec {
  const stepOf = (id: string) => steps.findIndex((s) => s.add?.includes(id)) + 1;
  // Each net's Wires chained in the order the Steps add its parts.
  const base = chained(circuit.nets, stepOf);
  const bench: BenchSpec = {
    parts: [...base.parts, ...(circuit.extra?.parts ?? [])],
    wires: [...base.wires, ...(circuit.extra?.wires ?? [])],
  };
  const arrives = (end: string) => (end.startsWith('bb:') ? 0 : stepOf(end.split('.')[0]!));
  const defOf = (id: string) => bench.parts.find((p) => p.id === id)?.def;
  const lampWatts = Math.min(
    100,
    ...bench.parts
      .filter((p) => p.def === 'lamp-holder')
      .map((p) => Number(p.settings?.wattage ?? 60)),
  );
  return {
    ...spec,
    issue: ISSUE,
    circuit: bench,
    steps: steps.map((step, i) => {
      const check = step.check.map((c) => renamedCheck(c, lampWatts));
      const reason = check.map(firstReason).find((r) => r !== undefined);
      const wires = bench.wires.filter(([a, b]) => Math.max(arrives(a), arrives(b)) === i + 1);
      return {
        id: step.id,
        text: step.text,
        tip: (reason && spec.hints[reason]) || step.text,
        ...(step.add && { add: step.add }),
        ...(wires.length > 0 && { wires }),
        ...(step.play && { play: step.play.map((a) => renamedAction(a, defOf)) }),
        check,
      };
    }),
  };
}

export const FITTING_MISSIONS: MissionSpec[] = SPECS.map(toMission);

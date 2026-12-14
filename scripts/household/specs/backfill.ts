/**
 * Household wiring Missions and Spot-the-fault Quizzes that give every
 * Household Component a Mission Step and a Quiz question (ADR-0099, #300):
 * the MCB, RCD, extension lead, timer switch, PIR switch and dimmer, and the
 * fuses and X2 safety capacitor that sit on the breadboard beside them.
 * Household Steps have no Ghost hints, so each Step has a written tip.
 */
import { current, exists, fam, MINUS, PLUS, pin, sameNet, sel, series } from '../../missions/types';
import type { BenchSpec, MissionSpec, QuizSpec, Settings } from '../types';
import { consumerUnit, lne, LNE, mains, OUTLET, part, PLUG_PINS, SAFETY_NOTE } from './parts';

const RUN = { run: 0.3 } as const;

export const BACKFILL_MISSIONS: MissionSpec[] = [
  {
    id: 'fuse-a-doorbell',
    issue: 300,
    title: 'Fuse a doorbell',
    summary: 'Put a fuse in the 12 V side of a doorbell, sized to suit its coil.',
    complete: `The fuse sits in the bell’s wire. The coil draws about 0.6 A, so a fuse rated 1 A or more lets it ring, and would blow if a fault pulled much more. ${SAFETY_NOTE}`,
    circuit: {
      parts: [
        mains(),
        part('transformer', 'transformer', { primaryTurns: 230, secondaryTurns: 12 }),
        part('bell', 'electromagnet'),
        {
          id: 'fuse',
          def: 'blade-fuse',
          settings: { rating: 2 },
          holes: { '1': 'e36', '2': 'e40' },
        },
      ],
      wires: [
        ['mains.L', 'transformer.P1'],
        ['mains.N', 'transformer.P2'],
        ['transformer.S1', 'bell.A'],
        ['bell.B', 'bb:a36'],
        ['bb:a40', 'transformer.S2'],
      ],
    },
    steps: [
      {
        id: 'fit-the-fuse',
        text: 'Add a **fuse**. A **blade fuse** or a **resettable fuse** will do. Wire the coil’s B to one leg of the fuse, and the other leg to the transformer’s S2. If you use a resettable fuse, set its rating to 1 A.',
        tip: 'The fuse sits on the breadboard. Wire to a Hole in the same column as each of its legs. The coil’s current has to pass through the fuse.',
        add: ['fuse'],
        wires: [
          ['bell.B', 'bb:a36'],
          ['bb:a40', 'transformer.S2'],
        ],
        check: [
          exists('no-fuse', fam('fuses', { rating: { min: 1 } })),
          series(
            'fuse-in-the-way',
            [fam('fuses')],
            pin('electromagnet', 'B'),
            pin('transformer', 'S2'),
          ),
        ],
      },
      {
        id: 'ring-the-bell',
        text: 'Press **Run**. The coil pulls in, and its current passes through the fuse.',
        tip: 'Press Run and keep it running.',
        play: [RUN],
        check: [
          current('bell-silent', 'electromagnet', { min: 0.3 }),
          current('fuse-idle', fam('fuses'), { min: 0.3 }),
        ],
      },
    ],
    hints: {
      'no-fuse': 'Add a fuse rated 1 A or more. A blade fuse is 2 A to start with.',
      'fuse-in-the-way':
        'The current must pass through the fuse. Wire the coil’s B to one leg and the other leg to the transformer’s S2.',
      'bell-silent': 'The coil is not drawing current. Is the Circuit running?',
      'fuse-idle': 'No current passes through the fuse. Check both of its Wires, then Run.',
    },
    deeper: {
      'fuse-rating':
        'A fuse is chosen to carry the normal current with some to spare, but to blow before the wire gets hot. A 0.6 A coil on a 0.5 A fuse would blow every time. A resettable fuse is the same idea, but it cools down and lets the current through again once the fault is gone.',
    },
  },
  {
    id: 'quieten-a-doorbell',
    issue: 300,
    title: 'Quieten a doorbell',
    summary: 'Put an X2 safety capacitor across the 12 V side of a doorbell transformer.',
    complete: `The X2 capacitor sits across the transformer’s 12 V side. It passes only a few milliamps, so the bell is not changed. Real ones soak up electrical noise. ${SAFETY_NOTE}`,
    circuit: {
      parts: [
        mains(),
        part('transformer', 'transformer', { primaryTurns: 230, secondaryTurns: 12 }),
        part('bell', 'electromagnet'),
        {
          id: 'filter',
          def: 'x2-safety-capacitor',
          settings: { capacitance: 1e-6 },
          holes: { '1': 'e12', '2': 'e16' },
        },
      ],
      wires: [
        ['mains.L', 'transformer.P1'],
        ['mains.N', 'transformer.P2'],
        ['transformer.S1', 'bell.A'],
        ['bell.B', 'transformer.S2'],
        ['transformer.S1', 'bb:a12'],
        ['bb:a16', 'transformer.S2'],
      ],
    },
    steps: [
      {
        id: 'add-the-capacitor',
        text: 'Add an **X2 safety capacitor** on the breadboard. Wire one leg to the transformer’s S1 and the other leg to its S2. Set its capacitance to 1 µF.',
        tip: 'Wire from the transformer to a Hole in the same column as each leg of the capacitor.',
        add: ['filter'],
        wires: [
          ['transformer.S1', 'bb:a12'],
          ['bb:a16', 'transformer.S2'],
        ],
        check: [
          exists('no-capacitor', 'x2-safety-capacitor', 1, { capacitance: { min: 0.9e-6 } }),
          series(
            'across-secondary',
            [sel('x2-safety-capacitor')],
            pin('transformer', 'S1'),
            pin('transformer', 'S2'),
          ),
        ],
      },
      {
        id: 'run-it',
        text: 'Press **Run**. The bell pulls in as before. A small current also flows through the capacitor.',
        tip: 'Press Run and keep it running.',
        play: [RUN],
        check: [
          current('bell-silent', 'electromagnet', { min: 0.3 }),
          current('capacitor-idle', 'x2-safety-capacitor', { min: 0.002, max: 0.008 }),
        ],
      },
    ],
    hints: {
      'no-capacitor': 'Add an X2 safety capacitor to the breadboard and set it to 1 µF.',
      'across-secondary': 'Wire one leg to the transformer’s S1 and the other leg to its S2.',
      'bell-silent': 'The coil is not drawing current. Is the Circuit running?',
      'capacitor-idle': 'The capacitor carries no current yet. Check its Wires, then Run.',
    },
    deeper: {
      'x2-rating':
        'X2 capacitors are made to fail safely across the mains: if one breaks down, it opens up rather than catching fire. They are rated for 275 V AC. Here it sits on 12 V, where a 1 µF capacitor passes about 4 mA, because the current is 2π times the frequency, times the capacitance, times the voltage.',
    },
  },
  {
    id: 'guard-a-heater',
    issue: 300,
    title: 'Guard a heater with an MCB',
    summary: 'Fit an MCB in the live wire to a heater, with a rating that suits it.',
    complete: `The MCB carries all of the heater’s 8.7 A. Its rating is above that, so it stays on. If the current ever went far above its rating, it would trip. ${SAFETY_NOTE}`,
    circuit: {
      parts: [
        mains(),
        part('mcb', 'mcb', { rating: 16 }),
        part('heater', 'appliance', { power: 2000, kind: 'heater' }),
      ],
      wires: [
        ['mains.L', 'mcb.in'],
        ['mcb.out', 'heater.L'],
        ['heater.N', 'mains.N'],
        ['heater.E', 'mains.E'],
      ],
    },
    steps: [
      {
        id: 'wire-the-mcb',
        text: 'Add an **MCB**. Wire the supply’s L to its **in** terminal, and its **out** terminal to the heater’s L.',
        tip: 'The MCB goes in the live wire, before the heater.',
        add: ['mcb'],
        wires: [
          ['mains.L', 'mcb.in'],
          ['mcb.out', 'heater.L'],
        ],
        check: [
          sameNet('mcb-in', pin('mcb', 'in'), PLUS),
          sameNet('mcb-out', pin('mcb', 'out'), pin('appliance', 'L')),
        ],
      },
      {
        id: 'pick-a-rating',
        text: 'Select the MCB and check its rating is at least 10 A. The heater draws about 8.7 A. Press **Run**.',
        tip: 'Change the MCB’s rating Setting if you need to, then press Run.',
        play: [RUN],
        check: [
          exists('rating-low', 'mcb', 1, { rating: { min: 10 } }),
          current('heater-cold', 'mcb', { min: 8 }),
        ],
      },
    ],
    hints: {
      'mcb-in': 'Wire the supply’s L to the MCB’s in terminal.',
      'mcb-out': 'Wire the MCB’s out terminal to the heater’s L.',
      'rating-low': 'The rating is too small for the heater. Set the MCB to 10 A or more.',
      'heater-cold': 'The heater is not drawing its current. Is the Circuit running?',
    },
    deeper: {
      'mcb-curve':
        'An MCB does not trip the instant it passes its rating. A little over, it takes many seconds to heat up and trip. A big short circuit trips it at once. That lets a heater switch on without a fuss, but still stops a wire getting hot.',
    },
  },
  {
    id: 'protect-a-washer',
    issue: 300,
    title: 'Protect a washer with an RCD',
    summary: 'Wire an RCD in front of a washing machine, so a leak to earth switches it off.',
    complete: `All of the washer’s current goes out through the RCD’s live and comes back through its neutral. If any leaked away to earth, the RCD would notice and trip. ${SAFETY_NOTE}`,
    circuit: {
      parts: [
        mains(),
        part('rcd', 'rcd'),
        part('washer', 'appliance', { power: 2000, kind: 'washer' }),
      ],
      wires: [
        ['mains.L', 'rcd.Lin'],
        ['mains.N', 'rcd.Nin'],
        ['rcd.Lout', 'washer.L'],
        ['rcd.Nout', 'washer.N'],
        ['washer.E', 'mains.E'],
      ],
    },
    steps: [
      {
        id: 'wire-the-rcd-in',
        text: 'Add an **RCD**. Wire the supply’s L to its **Lin** and the supply’s N to its **Nin**.',
        tip: 'Both the live and the neutral go through an RCD.',
        add: ['rcd'],
        wires: [
          ['mains.L', 'rcd.Lin'],
          ['mains.N', 'rcd.Nin'],
        ],
        check: [
          sameNet('rcd-live-in', pin('rcd', 'Lin'), PLUS),
          sameNet('rcd-neutral-in', pin('rcd', 'Nin'), MINUS),
        ],
      },
      {
        id: 'wire-the-washer',
        text: 'Wire the RCD’s **Lout** to the washer’s L, and its **Nout** to the washer’s N. The washer’s E is already earthed.',
        tip: 'The out terminals are on the washer’s side of the RCD.',
        wires: [
          ['rcd.Lout', 'washer.L'],
          ['rcd.Nout', 'washer.N'],
        ],
        check: [
          sameNet('washer-live', pin('rcd', 'Lout'), pin('appliance', 'L')),
          sameNet('washer-neutral', pin('rcd', 'Nout'), pin('appliance', 'N')),
        ],
      },
      {
        id: 'run-the-washer',
        text: 'Press **Run**. The washer draws about 8.7 A through the RCD, and nothing leaks.',
        tip: 'Press Run and keep it running.',
        play: [RUN],
        check: [current('washer-off', 'rcd', { min: 8 })],
      },
    ],
    hints: {
      'rcd-live-in': 'Wire the supply’s L to the RCD’s Lin.',
      'rcd-neutral-in': 'Wire the supply’s N to the RCD’s Nin.',
      'washer-live': 'Wire the RCD’s Lout to the washer’s L.',
      'washer-neutral': 'Wire the RCD’s Nout to the washer’s N.',
      'washer-off': 'No current passes through the RCD. Is the Circuit running?',
    },
    deeper: {
      'thirty-milliamps':
        'An RCD compares the current going out on the live with the current coming back on the neutral. They should match. If 30 mA or more goes missing, it is flowing somewhere it should not, perhaps through a person. The RCD cuts the power in a fraction of a second.',
    },
  },
  {
    id: 'share-a-socket',
    issue: 300,
    title: 'Share a socket',
    summary: 'Plug an extension lead into a socket and run two appliances from it.',
    complete: `The lead has one plug, so both appliances share its cable. Together they draw about 7.8 A, inside the lead’s 13 A rating. ${SAFETY_NOTE}`,
    circuit: {
      parts: [
        mains(),
        part('socket', 'socket'),
        part('lead', 'extension-lead', { rating: 13 }),
        part('toaster', 'appliance', { power: 800, kind: 'toaster' }),
        part('heater', 'appliance', { power: 1000, kind: 'heater' }),
      ],
      wires: [
        ...lne('mains', LNE, 'socket', LNE),
        ...lne('socket', OUTLET, 'lead', PLUG_PINS),
        ...lne('lead', ['out1L', 'out1N', 'out1E'], 'toaster', LNE),
        ...lne('lead', ['out2L', 'out2N', 'out2E'], 'heater', LNE),
      ],
    },
    steps: [
      {
        id: 'plug-in-the-lead',
        text: 'Add a **socket** and wire it to the supply: L to L, N to N and E to E. Add an **extension lead**. Wire the socket’s **outL**, **outN** and **outE** to the lead’s **pinL**, **pinN** and **pinE**.',
        tip: 'The socket’s out terminals stand for its holes. The lead’s pins are its plug.',
        add: ['socket', 'lead'],
        wires: [...lne('mains', LNE, 'socket', LNE), ...lne('socket', OUTLET, 'lead', PLUG_PINS)],
        check: [
          sameNet('socket-live', pin('socket', 'L'), PLUS),
          sameNet('lead-live', pin('extension-lead', 'pinL'), pin('socket', 'outL')),
          sameNet('lead-neutral', pin('extension-lead', 'pinN'), pin('socket', 'outN')),
          sameNet('lead-earth', pin('extension-lead', 'pinE'), pin('socket', 'outE')),
        ],
      },
      {
        id: 'first-appliance',
        text: 'Add the **toaster** and wire it to the lead’s first outlet: **out1L**, **out1N** and **out1E**.',
        tip: 'Each outlet on the lead has its own live, neutral and earth.',
        add: ['toaster'],
        wires: lne('lead', ['out1L', 'out1N', 'out1E'], 'toaster', LNE),
        check: [
          sameNet('toaster-live', pin('extension-lead', 'out1L'), pin('appliance', 'L')),
          sameNet('toaster-neutral', pin('extension-lead', 'out1N'), pin('appliance', 'N')),
        ],
      },
      {
        id: 'second-appliance',
        text: 'Add the **heater** and wire it to the second outlet. Then press **Run**. Both appliances draw current through the lead’s one plug.',
        tip: 'The second outlet is out2L, out2N and out2E.',
        add: ['heater'],
        wires: lne('lead', ['out2L', 'out2N', 'out2E'], 'heater', LNE),
        play: [RUN],
        check: [
          sameNet('heater-live', pin('extension-lead', 'out2L'), pin('appliance', 'L')),
          current('lead-light', 'extension-lead', { min: 7, max: 9 }),
        ],
      },
    ],
    hints: {
      'socket-live': 'Wire the supply’s L to the socket’s L.',
      'lead-live': 'Wire the socket’s outL to the lead’s pinL.',
      'lead-neutral': 'Wire the socket’s outN to the lead’s pinN.',
      'lead-earth': 'Wire the socket’s outE to the lead’s pinE.',
      'toaster-live': 'Wire the lead’s out1L to the toaster’s L.',
      'toaster-neutral': 'Wire the lead’s out1N to the toaster’s N.',
      'heater-live': 'Wire the lead’s out2L to the heater’s L.',
      'lead-light':
        'Not enough current goes through the lead. Are both appliances wired, and is the Circuit running?',
    },
    deeper: {
      'lead-limit':
        'A lead has a current rating, often 13 A, set by its plug’s fuse and its thin cable. Add up the appliances’ currents. Three 3 kW heaters on one lead would draw about 39 A, far too much, and the cable would overheat.',
    },
  },
  {
    id: 'press-for-light',
    issue: 300,
    title: 'Press for light',
    summary: 'Wire a timer switch to a lamp: one press keeps it on for a while.',
    complete: `One press lit the lamp, and the timer switch turned it off by itself when its time was up. That is a stair light. ${SAFETY_NOTE}`,
    circuit: {
      parts: [
        mains(),
        part('timer', 'timer-switch', { time: 2 }),
        part('lamp', 'lamp-holder', { wattage: 60 }),
      ],
      wires: [
        ['mains.L', 'timer.L'],
        ['timer.Lout', 'lamp.L'],
        ['lamp.N', 'mains.N'],
      ],
    },
    steps: [
      {
        id: 'wire-the-timer',
        text: 'Add a **timer switch**. Wire the supply’s L to its **L**, and its **Lout** to the lamp’s L.',
        tip: 'The timer switch goes in the live wire, as a wall switch does.',
        add: ['timer'],
        wires: [
          ['mains.L', 'timer.L'],
          ['timer.Lout', 'lamp.L'],
        ],
        check: [
          sameNet('timer-live', pin('timer-switch', 'L'), PLUS),
          sameNet('timer-lamp', pin('timer-switch', 'Lout'), pin('lamp-holder', 'L')),
        ],
      },
      {
        id: 'press-it',
        text: 'Press **Run**, then press the timer switch. The lamp lights, even after you let go.',
        tip: 'Press Run first. Then select the timer switch and press it.',
        play: [
          { run: 0.1 },
          { stimulus: ['timer', 'pressed', true] },
          { run: 0.2 },
          { stimulus: ['timer', 'pressed', false] },
          { run: 0.3 },
        ],
        check: [current('lamp-dark', 'lamp-holder', { min: 0.2 })],
      },
      {
        id: 'wait-for-it',
        text: 'Wait. The timer switch is set to 2 seconds, so the lamp goes out by itself.',
        tip: 'Keep the Circuit running for a few more seconds.',
        play: [{ run: 3 }],
        check: [current('lamp-still-lit', 'lamp-holder', { max: 0.01 })],
      },
    ],
    hints: {
      'timer-live': 'Wire the supply’s L to the timer switch’s L.',
      'timer-lamp': 'Wire the timer switch’s Lout to the lamp’s L.',
      'lamp-dark': 'The lamp is not lit. Press Run, then press the timer switch.',
      'lamp-still-lit': 'The lamp is still lit. Keep running until the time is up.',
    },
    deeper: {
      'timer-power':
        'The timer switch has a tiny circuit inside, and it must take a little power even while the lamp is off. It does that through the lamp, so it only works with a lamp joined to the neutral.',
    },
  },
  {
    id: 'porch-light-on-watch',
    issue: 300,
    title: 'A porch light that watches',
    summary: 'Wire a PIR switch to a lamp, so it lights when someone moves.',
    complete: `The PIR switch lit the lamp while it saw movement, then held it on for its hold time and let it go. ${SAFETY_NOTE}`,
    circuit: {
      parts: [
        mains(),
        part('pir', 'pir-switch', { holdTime: 2 }),
        part('lamp', 'lamp-holder', { wattage: 40 }),
      ],
      wires: [
        ['mains.L', 'pir.L'],
        ['pir.Lout', 'lamp.L'],
        ['lamp.N', 'mains.N'],
      ],
    },
    steps: [
      {
        id: 'wire-the-pir',
        text: 'Add a **PIR switch**. Wire the supply’s L to its **L**, and its **Lout** to the lamp’s L.',
        tip: 'The PIR switch goes in the live wire, as a wall switch does.',
        add: ['pir'],
        wires: [
          ['mains.L', 'pir.L'],
          ['pir.Lout', 'lamp.L'],
        ],
        check: [
          sameNet('pir-live', pin('pir-switch', 'L'), PLUS),
          sameNet('pir-lamp', pin('pir-switch', 'Lout'), pin('lamp-holder', 'L')),
        ],
      },
      {
        id: 'someone-moves',
        text: 'Press **Run**. Select the PIR switch and turn its **motion** on. The lamp lights.',
        tip: 'Press Run first. Then set the PIR switch’s motion on.',
        play: [{ run: 0.1 }, { stimulus: ['pir', 'motion', true] }, RUN],
        check: [current('lamp-dark', 'lamp-holder', { min: 0.1 })],
      },
      {
        id: 'they-leave',
        text: 'Turn the motion off. The lamp stays lit for the 2 second hold time, then goes out.',
        tip: 'Set motion off and keep the Circuit running for a few seconds.',
        play: [{ stimulus: ['pir', 'motion', false] }, { run: 3 }],
        check: [current('lamp-still-lit', 'lamp-holder', { max: 0.01 })],
      },
    ],
    hints: {
      'pir-live': 'Wire the supply’s L to the PIR switch’s L.',
      'pir-lamp': 'Wire the PIR switch’s Lout to the lamp’s L.',
      'lamp-dark': 'The lamp is not lit. Is the Circuit running, and is motion on?',
      'lamp-still-lit': 'The lamp is still lit. Turn motion off and keep running.',
    },
    deeper: {
      'hold-time':
        'A PIR sensor sees changes in heat as someone moves. A person standing still can fade from view, so the switch holds the light on for a while after the last movement. Real ones let you set that time.',
    },
  },
  {
    id: 'dim-a-lamp',
    issue: 300,
    title: 'Dim a lamp',
    summary: 'Wire a dimmer to a lamp, then turn it from half to full.',
    complete: `A dimmer cuts a slice off each half of the mains wave. At 50% the lamp gets about 0.3 A, and at 100% it gets its full 0.43 A. ${SAFETY_NOTE}`,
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
    steps: [
      {
        id: 'wire-the-dimmer',
        text: 'Add a **dimmer**. Wire the supply’s L to its **L**, and its **Lout** to the lamp’s L.',
        tip: 'The dimmer goes in the live wire, as a wall switch does.',
        add: ['dimmer'],
        wires: [
          ['mains.L', 'dimmer.L'],
          ['dimmer.Lout', 'lamp.L'],
        ],
        check: [
          sameNet('dimmer-live', pin('dimmer', 'L'), PLUS),
          sameNet('dimmer-lamp', pin('dimmer', 'Lout'), pin('lamp-holder', 'L')),
        ],
      },
      {
        id: 'half-power',
        text: 'Press **Run**. The dimmer starts at 50%, and the lamp glows at part power.',
        tip: 'Press Run and keep it running.',
        play: [RUN],
        check: [current('lamp-dark', 'lamp-holder', { min: 0.2, max: 0.38 })],
      },
      {
        id: 'full-power',
        text: 'Select the dimmer and set its level to 100%. The lamp gets brighter.',
        tip: 'Change the dimmer’s level Setting while the Circuit runs.',
        play: [{ set: ['dimmer', 'level', 100] }, RUN],
        check: [current('lamp-dim', 'lamp-holder', { min: 0.4 })],
      },
    ],
    hints: {
      'dimmer-live': 'Wire the supply’s L to the dimmer’s L.',
      'dimmer-lamp': 'Wire the dimmer’s Lout to the lamp’s L.',
      'lamp-dark':
        'The lamp is not at part power. Is the Circuit running, and is the dimmer at 50%?',
      'lamp-dim': 'The lamp is not at full power. Set the dimmer’s level to 100%.',
    },
    deeper: {
      'phase-cut':
        'A dimmer waits part of the way through each half-cycle, then switches the lamp on until the wave crosses zero. The later it waits, the less power gets through. Put the oscilloscope across the lamp and you can see each wave cut short.',
    },
  },
];

/** A lamp, and a one-way switch feeding a socket (a switched spur). */
const switchedSpur = (): BenchSpec => ({
  parts: [
    mains(),
    part('lamp', 'lamp-holder', { wattage: 60 }),
    part('switch', 'one-way-switch'),
    part('socket', 'socket'),
  ],
  wires: [
    ['mains.L', 'lamp.L'],
    ['lamp.N', 'mains.N'],
    ['mains.L', 'switch.COM'],
    ['switch.L1', 'socket.L'],
    ['mains.N', 'socket.N'],
    ['mains.E', 'socket.E'],
  ],
});

/** Stairs: two two-way switches joined by strappers, the lamp lit with both as they start. */
const stairsLit = (): BenchSpec => ({
  parts: [
    mains(),
    part('top', 'two-way-switch'),
    part('bottom', 'two-way-switch'),
    part('lamp', 'lamp-holder', { wattage: 60 }),
  ],
  wires: [
    ['mains.L', 'top.COM'],
    ['top.L1', 'bottom.L1'],
    ['top.L2', 'bottom.L2'],
    ['bottom.COM', 'lamp.L'],
    ['lamp.N', 'mains.N'],
  ],
});

/** A corridor: two-way, intermediate, two-way, the lamp lit with all three as they start. */
const corridorLit = (): BenchSpec => ({
  parts: [
    mains(),
    part('first', 'two-way-switch'),
    part('middle', 'intermediate-switch'),
    part('last', 'two-way-switch'),
    part('lamp', 'lamp-holder', { wattage: 60 }),
  ],
  wires: [
    ['mains.L', 'first.COM'],
    ['first.L1', 'middle.A1'],
    ['first.L2', 'middle.A2'],
    ['middle.B1', 'last.L1'],
    ['middle.B2', 'last.L2'],
    ['last.COM', 'lamp.L'],
    ['lamp.N', 'mains.N'],
  ],
});

/** A lamp on a dimmer. */
const dimmed = (): BenchSpec => ({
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
});

/** A lamp on an automatic switch, with a two-way switch beside it to keep it on by hand. */
const withOverride = (def: 'pir-switch' | 'timer-switch', settings: Settings): BenchSpec => ({
  parts: [
    mains(),
    part('auto', def, settings),
    part('override', 'two-way-switch'),
    part('lamp', 'lamp-holder', { wattage: 40 }),
  ],
  wires: [
    ['mains.L', 'auto.L'],
    ['auto.Lout', 'lamp.L'],
    ['mains.L', 'override.COM'],
    ['override.L1', 'lamp.L'],
    ['lamp.N', 'mains.N'],
  ],
});

/** A bell on a 12 V transformer, with a fuse and an X2 capacitor on the breadboard. */
const fusedBell = (
  fuse: 'blade-fuse' | 'resettable-fuse',
  rating: number,
  coil: number,
): BenchSpec => ({
  parts: [
    mains(),
    part('transformer', 'transformer', { primaryTurns: 230, secondaryTurns: 12 }),
    part('bell', 'electromagnet', { resistance: coil }),
    { id: 'fuse', def: fuse, settings: { rating }, holes: { '1': 'e36', '2': 'e40' } },
    {
      id: 'filter',
      def: 'x2-safety-capacitor',
      settings: { capacitance: 1e-6 },
      holes: { '1': 'e12', '2': 'e16' },
    },
  ],
  wires: [
    ['mains.L', 'transformer.P1'],
    ['mains.N', 'transformer.P2'],
    ['transformer.S1', 'bb:a36'],
    ['bb:a40', 'bell.A'],
    ['bell.B', 'transformer.S2'],
    ['bell.A', 'bb:a12'],
    ['bb:a16', 'transformer.S2'],
  ],
});

export const BACKFILL_QUIZZES: QuizSpec[] = [
  {
    id: 'switching-faults',
    issue: 300,
    title: 'Switching faults',
    summary:
      'Lamps worked from one, two or three switches. Each circuit has one mistake: find what is dark or shorted.',
    questions: [
      {
        id: 'spur-lamp-dark',
        question:
          'A lamp and a switched socket share one supply. The lamp stays dark. Which Wire is wrong?',
        hint: 'Follow the lamp’s live terminal back to the supply.',
        explain:
          'The lamp’s L terminal is wired to the supply’s neutral, so both its terminals are at neutral and there is no voltage across it. Wire its L to the supply’s L.',
        circuit: switchedSpur(),
        fault: { type: 'wrongPin', link: ['mains.L', 'lamp.L'], end: 'from', wrong: 'mains.N' },
      },
      {
        id: 'strappers-crossed',
        question: 'Two switches work the stairs light, but it stays dark. Which Wire is wrong?',
        hint: 'Each strapper must go from a terminal on one switch to the same terminal on the other.',
        explain:
          'Both strappers end on the bottom switch’s L2. Its L1 is not joined to anything, so no path is left from the top switch. Wire the strapper back to L1.',
        circuit: stairsLit(),
        fault: { type: 'wrongPin', link: ['top.L1', 'bottom.L1'], end: 'to', wrong: 'bottom.L2' },
      },
      {
        id: 'strapper-to-neutral',
        question:
          'The stairs light is wired, but the supply is shorted. Which Wire should not be there?',
        hint: 'Look for a Wire joining a switch terminal to the neutral.',
        explain:
          'An extra Wire joins the bottom switch’s L1 to the supply’s neutral. The live flows through the strapper to the neutral, a short circuit. Remove the Wire.',
        circuit: stairsLit(),
        fault: { type: 'extraWire', link: ['bottom.L1', 'mains.N'] },
      },
      {
        id: 'corridor-dark',
        question:
          'Three switches work a corridor light, with an intermediate switch in the middle. The lamp stays dark. Which Wire is wrong?',
        hint: 'The intermediate switch passes both strappers on to the last switch.',
        explain:
          'Both of the intermediate switch’s B terminals go to the last switch’s L2, so its L1 gets nothing. Wire the B1 strapper to the last switch’s L1.',
        circuit: corridorLit(),
        fault: { type: 'wrongPin', link: ['middle.B1', 'last.L1'], end: 'to', wrong: 'last.L2' },
      },
      {
        id: 'intermediate-to-neutral',
        question:
          'The corridor light is wired with three switches, but the supply is shorted. Which Wire should not be there?',
        hint: 'Look at the intermediate switch’s terminals.',
        explain:
          'An extra Wire joins the intermediate switch’s B1 to the neutral. The live flows through the strapper to the neutral, a short circuit. Remove the Wire.',
        circuit: corridorLit(),
        fault: { type: 'extraWire', link: ['middle.B1', 'mains.N'] },
      },
    ],
  },
  {
    id: 'consumer-unit-faults',
    issue: 300,
    title: 'Consumer unit faults',
    summary:
      'A consumer unit feeds a lamp, a kettle and a cooker. Each time, something trips: find out why.',
    questions: [
      {
        id: 'cooker-short',
        question: 'Circuit 3’s MCB trips at once, but the lamp and kettle stay on. What is faulty?',
        hint: 'Only the cooker’s circuit is affected.',
        explain:
          'The cooker has a live-to-neutral fault inside it. A huge current flows and only circuit 3’s MCB trips, so the other circuits keep working. Fix the cooker.',
        circuit: consumerUnit(),
        fault: { type: 'setting', part: 'cooker', setting: 'fault', value: 'liveToNeutral' },
      },
      {
        id: 'damp-kettle',
        question: 'The whole unit trips, but the MCBs look fine. What is faulty?',
        hint: 'The RCD guards all three circuits.',
        explain:
          'The kettle leaks a little current to its case. The RCD sees it go missing, and it trips for every circuit. Fix the kettle.',
        circuit: consumerUnit(),
        fault: { type: 'setting', part: 'kettle', setting: 'fault', value: 'leakToEarth' },
      },
      {
        id: 'cooker-cold',
        question: 'Nothing trips, but the cooker stays cold. Which Wire is wrong?',
        hint: 'Check which terminals feed the cooker.',
        explain:
          'The cooker’s L is wired to circuit 3’s neutral, so both its terminals are at neutral and there is no voltage. Wire it to L3.',
        circuit: consumerUnit(),
        fault: {
          type: 'wrongPin',
          link: ['consumer-unit.L3', 'cooker.L'],
          end: 'from',
          wrong: 'consumer-unit.N3',
        },
      },
      {
        id: 'lamp-neutral-to-earth',
        question: 'The RCD trips as soon as the lamp comes on. Which Wire is wrong?',
        hint: 'Follow the lamp’s neutral.',
        explain:
          'The lamp’s neutral goes to the unit’s earth terminal, so its current never comes back on the neutral. The RCD thinks it has leaked away and trips. Wire it to N1.',
        circuit: consumerUnit(),
        fault: {
          type: 'wrongPin',
          link: ['consumer-unit.N1', 'lamp.N'],
          end: 'from',
          wrong: 'consumer-unit.E',
        },
      },
    ],
  },
  {
    id: 'light-control-faults',
    issue: 300,
    title: 'Light control faults',
    summary: 'A dimmer, a PIR switch and a timer switch each control a lamp. Find the one mistake.',
    questions: [
      {
        id: 'dimmer-down',
        question: 'The dimmer is wired correctly, but the lamp is dark. What is wrong?',
        hint: 'Look at the dimmer’s Settings.',
        explain:
          'The dimmer’s level is 0%, so it never lets any power through. Turn it up to light the lamp.',
        circuit: dimmed(),
        fault: { type: 'setting', part: 'dimmer', setting: 'level', value: 0 },
      },
      {
        id: 'dimmer-no-live',
        question: 'The lamp is dark whatever level the dimmer is at. Which Wire is wrong?',
        hint: 'Follow the dimmer’s L terminal back to the supply.',
        explain:
          'The dimmer’s L is wired to the supply’s neutral, so it has no live to cut up. Wire it to the supply’s L.',
        circuit: dimmed(),
        fault: { type: 'wrongPin', link: ['mains.L', 'dimmer.L'], end: 'from', wrong: 'mains.N' },
      },
      {
        id: 'dimmer-bypassed',
        question:
          'The dimmer lamp circuit shorts out as soon as the power is on. Which Wire should not be there?',
        hint: 'Look at the dimmer’s Lout terminal.',
        explain:
          'An extra Wire joins the dimmer’s Lout to the supply’s neutral. The dimmer passes live to it and the current is huge. Remove the Wire.',
        circuit: dimmed(),
        fault: { type: 'extraWire', link: ['dimmer.Lout', 'mains.N'] },
      },
      {
        id: 'pir-override-short',
        question:
          'A PIR switch and a hand switch both feed the porch lamp. The supply is shorted. Which Wire is wrong?',
        hint: 'Follow the hand switch’s L1 terminal.',
        explain:
          'The hand switch’s L1 goes to the supply’s neutral, not the lamp. When the switch is on, it joins live to neutral. Wire it to the lamp’s L.',
        circuit: withOverride('pir-switch', { holdTime: 10 }),
        fault: {
          type: 'wrongPin',
          link: ['override.L1', 'lamp.L'],
          end: 'from',
          wrong: 'mains.N',
        },
      },
      {
        id: 'timer-override-dark',
        question:
          'A timer switch and a hand switch both feed a stair lamp. The lamp is dark. Which Wire is wrong?',
        hint: 'Follow the hand switch’s COM terminal back to the supply.',
        explain:
          'The hand switch’s COM goes to the supply’s neutral, so it has no live to pass to the lamp. Wire it to the supply’s L.',
        circuit: withOverride('timer-switch', { time: 30 }),
        fault: {
          type: 'wrongPin',
          link: ['mains.L', 'override.COM'],
          end: 'from',
          wrong: 'mains.N',
        },
      },
    ],
  },
  {
    id: 'fuse-and-filter-faults',
    issue: 300,
    title: 'Fuse and filter faults',
    summary:
      'A 12 V bell has a fuse and an X2 capacitor on the breadboard. Each time something blows: find out why.',
    questions: [
      {
        id: 'blade-fuse-small',
        question: 'The bell’s blade fuse blows. The coil draws about 1.5 A. What is wrong?',
        hint: 'Compare the coil’s current with the fuse’s rating.',
        explain:
          'The blade fuse is rated 1 A, but the coil draws about 1.5 A. It blows. Fit a blade fuse rated 2 A.',
        circuit: fusedBell('blade-fuse', 2, 8),
        fault: { type: 'setting', part: 'fuse', setting: 'rating', value: 1 },
      },
      {
        id: 'coil-bypassed',
        question:
          'The blade fuse is the right size, but it blows at once. Which Wire should not be there?',
        hint: 'Look for a Wire that skips the coil.',
        explain:
          'An extra Wire joins both ends of the coil, so the current skips it. Nothing is left to limit the current, and the 2 A blade fuse blows. Remove the Wire.',
        circuit: fusedBell('blade-fuse', 2, 8),
        fault: { type: 'extraWire', link: ['bell.A', 'bell.B'] },
      },
      {
        id: 'resettable-fuse-small',
        question: 'The bell’s resettable fuse trips. The coil draws about 0.6 A. What is wrong?',
        hint: 'Compare the coil’s current with the fuse’s rating.',
        explain:
          'The resettable fuse is rated 0.25 A, but the coil draws about 0.6 A, so it trips. Set it to 1 A. It resets itself once the current goes.',
        circuit: fusedBell('resettable-fuse', 1, 20),
        fault: { type: 'setting', part: 'fuse', setting: 'rating', value: 0.25 },
      },
      {
        id: 'wire-across-capacitor',
        question: 'The resettable fuse trips at once. Which Wire should not be there?',
        hint: 'Look at the X2 capacitor’s legs on the breadboard.',
        explain:
          'An extra Wire joins the two legs of the X2 capacitor, shorting out the transformer’s 12 V side. A big current flows through the fuse. Remove the Wire.',
        circuit: fusedBell('resettable-fuse', 1, 20),
        fault: { type: 'extraWire', link: ['bb:a12', 'bb:a16'] },
      },
    ],
  },
];

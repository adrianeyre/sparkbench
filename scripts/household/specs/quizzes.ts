/**
 * Household wiring Spot-the-fault Quizzes: "why did it trip?" (#197), motors
 * and magnets (#198) and the meter (#202). Each question is a working
 * Circuit with one mistake put in; the solver must show the mistake (a trip,
 * a blown fuse, a shock, a burnt-out lamp or something that stays off) and
 * the fix must mend it.
 */
import type { BenchSpec, QuizSpec, Settings } from '../types';
import {
  behindMcb,
  behindRcd,
  lne,
  LNE,
  mains,
  metered,
  onLead,
  part,
  plugged,
  primary,
  tank,
} from './parts';

/** A lamp behind an MCB. */
const lampOnMcb = (): BenchSpec => ({
  parts: [mains(), part('mcb', 'mcb', { rating: 6 }), part('lamp', 'lamp-holder', { wattage: 60 })],
  wires: [
    ['mains.L', 'mcb.in'],
    ['mcb.out', 'lamp.L'],
    ['lamp.N', 'mains.N'],
  ],
});

/** A lamp behind an RCD. */
const lampOnRcd = (): BenchSpec => ({
  parts: [mains(), part('rcd', 'rcd'), part('lamp', 'lamp-holder', { wattage: 60 })],
  wires: [
    ['mains.L', 'rcd.Lin'],
    ['mains.N', 'rcd.Nin'],
    ['rcd.Lout', 'lamp.L'],
    ['lamp.N', 'rcd.Nout'],
  ],
});

/** A kettle wired straight to the supply, its earth wired or not. */
const kettle = (
  earth: boolean,
  settings: Settings = { power: 2000, kind: 'kettle' },
): BenchSpec => ({
  parts: [mains(), part('kettle', 'appliance', settings)],
  wires: earth
    ? lne('mains', LNE, 'kettle', LNE)
    : [
        ['mains.L', 'kettle.L'],
        ['mains.N', 'kettle.N'],
      ],
});

/** A kettle on a plug and socket whose earth wire was never fitted. */
const unearthedPlug = (): BenchSpec => {
  const spec = plugged();
  return { ...spec, wires: spec.wires.filter(([a, b]) => !(a === 'plug.E' && b === 'kettle.E')) };
};

/** An electromagnet on a 12 V transformer. */
const magnet = (): BenchSpec => ({
  parts: [
    mains(),
    part('transformer', 'transformer', { primaryTurns: 230, secondaryTurns: 12 }),
    part('magnet', 'electromagnet'),
  ],
  wires: [...primary, ['transformer.S1', 'magnet.A'], ['magnet.B', 'transformer.S2']],
});

/** A fan on the mains. */
const fan = (): BenchSpec => ({
  parts: [mains(), part('fan', 'fan-motor', { speed: '3' })],
  wires: [
    ['mains.L', 'fan.L'],
    ['fan.N', 'mains.N'],
  ],
});

/** A meter, then an MCB, then appliances. */
const meteredMcb = (rating: number, appliances: readonly Settings[]): BenchSpec => {
  const ids = appliances.map((_, i) => `heater-${i + 1}`);
  return {
    parts: [
      mains(),
      part('meter', 'electricity-meter'),
      part('mcb', 'mcb', { rating }),
      ...appliances.map((s, i) => part(ids[i]!, 'appliance', s)),
    ],
    wires: [
      ['mains.L', 'meter.Lin'],
      ['mains.N', 'meter.Nin'],
      ['meter.Lout', 'mcb.in'],
      ...ids.flatMap((id): [string, string][] => [
        ['mcb.out', `${id}.L`],
        [`${id}.N`, 'meter.Nout'],
        [`${id}.E`, 'mains.E'],
      ]),
    ],
  };
};

export const QUIZZES: QuizSpec[] = [
  // ---------------------------------------------------------------- #197
  {
    id: 'lighting-faults',
    issue: 197,
    title: 'Lighting faults',
    summary: 'Each lighting circuit has one mistake. Find what burns out, trips or stays dark.',
    questions: [
      {
        id: 'lamp-burns-out',
        question: 'The lamp flashes and burns out as soon as the power goes on. What is wrong?',
        hint: 'Check what voltage the lamp is made for.',
        explain:
          'The lamp is made for 120 V, but the supply is 230 V. Far too much current flows, and the filament burns out. Fit a 230 V lamp.',
        circuit: lampOnMcb(),
        fault: { type: 'setting', part: 'lamp', setting: 'voltage', value: '120' },
      },
      {
        id: 'short-across-lamp',
        question: 'The MCB trips the moment the power goes on. Which part is the problem?',
        hint: 'Look for a Wire that gives the current a short cut.',
        explain:
          'This Wire joins the lamp’s live straight to its neutral. Almost nothing stops the current, so it is huge, and the MCB trips at once. Remove the Wire.',
        circuit: lampOnMcb(),
        fault: { type: 'extraWire', link: ['lamp.L', 'lamp.N'] },
      },
      {
        id: 'feed-on-earth',
        question: 'Nothing trips, but the lamp never lights. Which Wire is in the wrong place?',
        hint: 'Follow the Wire into the MCB back to the supply.',
        explain:
          'The Wire to the MCB starts at the supply’s earth terminal, not its live. Earth and neutral are both near 0 V, so the lamp gets no voltage. Move it to L.',
        circuit: lampOnMcb(),
        fault: { type: 'wrongPin', link: ['mains.L', 'mcb.in'], end: 'from', wrong: 'mains.E' },
      },
      {
        id: 'neutral-on-earth',
        question: 'The RCD trips every time the lamp comes on. Which Wire is the problem?',
        hint: 'Where does the lamp’s current go back to?',
        explain:
          'The lamp’s neutral goes to the earth terminal, not back through the RCD. The RCD sees current go out that never comes back, so it trips. Wire it to the RCD’s neutral out.',
        circuit: lampOnRcd(),
        fault: { type: 'wrongPin', link: ['lamp.N', 'rcd.Nout'], end: 'to', wrong: 'mains.E' },
      },
    ],
  },
  {
    id: 'socket-faults',
    issue: 197,
    title: 'Socket faults',
    summary: 'A kettle on a plug in a socket. Each time, one mistake stops it or blows the fuse.',
    questions: [
      {
        id: 'fuse-too-small',
        question: 'The plug’s fuse blows a moment after the kettle starts. What is wrong?',
        hint: 'Compare the kettle’s current with the fuse.',
        explain:
          'A 2000 W kettle draws about 8.7 A. The plug has a 3 A fuse, so it blows. A kettle needs a 13 A fuse.',
        circuit: plugged(),
        fault: { type: 'setting', part: 'plug', setting: 'fuse', value: 3 },
      },
      {
        id: 'kettle-short',
        question: 'The fuse blows at once, even though it is the right size. What is faulty?',
        hint: 'Something inside one of the parts joins live to neutral.',
        explain:
          'The kettle has a live-to-neutral fault inside it. A huge current flows, and the fuse blows to protect the cable. Fix the kettle.',
        circuit: plugged(),
        fault: { type: 'setting', part: 'kettle', setting: 'fault', value: 'liveToNeutral' },
      },
      {
        id: 'socket-fed-from-neutral',
        question: 'Nothing blows, but the kettle stays cold. Which Wire is in the wrong place?',
        hint: 'Check where the socket gets its live from.',
        explain:
          'The socket’s live terminal is wired to the supply’s neutral. Both of the socket’s wires are now neutral, so there is no voltage. Move the Wire to L.',
        circuit: plugged(),
        fault: { type: 'wrongPin', link: ['mains.L', 'socket.L'], end: 'from', wrong: 'mains.N' },
      },
      {
        id: 'kettle-case-fault',
        question: 'The kettle’s earth wire is fitted, but the fuse blows at once. What is faulty?',
        hint: 'A big current is flowing down the earth wire.',
        explain:
          'A live wire inside the kettle touches its metal case. The earth wire carries a huge current away, and the fuse blows. That is the earth doing its job. Fix the kettle.',
        circuit: plugged(),
        fault: { type: 'setting', part: 'kettle', setting: 'fault', value: 'liveToCase' },
      },
    ],
  },
  {
    id: 'rcd-trips',
    issue: 197,
    title: 'Why did the RCD trip?',
    summary: 'A washer behind an RCD. Each time the RCD trips: find out why.',
    questions: [
      {
        id: 'damp-washer',
        question: 'The RCD trips, but the washer draws a normal current. Which part is faulty?',
        hint: 'An RCD trips when a little current goes missing to earth.',
        explain:
          'The washer’s element is damp and leaks about 34 mA to its earthed case. That is over the RCD’s 30 mA, so it trips. Fix the washer.',
        circuit: behindRcd(),
        fault: { type: 'setting', part: 'washer', setting: 'fault', value: 'leakToEarth' },
      },
      {
        id: 'live-touches-case',
        question: 'The RCD trips the moment the washer is switched on. What is faulty?',
        hint: 'Where could the live be touching?',
        explain:
          'A live wire inside the washer touches its metal case. The current goes down the earth wire instead of back on the neutral, so the RCD trips. Fix the washer.',
        circuit: behindRcd(),
        fault: { type: 'setting', part: 'washer', setting: 'fault', value: 'liveToCase' },
      },
      {
        id: 'neutral-to-earth',
        question: 'The washer is fine, but the RCD still trips. Which Wire is wrong?',
        hint: 'Follow the washer’s neutral.',
        explain:
          'The washer’s neutral goes to the earth terminal. Its current never comes back through the RCD, so the RCD thinks it has leaked away. Wire it to the RCD’s neutral out.',
        circuit: behindRcd(),
        fault: { type: 'wrongPin', link: ['rcd.Nout', 'washer.N'], end: 'from', wrong: 'mains.E' },
      },
      {
        id: 'neutral-skips-rcd',
        question:
          'The washer works without the RCD, but with it the RCD trips. Which Wire is wrong?',
        hint: 'Both live and neutral must go through the RCD.',
        explain:
          'The washer’s neutral goes straight to the supply, missing the RCD. The RCD sees current go out on the live but none come back, so it trips. Wire it to the RCD’s neutral out.',
        circuit: behindRcd(),
        fault: { type: 'wrongPin', link: ['rcd.Nout', 'washer.N'], end: 'from', wrong: 'mains.N' },
      },
    ],
  },
  {
    id: 'mcb-trips',
    issue: 197,
    title: 'Why did the MCB trip?',
    summary: 'Heaters behind an MCB. Each time the MCB trips: find out why.',
    questions: [
      {
        id: 'mcb-too-small',
        question: 'Two 3000 W heaters run for a second, then the MCB trips. What is wrong?',
        hint: 'Add up the heaters’ currents and compare.',
        explain:
          'Two 3000 W heaters draw about 26 A. The MCB is only 6 A, so it heats up and trips. They need a 32 A MCB.',
        circuit: behindMcb(32, [
          { power: 3000, kind: 'heater' },
          { power: 3000, kind: 'heater' },
        ]),
        fault: { type: 'setting', part: 'mcb', setting: 'rating', value: 6 },
      },
      {
        id: 'heater-short',
        question: 'The MCB trips at once. Which part is faulty?',
        hint: 'Something joins live to neutral.',
        explain:
          'The heater has a live-to-neutral fault. A huge current flows, many times the MCB’s rating, so it trips at once. Fix the heater.',
        circuit: behindMcb(16, [{ power: 2000, kind: 'heater' }]),
        fault: { type: 'setting', part: 'heater', setting: 'fault', value: 'liveToNeutral' },
      },
      {
        id: 'nail-through-cable',
        question: 'The heater is fine, but the MCB trips at once. Which part is the problem?',
        hint: 'Look for a short cut from live to neutral.',
        explain:
          'A Wire joins the MCB’s output straight to neutral, like a nail through a cable. The current is huge, so the MCB trips. Remove the Wire.',
        circuit: behindMcb(16, [{ power: 2000, kind: 'heater' }]),
        fault: { type: 'extraWire', link: ['mcb.out', 'mains.N'] },
      },
      {
        id: 'case-fault-earthed',
        question:
          'There is no RCD, but the MCB trips the moment the heater comes on. What is faulty?',
        hint: 'A big current is flowing down the earth wire.',
        explain:
          'A live wire inside the heater touches its earthed case. A huge current rushes down the earth wire and the MCB trips at once. That is the earth wire doing its job. Fix the heater.',
        circuit: behindMcb(16, [{ power: 2000, kind: 'heater' }]),
        fault: { type: 'setting', part: 'heater', setting: 'fault', value: 'liveToCase' },
      },
    ],
  },
  {
    id: 'extension-lead-faults',
    issue: 197,
    title: 'Extension lead faults',
    summary:
      'Appliances on an extension lead. Each time, one mistake overloads it or makes it unsafe.',
    questions: [
      {
        id: 'lead-rating-too-low',
        question: 'Three appliances draw about 12 A, and the lead overloads. What is wrong?',
        hint: 'Check what current the lead is made for.',
        explain:
          'This lead is only rated for 10 A. The three appliances need about 12 A between them. Use a 13 A lead.',
        circuit: onLead([
          { power: 2000, kind: 'kettle' },
          { power: 500, kind: 'toaster' },
          { power: 300, kind: 'washer' },
        ]),
        fault: { type: 'setting', part: 'lead', setting: 'rating', value: 10 },
      },
      {
        id: 'heater-on-the-lead',
        question:
          'A kettle and a heater share the lead, and it overloads. Which part is the problem?',
        hint: 'Add up the powers.',
        explain:
          'A 3000 W heater and a 2000 W kettle need about 22 A, far more than the lead’s 13 A. Use a small heater, or give it its own socket.',
        circuit: onLead([
          { power: 2000, kind: 'kettle' },
          { power: 500, kind: 'heater' },
        ]),
        fault: { type: 'setting', part: 'appliance-2', setting: 'power', value: 3000 },
      },
      {
        id: 'toaster-short',
        question: 'The lead’s fuse blows at once. Which part is faulty?',
        hint: 'One appliance joins live to neutral inside.',
        explain:
          'The toaster has a live-to-neutral fault. The huge current blows the fuse in the lead’s plug. Fix the toaster.',
        circuit: onLead([
          { power: 1000, kind: 'toaster' },
          { power: 500, kind: 'heater' },
        ]),
        fault: { type: 'setting', part: 'appliance-1', setting: 'fault', value: 'liveToNeutral' },
      },
      {
        id: 'lead-earth-on-live',
        question:
          'Both appliances work, but touching them would give a shock. Which Wire is wrong?',
        hint: 'Follow the lead’s earth pin.',
        explain:
          'The lead’s earth pin is wired to the socket’s live outlet. Every earthed case on the lead is now live. Wire it to the socket’s earth outlet.',
        circuit: onLead([
          { power: 1000, kind: 'toaster' },
          { power: 500, kind: 'heater' },
        ]),
        fault: {
          type: 'wrongPin',
          link: ['socket.outE', 'lead.pinE'],
          end: 'from',
          wrong: 'socket.outL',
        },
      },
    ],
  },
  {
    id: 'earthing-faults',
    issue: 197,
    title: 'Earth faults and shocks',
    summary: 'Nothing trips, but each appliance could give a shock. Find out why.',
    questions: [
      {
        id: 'unearthed-case-fault',
        question:
          'This kettle has no earth wire, and touching it would give a shock. What is faulty?',
        hint: 'How has the case become live?',
        explain:
          'A live wire inside the kettle touches its metal case. With no earth wire, nothing trips, and the case sits at 230 V. Fix the kettle, and fit an earth wire.',
        circuit: kettle(false),
        fault: { type: 'setting', part: 'kettle', setting: 'fault', value: 'liveToCase' },
      },
      {
        id: 'earth-on-live',
        question: 'The kettle boils, but its case is live. Which Wire is wrong?',
        hint: 'Follow the green and yellow wire.',
        explain:
          'The kettle’s earth wire goes to the supply’s live, not its earth. The case is joined straight to 230 V. Move the Wire to E.',
        circuit: kettle(true),
        fault: { type: 'wrongPin', link: ['mains.E', 'kettle.E'], end: 'from', wrong: 'mains.L' },
      },
      {
        id: 'leak-with-no-rcd',
        question: 'A small current flows down this heater’s earth wire for ever. What is faulty?',
        hint: 'The current is too small for a fuse or MCB to notice.',
        explain:
          'The heater’s damp element leaks about 34 mA to its case. Nothing here can see so small a current, so it never stops. Fix the heater. An RCD would have tripped.',
        circuit: kettle(true, { power: 2000, kind: 'heater' }),
        fault: { type: 'setting', part: 'kettle', setting: 'fault', value: 'leakToEarth' },
      },
      {
        id: 'plug-without-earth',
        question:
          'The plug’s earth wire was never fitted, and now the kettle’s case is live. What is faulty?',
        hint: 'What has made the case live?',
        explain:
          'A live wire inside the kettle touches its case. With no earth wire from the plug, nothing trips. Fix the kettle, and fit the earth wire.',
        circuit: unearthedPlug(),
        fault: { type: 'setting', part: 'kettle', setting: 'fault', value: 'liveToCase' },
      },
    ],
  },
  // ---------------------------------------------------------------- #198
  {
    id: 'motor-and-magnet-faults',
    issue: 198,
    title: 'Motor and magnet faults',
    summary: 'Magnets, fans and pumps that do nothing. Each has one mistake.',
    questions: [
      {
        id: 'too-few-turns',
        question: 'The electromagnet won’t pull in its armature. What is wrong?',
        hint: 'Check the voltage the transformer gives.',
        explain:
          'The transformer has only 1 turn on its secondary, so it gives about 1 V. The coil needs 12 V, from 12 turns.',
        circuit: magnet(),
        fault: { type: 'setting', part: 'transformer', setting: 'secondaryTurns', value: 1 },
      },
      {
        id: 'coil-too-resistant',
        question: 'The transformer gives 12 V, but the electromagnet stays weak. What is wrong?',
        hint: 'How much current can get through the coil?',
        explain:
          'The coil’s resistance is 1000 Ω, so only 12 mA flows. It needs about 0.15 A to pull in. A 20 Ω coil works.',
        circuit: magnet(),
        fault: { type: 'setting', part: 'magnet', setting: 'resistance', value: 1000 },
      },
      {
        id: 'fan-on-earth',
        question: 'The fan never turns. Which Wire is in the wrong place?',
        hint: 'Where does the fan get its live from?',
        explain:
          'The fan’s live Wire starts at the supply’s earth terminal. Earth is near 0 V, so the fan gets no voltage. Move the Wire to L.',
        circuit: fan(),
        fault: { type: 'wrongPin', link: ['mains.L', 'fan.L'], end: 'from', wrong: 'mains.E' },
      },
      {
        id: 'float-on-neutral',
        question: 'The tank is empty, but the pump never runs. Which Wire is wrong?',
        hint: 'Follow the Wire into the float switch.',
        explain:
          'The float switch is fed from the neutral, not the live. Both sides of the pump are neutral, so it gets no voltage. Move the Wire to L.',
        circuit: tank(),
        fault: { type: 'wrongPin', link: ['mains.L', 'float.COM'], end: 'from', wrong: 'mains.N' },
      },
    ],
  },
  // ---------------------------------------------------------------- #202
  {
    id: 'meter-faults',
    issue: 202,
    title: 'Meter faults',
    summary: 'Heaters on an electricity meter and an MCB. Each has one mistake.',
    questions: [
      {
        id: 'heater-on-neutral-out',
        question: 'The meter counts nothing, and the heater stays cold. Which Wire is wrong?',
        hint: 'Check the meter’s two out terminals.',
        explain:
          'The Wire to the MCB starts at the meter’s neutral out, not its live out. The heater gets neutral on both sides. Move it to the live out.',
        circuit: meteredMcb(16, [{ power: 1000, kind: 'heater' }]),
        fault: {
          type: 'wrongPin',
          link: ['meter.Lout', 'mcb.in'],
          end: 'from',
          wrong: 'meter.Nout',
        },
      },
      {
        id: 'heater-short',
        question: 'The MCB trips at once. Which part is faulty?',
        hint: 'Something joins live to neutral.',
        explain:
          'The heater has a live-to-neutral fault, so a huge current flows and the MCB trips. Fix the heater.',
        circuit: meteredMcb(16, [{ power: 1000, kind: 'heater' }]),
        fault: { type: 'setting', part: 'heater-1', setting: 'fault', value: 'liveToNeutral' },
      },
      {
        id: 'mcb-too-small',
        question: 'Two big heaters run for a second, then the power goes off. What is wrong?',
        hint: 'Add up the heaters’ currents.',
        explain:
          'Two 3000 W heaters draw about 26 A, but the MCB is 6 A, so it trips. They need a 32 A MCB.',
        circuit: meteredMcb(32, [
          { power: 3000, kind: 'heater' },
          { power: 3000, kind: 'heater' },
        ]),
        fault: { type: 'setting', part: 'mcb', setting: 'rating', value: 6 },
      },
      {
        id: 'meter-fed-from-neutral',
        question: 'The meter never moves. Which Wire is in the wrong place?',
        hint: 'Follow the meter’s live in back to the supply.',
        explain:
          'The meter’s live in is wired to the supply’s neutral. Nothing in the house gets a voltage, so nothing uses any energy. Move the Wire to L.',
        circuit: metered(),
        fault: { type: 'wrongPin', link: ['mains.L', 'meter.Lin'], end: 'from', wrong: 'mains.N' },
      },
    ],
  },
];

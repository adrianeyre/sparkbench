/**
 * Heat, solar and backup power Missions (#200, #201; ADR-0069). The checks
 * read temperatures and lamp brightness, as a 50 Hz voltage sampled now and
 * then says little on its own. Household Steps have no Ghost hints, so each
 * Step's tip is the hint for its first check.
 */
import type { Check } from '../../../../src/model/checks/types';
import {
  all,
  brightness,
  exists,
  pin,
  sameNet,
  sel,
  temperature,
  timeToReach,
} from '../../../missions/types';
import type { Action, Issue, MissionSpec } from '../../types';
import {
  bench,
  firstReason,
  mains,
  part,
  renamedAction,
  renamedCheck,
  type NetPart,
} from './parts';

interface NetStep {
  readonly id: string;
  readonly text: string;
  readonly add?: readonly string[];
  readonly play?: readonly Action[];
  readonly check: readonly Check[];
}

interface NetMission extends Omit<MissionSpec, 'circuit' | 'steps' | 'issue'> {
  readonly issue: Issue;
  readonly parts: readonly NetPart[];
  readonly steps: readonly NetStep[];
}

const MAINS_LIVE = pin('mains-supply', 'live');
const MAINS_NEUTRAL = pin('mains-supply', 'neutral');

/** The thermostat's contacts go from the live to the heater (or lamp). */
const thermostatWired = (reason: string) =>
  all([exists(reason, 'thermostat'), sameNet(reason, pin('thermostat', '1'), MAINS_LIVE)]);
const heaterWired = (reason: string, from = pin('thermostat', '2')) =>
  all([
    exists(reason, 'heating-element'),
    sameNet(reason, pin('heating-element', 'live'), from),
    sameNet(reason, pin('heating-element', 'neutral'), MAINS_NEUTRAL),
  ]);
const lampWired = (reason: string, live = pin('thermostat', '2'), neutral = MAINS_NEUTRAL) =>
  all([
    exists(reason, 'lamp-holder'),
    sameNet(reason, pin('lamp-holder', 'live'), live),
    sameNet(reason, pin('lamp-holder', 'neutral'), neutral),
  ]);

const SAFETY =
  'This is a simulation. Never work on real mains wiring: it is a job for a qualified electrician.';

const SPECS: NetMission[] = [
  {
    id: 'thermostat-heater-build',
    issue: 200,
    title: 'Build a thermostat heater',
    summary: 'Wire a thermostat to a heater so it holds itself at 60 °C.',
    complete: `You built a thermostat heater. The element warms to 60 °C, then the thermostat clicks it off and on to hold it there. ${SAFETY}`,
    parts: [
      mains(),
      part('thermostat', 'thermostat', { '1': 'live', '2': 'live-heater' }),
      part('heater', 'heating-element', { live: 'live-heater', neutral: 'neutral' }),
    ],
    steps: [
      {
        id: 'add-thermostat',
        text: 'Add a **thermostat**. Put one of its terminals on the brown live Wire from the mains.',
        add: ['thermostat'],
        check: [thermostatWired('no-thermostat')],
      },
      {
        id: 'add-heater',
        text: 'Add a **heating element**. Join its live to the thermostat and its neutral to the blue neutral. Set its **Warm-up time** to 5 s, then press **Run** and watch its temperature.',
        add: ['heater'],
        play: [{ set: ['heater', 'warmUpTime', 5] }, { run: 10 }],
        check: [
          heaterWired('no-heater'),
          temperature(
            'not-held',
            'heating-element',
            { min: 57, max: 63 },
            { settle: 6, window: 3, tooLow: 'too-cold', tooHigh: 'not-held' },
          ),
        ],
      },
    ],
    hints: {
      'no-thermostat': 'Add a thermostat with one terminal on the brown live Wire.',
      'no-heater':
        'Add a heating element. Its live goes to the thermostat’s free terminal, and its neutral to the blue neutral.',
      'too-cold':
        'The element is not hot enough yet. Is it wired through the thermostat? Keep it running for 10 s.',
      'not-held':
        'The element should settle near 60 °C. Is the thermostat set to 60 °C, between the live and the element?',
    },
    deeper: {
      'set-point':
        'The thermostat opens at 60.5 °C and closes at 59.5 °C, half its 1 °C gap either side of the set temperature. The element swings between the two.',
    },
  },
  {
    id: 'make-toast',
    issue: 200,
    title: 'Make toast',
    summary: 'Use a cut-out so the toaster switches off once, when the toast is done.',
    complete: `You made a toaster. It heats to 150 °C, then the cut-out opens and stays open, like toast popping up. ${SAFETY}`,
    parts: [
      mains(),
      part(
        'cut-out',
        'thermostat',
        { '1': 'live', '2': 'live-heater' },
        { mode: 'cut-out', setTemperature: 150 },
      ),
      part(
        'heater',
        'heating-element',
        { live: 'live-heater', neutral: 'neutral' },
        { maxTemperature: 250, warmUpTime: 5 },
      ),
    ],
    steps: [
      {
        id: 'add-cut-out',
        text: 'Add a **thermostat** on the brown live Wire. Set its **Action** to **Cut out once** and its **Set temperature** to 150 °C.',
        add: ['cut-out'],
        play: [
          { set: ['cut-out', 'mode', 'cut-out'] },
          { set: ['cut-out', 'setTemperature', 150] },
        ],
        check: [
          exists('no-cut-out', 'thermostat', 1, { mode: { oneOf: ['cut-out'] } }),
          sameNet('no-cut-out', pin('thermostat', '1'), MAINS_LIVE),
          exists('not-150', 'thermostat', 1, { setTemperature: { min: 145, max: 155 } }),
        ],
      },
      {
        id: 'add-element',
        text: 'Add a **heating element** from the cut-out to the blue neutral. Set its **Hottest temperature** to 250 °C and its **Warm-up time** to 5 s. Press **Run**: it heats, then cuts out.',
        add: ['heater'],
        play: [
          { set: ['heater', 'maxTemperature', 250] },
          { set: ['heater', 'warmUpTime', 5] },
          { run: 9 },
        ],
        check: [
          heaterWired('no-heater'),
          timeToReach('never-hot', 'temperature', 'heating-element', 145, { max: 8 }),
          temperature('never-cut-out', 'heating-element', { max: 140 }, { settle: 7 }),
        ],
      },
    ],
    hints: {
      'no-cut-out':
        'Add a thermostat with one terminal on the brown live Wire, and set its **Action** to **Cut out once**.',
      'not-150': 'Set the thermostat’s **Set temperature** to 150 °C.',
      'no-heater':
        'Add a heating element. Its live goes to the cut-out’s free terminal, and its neutral to the blue neutral.',
      'never-hot':
        'The element never got to 150 °C. Set its **Hottest temperature** to 250 °C and its **Warm-up time** to 5 s.',
      'never-cut-out':
        'The element is still hot. Is the thermostat set to **Cut out once**, between the live and the element?',
    },
    deeper: {
      latching:
        'A cut-out latches: once open, it stays open until it is reset. In a real toaster, pushing the lever down resets it. Here, pressing **Run** again does.',
    },
  },
  {
    id: 'timed-hot-water',
    issue: 200,
    title: 'Hot water by morning',
    summary: 'Use a time switch to heat the water tank at night.',
    complete: `You set up a timed immersion heater. The time switch turns it on at its on time, and the water is hot long before morning. ${SAFETY}`,
    parts: [
      mains(),
      part('timer', 'time-switch', { '1': 'live', '2': 'live-heater' }),
      part(
        'heater',
        'heating-element',
        { live: 'live-heater', neutral: 'neutral' },
        { power: 3000, maxTemperature: 80, warmUpTime: 3 },
      ),
      part('lamp', 'lamp-holder', { live: 'live-heater', neutral: 'neutral' }),
    ],
    steps: [
      {
        id: 'add-time-switch',
        text: 'The immersion heater is ready. Add a **time switch** between the brown live Wire and the heater.',
        add: ['timer'],
        check: [
          exists('no-timer', 'time-switch'),
          sameNet('no-timer', pin('time-switch', '1'), MAINS_LIVE),
          sameNet('no-timer', pin('time-switch', '2'), pin('heating-element', 'live')),
        ],
      },
      {
        id: 'add-lamp',
        text: 'Add a **lamp holder** beside the heater, so it shows when the heater is on. Set the time switch **On at** to 2 s, then press **Run**.',
        add: ['lamp'],
        play: [{ set: ['timer', 'onTime', 2] }, { run: 9 }],
        check: [
          lampWired('no-lamp', pin('heating-element', 'live')),
          brightness('lamp-dark', 'lamp-holder', { min: 0.9 }),
          temperature('water-cold', 'heating-element', { min: 70 }),
        ],
      },
    ],
    hints: {
      'no-timer':
        'Add a time switch. One terminal goes on the brown live Wire, the other on the heater’s live.',
      'no-lamp':
        'Add a lamp holder with its live on the heater’s live and its neutral on the blue neutral.',
      'lamp-dark':
        'The lamp is not lit. Has the time switch reached its **On at** time? Keep it running.',
      'water-cold':
        'The water is not hot yet. Set the time switch **On at** to 2 s and run for a few more seconds.',
    },
    deeper: {
      timing:
        'The simulation clock starts at midnight. A real time switch would be set to come on at, say, 2 am and go off at 6 am. Here seconds stand in for hours, so you do not wait all night.',
    },
  },
  {
    id: 'keep-eggs-warm',
    issue: 200,
    title: 'Keep eggs at 37 °C',
    summary: 'Build an incubator that holds a small heater within a degree of 37 °C.',
    complete: `Your incubator holds the eggs at 37 °C. The heater could reach 60 °C, but the thermostat keeps it within a degree of 37 °C. ${SAFETY}`,
    parts: [
      mains(),
      part(
        'heater',
        'heating-element',
        { live: 'live-heater', neutral: 'neutral' },
        { power: 100, maxTemperature: 60, warmUpTime: 5 },
      ),
      part('thermostat', 'thermostat', { '1': 'live', '2': 'live-heater' }, { setTemperature: 37 }),
      part('lamp', 'lamp-holder', { live: 'live-heater', neutral: 'neutral' }),
    ],
    steps: [
      {
        id: 'add-thermostat',
        text: 'The 100 W heater is ready. Add a **thermostat** between the brown live Wire and the heater. Set its **Set temperature** to 37 °C and press **Run**.',
        add: ['thermostat'],
        play: [{ set: ['thermostat', 'setTemperature', 37] }, { run: 10 }],
        check: [
          thermostatWired('no-thermostat'),
          sameNet('no-thermostat', pin('thermostat', '2'), pin('heating-element', 'live')),
          temperature('not-37', 'heating-element', { min: 36, max: 38 }, { settle: 6, window: 3 }),
        ],
      },
      {
        id: 'add-lamp',
        text: 'Add a **lamp holder** beside the heater. It blinks on and off with the heater. Press **Run** again.',
        add: ['lamp'],
        play: [{ run: 10 }],
        check: [
          lampWired('no-lamp', pin('heating-element', 'live')),
          temperature('not-37', 'heating-element', { min: 36, max: 38 }, { settle: 6, window: 3 }),
        ],
      },
    ],
    hints: {
      'no-thermostat':
        'Add a thermostat. One terminal goes on the brown live Wire, the other on the heater’s live.',
      'not-37':
        'The heater is not holding near 37 °C. Is the thermostat set to 37 °C? Keep it running for 10 s.',
      'no-lamp':
        'Add a lamp holder with its live on the heater’s live and its neutral on the blue neutral.',
    },
    deeper: {
      'small-heater':
        'A small heater makes the job easier. A 100 W heater changes temperature slowly, so the thermostat can catch it within a degree. A 3 kW heater would overshoot.',
    },
  },
  {
    id: 'fridge-thermostat-build',
    issue: 200,
    title: 'Fridge thermostat',
    summary: 'Wire a fridge thermostat that runs the cooling only while the inside is warm.',
    complete: `You wired a fridge thermostat. It runs the compressor while the fridge is warmer than 4 °C, and stops it once it is cold. ${SAFETY}`,
    parts: [
      mains(),
      part(
        'thermostat',
        'thermostat',
        { '1': 'live', '2': 'live-cooling' },
        { mode: 'cooling', setTemperature: 4 },
      ),
      part('lamp', 'lamp-holder', { live: 'live-cooling', neutral: 'neutral' }),
    ],
    steps: [
      {
        id: 'add-thermostat',
        text: 'Add a **thermostat** on the brown live Wire. Set its **Action** to **Keep cool** and its **Set temperature** to 4 °C.',
        add: ['thermostat'],
        play: [
          { set: ['thermostat', 'mode', 'cooling'] },
          { set: ['thermostat', 'setTemperature', 4] },
        ],
        check: [
          thermostatWired('no-thermostat'),
          exists('not-cooling', 'thermostat', 1, { mode: { oneOf: ['cooling'] } }),
        ],
      },
      {
        id: 'add-compressor-lamp',
        text: 'Add a **lamp holder** from the thermostat to the blue neutral. It lights while the compressor runs. Press **Run**, then slide the thermostat’s **Temperature** down to 2 °C.',
        add: ['lamp'],
        play: [{ run: 0.5 }, { stimulus: ['thermostat', 'temperature', 2] }, { run: 0.5 }],
        check: [
          lampWired('no-lamp'),
          timeToReach('never-ran', 'brightness', 'lamp-holder', 0.9, { min: 0 }),
          brightness('never-stopped', 'lamp-holder', { max: 0.05 }),
        ],
      },
    ],
    hints: {
      'no-thermostat': 'Add a thermostat with one terminal on the brown live Wire.',
      'not-cooling': 'Set the thermostat’s **Action** to **Keep cool**.',
      'no-lamp':
        'Add a lamp holder with its live on the thermostat’s free terminal and its neutral on the blue neutral.',
      'never-ran':
        'The lamp has not lit yet. The fridge starts warm, so the thermostat should be closed. Press **Run**.',
      'never-stopped':
        'The compressor is still running. Slide the thermostat’s **Temperature** down to 2 °C.',
    },
    deeper: {
      'opposite-way':
        'A heating thermostat closes when it is cold. A cooling one closes when it is warm. The bimetal strip is the same: it is just fitted so that it bends the contacts the other way.',
    },
  },
  {
    id: 'sunshine-lamp',
    issue: 201,
    title: 'Sunshine lamp',
    summary: 'Run a lamp from a solar panel, and see what happens at night.',
    complete:
      'You ran a lamp on sunshine. The inverter turns the panel’s DC into mains AC. At night the panel gives nothing, so a solar lamp needs a battery too.',
    parts: [
      part('panel', 'solar-panel', { positive: 'dc-plus', negative: 'dc-minus' }, { power: 100 }),
      part('inverter', 'inverter', {
        dcPositive: 'dc-plus',
        dcNegative: 'dc-minus',
        live: 'live',
        neutral: 'neutral',
      }),
      part('lamp', 'lamp-holder', { live: 'live', neutral: 'neutral' }, { power: 25 }),
    ],
    steps: [
      {
        id: 'add-inverter',
        text: 'Add an **inverter**. Join its DC input + and − to the solar panel’s + and −.',
        add: ['inverter'],
        check: [
          exists('no-inverter', 'inverter'),
          sameNet('no-inverter', pin('inverter', 'dcPositive'), pin('solar-panel', 'positive')),
          sameNet('no-inverter', pin('inverter', 'dcNegative'), pin('solar-panel', 'negative')),
        ],
      },
      {
        id: 'add-lamp',
        text: 'Add a **lamp holder** to the inverter’s live and neutral, and set its **Bulb power** to 25 W. Press **Run**. Then slide the panel’s **Sunlight** down to 0.',
        add: ['lamp'],
        play: [
          { set: ['lamp', 'power', 25] },
          { run: 1 },
          { stimulus: ['panel', 'sunlight', 0] },
          { run: 1 },
        ],
        check: [
          lampWired('no-lamp', pin('inverter', 'live'), pin('inverter', 'neutral')),
          timeToReach('never-lit', 'brightness', 'lamp-holder', 0.9, { min: 0 }),
          brightness('still-lit', 'lamp-holder', { max: 0.05 }),
        ],
      },
    ],
    hints: {
      'no-inverter':
        'Add an inverter. Its DC input + goes to the panel’s +, and its DC input − to the panel’s −.',
      'no-lamp': 'Add a lamp holder with its live and neutral on the inverter’s live and neutral.',
      'never-lit':
        'The lamp has not lit yet. In full sun the inverter should start. Is the lamp on the inverter’s output?',
      'still-lit': 'The lamp is still lit. Slide the solar panel’s **Sunlight** down to 0.',
    },
    deeper: {
      night:
        'With no sunlight the panel gives no current. The inverter’s input falls below 80% of 24 V, so it stops rather than run its battery flat. A battery backup unit fixes this.',
    },
  },
  {
    id: 'solar-roof-lamps',
    issue: 201,
    title: 'Solar roof',
    summary: 'Light two rooms from one solar panel on the roof.',
    complete:
      'Your roof panel lights two 100 W lamps. They use 200 W, and the inverter needs a little more, about 233 W. The 300 W panel has power to spare in full sun.',
    parts: [
      part('panel', 'solar-panel', { positive: 'dc-plus', negative: 'dc-minus' }, { power: 300 }),
      part('inverter', 'inverter', {
        dcPositive: 'dc-plus',
        dcNegative: 'dc-minus',
        live: 'live',
        neutral: 'neutral',
      }),
      part('kitchen', 'lamp-holder', { live: 'live', neutral: 'neutral' }, { power: 100 }),
      part('hall', 'lamp-holder', { live: 'live', neutral: 'neutral' }, { power: 100 }),
    ],
    steps: [
      {
        id: 'add-kitchen',
        text: 'Add a **lamp holder** to the inverter’s live and neutral. Set its **Bulb power** to 100 W and press **Run**.',
        add: ['kitchen'],
        play: [{ set: ['kitchen', 'power', 100] }, { run: 1 }],
        check: [
          lampWired('no-lamp', pin('inverter', 'live'), pin('inverter', 'neutral')),
          brightness('lamp-dark', sel('lamp-holder', { power: { min: 100 } }), { min: 0.9 }),
        ],
      },
      {
        id: 'add-hall',
        text: 'Add a second 100 W **lamp holder** beside the first. Press **Run** again. Can the panel run both?',
        add: ['hall'],
        play: [{ set: ['hall', 'power', 100] }, { run: 1 }],
        check: [
          exists('one-lamp', 'lamp-holder', 2, { power: { min: 100 } }),
          {
            type: 'parallel',
            reason: 'one-lamp',
            parts: [sel('lamp-holder'), sel('lamp-holder')],
          },
          brightness('lamp-dark', sel('lamp-holder', { power: { min: 100 } }), { min: 0.9 }),
        ],
      },
    ],
    hints: {
      'no-lamp': 'Add a lamp holder with its live and neutral on the inverter’s live and neutral.',
      'lamp-dark':
        'The lamp is not lit. Is it on the inverter’s output, with its **Bulb power** set to 100 W?',
      'one-lamp':
        'Add a second lamp holder beside the first, also on the inverter’s live and neutral, set to 100 W.',
    },
    deeper: {
      budget:
        'The inverter is 90% efficient and uses 10 W itself, so 200 W of lamps needs (200 + 10) ÷ 0.9 ≈ 233 W from the panel. Three lamps would need 344 W: more than the panel can give.',
    },
  },
  {
    id: 'power-cut-lights',
    issue: 201,
    title: 'Lights on in a power cut',
    summary: 'Keep a lamp lit through a power cut with a battery backup unit and an inverter.',
    complete: `The lamp stayed lit through the power cut. The mains charged the battery, and the inverter runs the lamp from it. ${SAFETY}`,
    parts: [
      mains(),
      part('backup', 'battery-backup', {
        live: 'live',
        neutral: 'neutral',
        positive: 'dc-plus',
        negative: 'dc-minus',
      }),
      part('inverter', 'inverter', {
        dcPositive: 'dc-plus',
        dcNegative: 'dc-minus',
        live: 'live-house',
        neutral: 'neutral-house',
      }),
      part('lamp', 'lamp-holder', { live: 'live-house', neutral: 'neutral-house' }, { power: 60 }),
    ],
    steps: [
      {
        id: 'add-backup',
        text: 'Add a **battery backup unit**. Join its live and neutral to the mains, and press **Run**. Its green light shows the battery is charging.',
        add: ['backup'],
        play: [{ run: 1 }],
        check: [
          exists('no-backup', 'battery-backup'),
          sameNet('no-backup', pin('battery-backup', 'live'), MAINS_LIVE),
          sameNet('no-backup', pin('battery-backup', 'neutral'), MAINS_NEUTRAL),
          brightness('not-charging', 'battery-backup', { min: 0.9 }),
        ],
      },
      {
        id: 'add-inverter',
        text: 'Add an **inverter** with its DC input on the battery’s + and −, and a **lamp holder** on its live and neutral. Select the mains supply and untick **Switch on**, then press **Run**.',
        add: ['inverter', 'lamp'],
        play: [{ set: ['mains', 'on', false] }, { run: 1 }],
        check: [
          sameNet('no-inverter', pin('inverter', 'dcPositive'), pin('battery-backup', 'positive')),
          sameNet('no-inverter', pin('inverter', 'dcNegative'), pin('battery-backup', 'negative')),
          sameNet('no-inverter', pin('inverter', 'live'), pin('lamp-holder', 'live')),
          sameNet('no-inverter', pin('inverter', 'neutral'), pin('lamp-holder', 'neutral')),
          exists('mains-on', 'mains-supply', 1, { on: { oneOf: [false] } }),
          brightness('lamp-dark', 'lamp-holder', { min: 0.9 }),
        ],
      },
    ],
    hints: {
      'no-backup':
        'Add a battery backup unit with its live on the brown live Wire and its neutral on the blue neutral.',
      'not-charging':
        'The green charging light is off. Is the backup unit on the mains? Press **Run**.',
      'no-inverter':
        'Add an inverter with its DC input on the battery’s + and −. Then add a lamp holder on the inverter’s live and neutral.',
      'mains-on': 'Make a power cut: select the mains supply and untick **Switch on**.',
      'lamp-dark': 'The lamp is dark. Is the inverter between the battery and the lamp?',
    },
    deeper: {
      'always-on':
        'The lamp runs from the inverter all the time, with the mains on or off. So there is no flicker when the mains fails. Only the charging stops.',
    },
  },
  {
    id: 'generator-changeover-build',
    issue: 201,
    title: 'Generator changeover',
    summary: 'Wire a changeover switch so a generator can run the house in a power cut.',
    complete: `The generator lights the house, and the changeover switch keeps it apart from the mains. ${SAFETY}`,
    parts: [
      mains({ on: false }),
      part(
        'generator',
        'generator',
        { live: 'live-generator', neutral: 'neutral-generator' },
        { running: true },
      ),
      part('changeover', 'changeover-switch', {
        mainsLive: 'live',
        mainsNeutral: 'neutral',
        generatorLive: 'live-generator',
        generatorNeutral: 'neutral-generator',
        loadLive: 'live-house',
        loadNeutral: 'neutral-house',
      }),
      part('lamp', 'lamp-holder', { live: 'live-house', neutral: 'neutral-house' }, { power: 60 }),
    ],
    steps: [
      {
        id: 'add-changeover',
        text: 'There is a power cut, and the generator is running. Add a **changeover switch**. Join its mains side to the mains and its generator side to the generator.',
        add: ['changeover'],
        check: [
          exists('no-changeover', 'changeover-switch'),
          sameNet('no-changeover', pin('changeover-switch', 'mainsLive'), MAINS_LIVE),
          sameNet('no-changeover', pin('changeover-switch', 'mainsNeutral'), MAINS_NEUTRAL),
          sameNet(
            'no-changeover',
            pin('changeover-switch', 'generatorLive'),
            pin('generator', 'live'),
          ),
          sameNet(
            'no-changeover',
            pin('changeover-switch', 'generatorNeutral'),
            pin('generator', 'neutral'),
          ),
        ],
      },
      {
        id: 'add-house',
        text: 'Add a **lamp holder** for the house on the switch’s house side. Set the switch’s **Position** to **Generator**, then press **Run**.',
        add: ['lamp'],
        play: [{ set: ['changeover', 'position', 'generator'] }, { run: 0.5 }],
        check: [
          lampWired(
            'no-lamp',
            pin('changeover-switch', 'loadLive'),
            pin('changeover-switch', 'loadNeutral'),
          ),
          brightness('lamp-dark', 'lamp-holder', { min: 0.9 }),
        ],
      },
    ],
    hints: {
      'no-changeover':
        'Add a changeover switch. L1 and N1 go to the mains; L2 and N2 go to the generator.',
      'no-lamp': 'Add a lamp holder with its live on the switch’s L and its neutral on its N.',
      'lamp-dark':
        'The lamp is dark. Set the changeover switch’s **Position** to **Generator**. Is the generator running?',
    },
    deeper: {
      'both-poles':
        'The switch changes over both the live and the neutral. Then nothing from the generator can reach the mains cables in the street, where someone might be working on them.',
    },
  },
];

function toMission({ parts, steps, ...spec }: NetMission): MissionSpec {
  const stepOf = (id: string) => steps.findIndex((s) => s.add?.includes(id)) + 1;
  const circuit = bench(parts, stepOf);
  const arrives = (end: string) => stepOf(end.split('.')[0]!);
  const defOf = (id: string) => parts.find((p) => p.id === id)?.def;
  const lampWatts = Math.min(
    ...parts.filter((p) => p.def === 'lamp-holder').map((p) => Number(p.settings?.power ?? 60)),
  );
  return {
    ...spec,
    circuit,
    steps: steps.map((step, i) => {
      const check = step.check.map((c) => renamedCheck(c, lampWatts));
      const reason = check.map(firstReason).find((r) => r !== undefined);
      const wires = circuit.wires.filter(([a, b]) => Math.max(arrives(a), arrives(b)) === i + 1);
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

export const HEAT_SOLAR_MISSIONS: MissionSpec[] = SPECS.map(toMission);

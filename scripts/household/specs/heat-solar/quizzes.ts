/**
 * Heat and thermostat faults (#200) and solar and backup faults (#201;
 * ADR-0069). Each Circuit runs from the Mains supply or a solar panel; a
 * Wire that should reach a terminal lands on the breadboard instead.
 */
import type { BenchSpec, QuizSpec, Settings } from '../../types';
import { bench, mains, part, type NetPart } from './parts';

const lamp = (live = 'live', neutral = 'neutral', power = 60): NetPart =>
  part('lamp', 'lamp-holder', { live, neutral }, { power });
const heater = (settings: Settings): NetPart =>
  part('heater', 'heating-element', { live: 'live-heater', neutral: 'neutral' }, settings);
const thermostat = (to: string, settings: Settings): NetPart =>
  part('thermostat', 'thermostat', { '1': 'live', '2': to }, settings);

const thermostatHeater = bench([
  mains(),
  thermostat('live-heater', { setTemperature: 60, differential: 2, mode: 'heating' }),
  heater({ power: 1000, maxTemperature: 100, warmUpTime: 10 }),
]);
const toaster = bench([
  mains(),
  thermostat('live-heater', { setTemperature: 150, mode: 'cut-out' }),
  heater({ power: 1000, maxTemperature: 250, warmUpTime: 10 }),
]);
const immersion = bench([
  mains(),
  part('timer', 'time-switch', { '1': 'live', '2': 'live-heater' }, { onTime: 0, offTime: 60 }),
  heater({ power: 3000, maxTemperature: 80, warmUpTime: 10 }),
]);
const incubator = bench([
  mains(),
  thermostat('live-heater', { setTemperature: 37, differential: 1, mode: 'heating' }),
  heater({ power: 100, maxTemperature: 60, warmUpTime: 5 }),
]);
const fridge = bench([
  mains(),
  thermostat('live-cooling', { setTemperature: 4, differential: 2, mode: 'cooling' }),
  lamp('live-cooling', 'neutral', 25),
]);

const solar = (power: number, lampPower: number): BenchSpec =>
  bench([
    part('panel', 'solar-panel', { positive: 'dc-plus', negative: 'dc-minus' }, { power }),
    part(
      'inverter',
      'inverter',
      { dcPositive: 'dc-plus', dcNegative: 'dc-minus', live: 'live', neutral: 'neutral' },
      { voltage: '24' },
    ),
    lamp('live', 'neutral', lampPower),
  ]);
const backup = bench([
  mains(),
  part('backup', 'battery-backup', {
    live: 'live',
    neutral: 'neutral',
    positive: 'dc-plus',
    negative: 'dc-minus',
  }),
  part(
    'inverter',
    'inverter',
    { dcPositive: 'dc-plus', dcNegative: 'dc-minus', live: 'live-house', neutral: 'neutral-house' },
    { voltage: '24' },
  ),
  lamp('live-house', 'neutral-house'),
]);
const changeover = bench([
  mains({ on: false }),
  part(
    'generator',
    'generator',
    { live: 'live-generator', neutral: 'neutral-generator' },
    { running: true },
  ),
  part(
    'changeover',
    'changeover-switch',
    {
      mainsLive: 'live',
      mainsNeutral: 'neutral',
      generatorLive: 'live-generator',
      generatorNeutral: 'neutral-generator',
      loadLive: 'live-house',
      loadNeutral: 'neutral-house',
    },
    { position: 'generator' },
  ),
  lamp('live-house', 'neutral-house'),
]);

export const HEAT_SOLAR_QUIZZES: QuizSpec[] = [
  {
    id: 'heat-and-thermostat-faults',
    issue: 200,
    title: 'Heat and thermostat faults',
    summary: 'Heaters, a toaster, an incubator and a fridge. Each has one mistake to find.',
    questions: [
      {
        id: 'thermostat-set-too-low',
        question: 'The room is cold, but the heater never warms up. Which part is set wrong?',
        hint: 'What temperature is the thermostat set to?',
        explain:
          'The thermostat is set to 10 °C. The room is already warmer than that, so its contacts stay open and the heater never comes on.',
        circuit: thermostatHeater,
        fault: { type: 'setting', part: 'thermostat', setting: 'setTemperature', value: 10 },
      },
      {
        id: 'toaster-element-loose',
        question: 'The toaster never gets warm. Which wire is wrong?',
        hint: 'Check the wires to both terminals of the heating element.',
        explain:
          'The Wire from the thermostat goes to the breadboard, not to the heating element. No current can flow through it, so the toast stays cold.',
        circuit: toaster,
        fault: {
          type: 'wrongPin',
          link: ['thermostat.2', 'heater.live'],
          end: 'to',
          wrong: 'bb:j60',
        },
      },
      {
        id: 'immersion-timer-unplugged',
        question:
          'It is past the time switch’s on time, but the water stays cold. Which wire is wrong?',
        hint: 'Follow the live from the time switch to the immersion heater.',
        explain:
          'The Wire from the time switch goes to the breadboard, not to the heater’s terminal. The time switch closes, but the heater gets nothing.',
        circuit: immersion,
        fault: { type: 'wrongPin', link: ['timer.2', 'heater.live'], end: 'to', wrong: 'bb:j60' },
      },
      {
        id: 'incubator-keep-cool',
        question: 'The incubator stays cold, and the eggs will not hatch. Which part is set wrong?',
        hint: 'Look at the thermostat’s Action.',
        explain:
          'The thermostat is set to keep cool. It only closes when it is warmer than 37 °C, so the heater never comes on. It should keep warm.',
        circuit: incubator,
        fault: { type: 'setting', part: 'thermostat', setting: 'mode', value: 'cooling' },
      },
      {
        id: 'fridge-keep-warm',
        question:
          'The fridge is warm inside, but the compressor will not run. Which part is set wrong?',
        hint: 'A fridge’s thermostat should close when it is too warm.',
        explain:
          'The thermostat is set to keep warm. At 20 °C it is far above 4 °C, so it stays open. A fridge needs it to keep cool.',
        circuit: fridge,
        fault: { type: 'setting', part: 'thermostat', setting: 'mode', value: 'heating' },
      },
    ],
  },
  {
    id: 'solar-and-backup-faults',
    issue: 201,
    title: 'Solar and backup faults',
    summary: 'Solar panels, a battery backup and a generator. Find what keeps the lamp dark.',
    questions: [
      {
        id: 'solar-lamp-unplugged',
        question: 'The sun is shining, but the solar lamp is dark. Which wire is wrong?',
        hint: 'Follow the live from the inverter to the lamp.',
        explain:
          'The Wire from the inverter goes to the breadboard, not to the lamp’s terminal. The inverter runs, but the lamp gets nothing.',
        circuit: solar(100, 25),
        fault: { type: 'wrongPin', link: ['inverter.live', 'lamp.L'], end: 'to', wrong: 'bb:j60' },
      },
      {
        id: 'roof-inverter-48',
        question:
          'The sun is shining on the roof, but the inverter will not start. Which part is set wrong?',
        hint: 'What DC voltage does the inverter expect?',
        explain:
          'The inverter is set for 48 V. A single panel gives at most about 37 V, so the inverter never sees enough to start. It should be set for 24 V.',
        circuit: solar(300, 100),
        fault: { type: 'setting', part: 'inverter', setting: 'voltage', value: '48' },
      },
      {
        id: 'backup-inverter-unplugged',
        question: 'The battery is charging, but the lamp is dark. Which wire is wrong?',
        hint: 'Follow the battery’s + to the inverter.',
        explain:
          'The Wire to the inverter’s DC input + goes to the breadboard instead. The inverter gets nothing from the battery, so the lamp stays dark.',
        circuit: backup,
        fault: {
          type: 'wrongPin',
          link: ['backup.positive', 'inverter.dcPositive'],
          end: 'to',
          wrong: 'bb:j60',
        },
      },
      {
        id: 'changeover-off',
        question:
          'There is a power cut and the generator is running, but the house is dark. Which part is set wrong?',
        hint: 'Which way is the changeover switch turned?',
        explain:
          'The changeover switch is in the middle, Off position. It joins the house to neither supply. It should be turned to the generator.',
        circuit: changeover,
        fault: { type: 'setting', part: 'changeover', setting: 'position', value: 'off' },
      },
    ],
  },
];

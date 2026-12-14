/**
 * Spot-the-fault faults in more household fittings (#291): a ceiling rose, a
 * fused spur, a USB wall socket, a contactor and a shaver socket. Each
 * Circuit has a lamp, an appliance or an LED that should come on.
 */
import type { QuizSpec } from '../../types';
import { contactorOn, immersion, roseDimmer, shaverLamp, smokeAlarms, spur, usbLed } from './parts';

export const FITTING_QUIZZES: QuizSpec[] = [
  {
    id: 'household-fittings-faults',
    issue: 291,
    title: 'Household fittings faults',
    summary:
      'A ceiling rose, a fused spur, a USB socket, a contactor, a shaver socket, a smoke alarm and an immersion heater. Each has one mistake to find.',
    questions: [
      {
        id: 'rose-lamp-on-neutral',
        question:
          'The dimmer is turned full up, but the ceiling lamp stays dark. Which wire is wrong?',
        hint: 'Follow the lamp’s live back to the ceiling rose.',
        explain:
          'The lamp’s live comes from the rose’s neutral bank, so both its wires are on the neutral. It must come from the switched live, SL.',
        circuit: roseDimmer(),
        fault: { type: 'wrongPin', link: ['rose.SL2', 'lamp.L'], end: 'from', wrong: 'rose.N3' },
      },
      {
        id: 'spur-fuse-too-small',
        question:
          'The heater on the fused spur stops a moment after it starts. Which part is set wrong?',
        hint: 'Compare the heater’s current with the spur’s fuse.',
        explain:
          'A 2000 W heater draws about 8.7 A. The spur has a 3 A fuse, so it blows. This heater needs a 13 A fuse.',
        circuit: spur(13, 2000),
        fault: { type: 'setting', part: 'spur', setting: 'fuse', value: 3 },
      },
      {
        id: 'usb-led-on-ground',
        question:
          'The USB socket has power, but the LED on the breadboard stays dark. Which wire is wrong?',
        hint: 'Which of the socket’s USB pins gives the 5 V?',
        explain:
          'The Wire to the resistor comes from the socket’s GND, not its 5V. Both ends of the LED are at 0 V, so no current flows.',
        circuit: usbLed(),
        fault: {
          type: 'wrongPin',
          link: ['socket.usb5v', 'bb:a26'],
          end: 'from',
          wrong: 'socket.usbGnd',
        },
      },
      {
        id: 'contactor-24v-coil',
        question: 'The contactor burns out as soon as the power is on. Which part is set wrong?',
        hint: 'What voltage is its coil made for?',
        explain:
          'Its coil is for 24 V, but it is wired to the 230 V mains. It takes about ten times its current and burns out. It needs a 230 V coil.',
        circuit: contactorOn(),
        fault: { type: 'setting', part: 'contactor', setting: 'coilVoltage', value: '24' },
      },
      {
        id: 'shaver-lamp-to-earth',
        question: 'The mirror lamp on the shaver socket stays dark. Which wire is wrong?',
        hint: 'Is either of the socket’s outlet pins joined to earth?',
        explain:
          'The lamp’s neutral goes to the socket’s earth, not its second outlet pin. The outlet is isolated: neither pin is joined to earth, so no current can come back that way. That is what makes it safe near a bath.',
        circuit: shaverLamp(),
        fault: {
          type: 'wrongPin',
          link: ['shaver.S2', 'mirror.N'],
          end: 'from',
          wrong: 'shaver.E',
        },
      },
      {
        id: 'smoke-alarm-shorted',
        question: 'The breaker trips as soon as the smoke alarms get power. What is wrong?',
        hint: 'Look at the wires on the hall alarm’s terminals.',
        explain:
          'An extra Wire joins the hall alarm’s L to its N. That is a short circuit from live to neutral, so the breaker trips. Only the mains wires go on L and N, and the interlink goes on IC.',
        circuit: smokeAlarms(),
        fault: { type: 'extraWire', link: ['hall.L', 'hall.N'] },
      },
      {
        id: 'immersion-set-too-low',
        question:
          'The immersion heater has power, but the water never heats up. Which part is set wrong?',
        hint: 'What temperature is its thermostat set to?',
        explain:
          'Its thermostat is set to 10 °C. The water is already warmer than that, so the thermostat never turns the element on. About 60 °C is right for hot water.',
        circuit: immersion(),
        fault: { type: 'setting', part: 'immersion', setting: 'setTemperature', value: 10 },
      },
    ],
  },
];

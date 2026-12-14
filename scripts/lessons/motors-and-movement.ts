/** New Lessons: motors and movement (#265). */
import { diode, part, res, toggle } from '../templates/specs/parts';
import type { LessonSpec } from './types';

export const MOTORS_AND_MOVEMENT: LessonSpec[] = [
  {
    id: 'switching-a-motor',
    topic: 'motors-and-movement',
    supply: { def: 'battery-pack-4aa', id: 'battery' },
    parts: [
      toggle('switch', '+', 'press'),
      res('base-resistor', 'press', 'base', 2200),
      part('driver', 'darlington-npn', { base: 'base', collector: 'motor-low', emitter: '-' }),
      part('motor', 'dc-motor', { positive: '+', negative: 'motor-low' }),
      diode('flyback', 'motor-low', '+', 'rectifier-diode-3a'),
    ],
    related: [
      'missions/spin-a-motor',
      'missions/motor-and-flyback-diode',
      'quizzes/find-power-and-motion',
      'quizzes/motor-and-buzzer-faults',
    ],
    check(p) {
      p.at(0.3);
      p.expect(p.current('motor', 'armature') < 0.005, 'the motor is still with the switch off');
      p.set('switch', 'on', true);
      p.wait(1);
      const run = p.current('motor', 'armature');
      p.expect(run > 0.015 && run < 0.5, `the motor draws ${run} A running`);
      p.expect(p.voltage('motor', 'emf') > 1, 'a spinning motor makes a back voltage');
    },
    words: `
## title

Driving a motor

## summary

A transistor switches a motor, and a diode catches the kick when it stops.

## overview

A motor needs far more current than an LED. A small switch or a microcontroller pin cannot carry it. So a **transistor** does the heavy work. A tiny current into its base lets a big current flow through the motor.

A motor is also a coil of wire. When you cut the current, the coil pushes back. It makes a short, high spike of voltage. This is the **kick**. It can break the transistor.

A **flyback diode** fixes this. It sits across the motor, the wrong way round. Normally it does nothing. When the kick comes, it gives the current a safe path round the coil.

## components

- **Battery pack**: 4 × AA cells, about 6 V.
- **Switch**: stands in for a button or a microcontroller pin. It starts off.
- **Base resistor**: 2.2 kΩ. It limits the base current.
- **Darlington transistor**: a TIP120. It switches the motor.
- **DC motor**: the load.
- **Rectifier diode**: the flyback diode, across the motor.

## circuit

Press **Run**. The motor is still.

Select the switch and tick **Switch on**. The motor spins up. It takes a moment, because it has weight to move.

Switch off again. The motor coasts to a stop. The diode takes the kick, so the transistor stays safe.

## maths

The base resistor sets the base current. The Darlington needs about 1.4 V:

$$ I_B = (V − 1.4) / R_B $$

That is about {{ (battery.voltage - 1.4) / base-resistor.resistance : A }}. The transistor turns that into a much bigger motor current.

A spinning motor makes its own voltage, the **back voltage**. It pushes against the battery. So a running motor takes less current than a stalled one. Right now the motor takes {{ I(motor) }}, and its power is {{ P(motor) }}.

## deeper:speed

To change a motor's speed, switch it on and off very fast. This is **PWM**. If it is on half the time, the motor gets about half the power. The diode matters even more here, because the kick happens every cycle.
`,
  },
];

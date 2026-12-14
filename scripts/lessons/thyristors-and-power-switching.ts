/** New Lessons: thyristors and power switching (#265). */
import { button, diode, ledWithResistor, npn, part, res } from '../templates/specs/parts';
import type { LessonSpec } from './types';

export const THYRISTORS_AND_POWER_SWITCHING: LessonSpec[] = [
  {
    id: 'switching-big-loads',
    topic: 'thyristors-and-power-switching',
    supply: { def: 'dc-supply', id: 'supply', settings: { voltage: 5 } },
    parts: [
      button('button', '+', 'press'),
      res('base-resistor', 'press', 'base', 4700),
      npn('transistor', 'coil-low', 'base'),
      part('relay', 'relay', { coil1: '+', coil2: 'coil-low', com: '+', no: 'no', nc: 'nc' }),
      diode('flyback', 'coil-low', '+'),
      ...ledWithResistor('green', 'no', '-', 'green', 330),
      ...ledWithResistor('red', 'nc', '-', 'red', 330),
    ],
    related: [
      'missions/power-transistor-leds',
      'missions/relay-changeover-lights',
      'quizzes/find-power-switching-parts',
      'quizzes/power-transistor-sums',
    ],
    check(p) {
      p.at(0.3);
      p.expect(p.lit('red') && p.dark('green'), 'red first, green off');
      p.stim('button', 'pressed', true);
      p.wait(0.5);
      p.expect(p.lit('green') && p.dark('red'), 'green on and red off while pressed');
      p.stim('button', 'pressed', false);
      p.wait(0.5);
      p.expect(p.lit('red') && p.dark('green'), 'back to red after letting go');
    },
    words: `
## title

Switching big loads

## summary

A small signal works a relay, and the relay switches a separate load.

## overview

A pin or a button can only give a little current. A lamp, a motor or a heater needs a lot more. So we use a **switch that another circuit controls**.

There are two main ways.

- A **transistor** has no moving parts. It is fast and small. But it passes current one way, and it has a small voltage drop.
- A **relay** is a coil that pulls a metal contact. It has a real switch inside. It keeps the load apart from the signal. It is slower, and it clicks.

Here a transistor switches the relay's coil. The relay's contacts then switch the lights. It shows both ideas working together.

## components

- **DC supply**: 5 V.
- **Push button**: the small signal.
- **Base resistor**: 4.7 kΩ.
- **NPN transistor**: switches the relay coil.
- **Relay**: the coil pulls a contact over. COM is the middle contact. NC is closed at rest. NO closes when the coil is on.
- **Flyback diode**: across the coil, to catch the kick.
- **Two LEDs**: red on NC and green on NO. Each has a 330 Ω resistor.

## circuit

Press **Run**. The relay is at rest, so the red light is on.

Hold the button. The transistor turns on, the coil gets current and the contact swaps. Red goes out and green lights.

Let go. The relay drops back and red returns. You may see the diode catch the kick.

## maths

The button only has to carry the base current:

$$ I_B = (V − 0.7) / R_B $$

That is about {{ (supply.voltage - 0.7) / base-resistor.resistance : A }}. The coil takes far more, about 70 mA. The transistor makes up the gap.

The relay's contacts can carry up to 10 A. So one small push switches a load many times bigger than the button could. The load circuit also has its own path, apart from the coil.

## deeper:thyristor

A **thyristor** is a switch that latches. A small pulse turns it on, and it stays on until the current stops. It is used for big loads, such as mains dimmers. This simulator has no thyristor yet, so a relay or a transistor does the job here.
`,
  },
];

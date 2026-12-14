/** New Lessons: power supplies and batteries (#265). */
import { cap, ceramic, ledWithResistor, part } from '../templates/specs/parts';
import type { LessonSpec } from './types';

export const POWER_SUPPLIES_AND_BATTERIES: LessonSpec[] = [
  {
    id: 'regulated-power',
    topic: 'power-supplies-and-batteries',
    supply: { def: 'dc-supply', id: 'supply', settings: { voltage: 9 } },
    parts: [
      cap('input-cap', '+', '-', 100e-6),
      part('regulator', 'regulator-7805', { input: '+', ground: '-', output: 'v5' }),
      ceramic('output-cap', 'v5', '-', 100e-9),
      ...ledWithResistor('led', 'v5', '-', 'green', 330),
    ],
    related: ['quizzes/find-power-supply-parts', 'quizzes/what-regulators-give'],
    check(p) {
      p.at(0.5);
      p.expect(p.lit(), 'the LED is lit from the 9 V supply');
      const level = p.current('led');
      p.set('supply', 'voltage', 12);
      p.wait(0.3);
      p.near(p.current('led'), level, 0.05, 'LED current with a 12 V supply');
      p.set('supply', 'voltage', 5);
      p.wait(0.3);
      p.expect(p.current('led') < level * 0.9, 'at 5 V the regulator drops out and the LED dims');
    },
    words: `
## title

Regulated power

## summary

A 7805 regulator turns a rough supply into a steady 5 V.

## overview

A battery does not give a steady voltage. It slowly sags as it runs down. A plug-in supply can wobble too. Many circuits need the same voltage all the time.

A **voltage regulator** fixes this. The 7805 takes a higher voltage in and gives a steady 5 V out, as long as the input stays a little above 5 V.

There is a price. The regulator only holds back the extra voltage. It turns that extra into heat. This is called **wasted power**. The bigger the gap between input and output, the more heat.

The regulator also needs a **dropout**. The input must be a bit higher than the output, or the output sags too.

## components

- **DC supply**: 9 V to start with. You can change it.
- **Capacitor**: 100 µF on the input. It smooths out sudden changes.
- **7805 regulator**: three Pins. The input, the ground and a steady 5 V output.
- **Small capacitor**: 100 nF on the output. It keeps the output calm.
- **Resistor**: 330 Ω, to keep the LED safe.
- **LED**: green. It is the load.

## circuit

Press **Run**. The green LED lights from a steady 5 V.

Select the supply and change its **Voltage**. At 12 V the LED looks just the same. The regulator copes.

Now lower it to 5 V. The LED gets dimmer. The input is too low for the regulator to hold 5 V. That is the dropout.

## maths

The LED has about 2 V across it. The rest is across the resistor:

$$ I = (5 − 2) / 330 ≈ 9 mA $$

Right now {{ I(led-resistor) }} flows. The regulator drops the extra voltage. It wastes:

$$ P = (Vin − 5) × I $$

With {{ supply.voltage }} in, that is about {{ (supply.voltage - 5) * I(led-resistor) : W }}. Only {{ 5 * I(led-resistor) : W }} reaches the load.

## deeper:dropout

A 7805 needs about 2 V more at its input than it gives out. So a 7805 needs at least 7 V in. A **low-dropout** regulator needs only a few tenths of a volt more. That is why they are used with batteries: they keep working as the battery runs down, and waste less.
`,
  },
];

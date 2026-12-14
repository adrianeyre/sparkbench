/** New Lessons: resistors. Phase 1 Components only. */
import { button, led, ledWithResistor, res, toggle } from '../templates/specs/parts';
import type { LessonSpec } from './types';

export const RESISTORS: LessonSpec[] = [
  {
    id: 'preferred-values',
    topic: 'resistors',
    related: ['quizzes/resistor-colour-bands'],
    parts: [...ledWithResistor('led', '+', '-', 'red', 470)],
    check(p) {
      p.at(0.05);
      p.near(p.current('led'), (9 - 1.8) / 470, 0.1, 'the LED current');
    },
    words: `
## title

Preferred values

## summary

Resistors come in a set list of values. You pick the one closest to what you need.

## overview

Say your sums tell you to use a 480 Ω resistor. You will not find one in the shop. Resistors are made in a fixed list of values, called **preferred values**.

The most common list is the **E12** series. It has twelve steps in each tenfold jump:

- 10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82

Then it starts again ten times bigger: 100, 120, 150 and so on. So you can buy 470 Ω and 560 Ω, but not 500 Ω.

Each step is about a fifth bigger than the one before. That is close enough for almost every job.

## components

- **Battery**: 9 V.
- **Resistor**: 470 Ω, the closest E12 value to 480 Ω.
- **LED**: red.

## circuit

Press **Run**. Select the resistor and open its **Resistance** list. Only the preferred values are there.

Try the steps either side of 470 Ω: 390 Ω and 560 Ω. The LED hardly changes. A small step in resistance makes only a small step in current.

## maths

For 15 mA through a red LED, the sum gives:

$$ R = (9 − 1.8) / 0.015 = 480 $$

The nearest E12 value is 470 Ω. With a {{ led-resistor.resistance }} resistor, the current is:

$$ I = {{ V(led-resistor) }} / {{ led-resistor.resistance }} = {{ V(led-resistor) / led-resistor.resistance : A }} $$

That is very close to the 15 mA we wanted.

## deeper:why-these-numbers

The E series are geometric: E12 values are the twelfth roots of ten, 10^(n/12), rounded to two figures (so 3.16 became 3.3 and 4.64 became 4.7 for historical reasons). Each step is about 21 % bigger than the last, which matches the old ±10 % tolerance: every possible resistance falls within tolerance of some E12 value, so nothing in between was worth making. Tighter tolerances use finer series: E24 for ±5 %, E96 for ±1 %, E192 for ±0.5 % and better.
`,
  },
  {
    id: 'resistor-tolerance',
    topic: 'resistors',
    related: ['quizzes/resistor-colour-bands'],
    parts: [...ledWithResistor('led', '+', '-', 'green', 1000)],
    check(p) {
      p.at(0.05);
      p.near(p.current('led'), (9 - 2) / 1000, 0.1, 'the LED current');
    },
    words: `
## title

Resistor tolerance

## summary

No resistor is exactly its marked value. The tolerance tells you how far off it might be.

## overview

Factories can't make every resistor perfect. A resistor marked 1 kΩ might really be 990 Ω, or 1030 Ω.

The **tolerance** tells you the most it can be off by. It is given as a percent. Most resistors today are ±5 % or ±1 %. On the colour code, a gold band means ±5 % and a brown band means ±1 %.

So a 1 kΩ resistor at ±5 % can be anything from 950 Ω to 1050 Ω. For an LED, that makes no difference you could see. For a clock or a measuring circuit, it might matter a lot.

## components

- **Battery**: 9 V.
- **Resistor**: 1 kΩ.
- **LED**: green.

## circuit

Press **Run** and select the LED. Note its current: about 7 mA.

Now open the app's settings and turn on **Component tolerances**. Run again. Each part now gets a real value, a little off from what it is marked. Select the resistor to see its true value. The current moves a little, but the LED looks the same.

## maths

For ±5 %, find 5 % of the marked value:

$$ 0.05 × 1000 = 50 $$

So the true value is somewhere from 950 Ω to 1050 Ω. The current then lies between:

$$ I = 7 / 1050 ≈ 0.0067 $$

$$ I = 7 / 950 ≈ 0.0074 $$

Right now the LED has {{ I(led) }} through it.

## deeper:stacking-up

When several toleranced parts combine, the errors can add. A divider made of two ±5 % resistors can be off by nearly ±5 % in its ratio in the worst case (one high, one low). Designers either do a worst-case analysis, use a statistical root-sum-square estimate (errors are rarely all at their limits at once), or add a trimmer to calibrate. Tolerance is only one error: resistance also drifts with temperature (the temperature coefficient, in ppm/°C) and with age.
`,
  },
  {
    id: 'combining-resistors',
    topic: 'resistors',
    parts: [
      res('r1', '+', 'mid', 1000),
      res('r2', 'mid', 'led-a', 1000),
      res('r3', 'mid', 'led-a', 1000),
      led('led', 'led-a', '-', 'yellow'),
    ],
    check(p) {
      p.at(0.05);
      p.near(p.current('led'), (9 - 2) / 1500, 0.1, 'the LED current');
    },
    words: `
## title

Making a value from a few resistors

## summary

Join resistors in series and in parallel to make a value you don't have.

## overview

Say you need 1.5 kΩ, but your box only has 1 kΩ resistors. You can still make it.

Two 1 kΩ resistors side by side, in **parallel**, act like 500 Ω. Put one more 1 kΩ in **series** with that pair. Now the total is 1000 + 500 = 1500 Ω.

You work it out in steps. First find each parallel group. Then add up everything in the row. Makers do this all the time when the right value is missing.

## components

- **Battery**: 9 V.
- **Resistor R1**: 1 kΩ, in series.
- **Resistors R2 and R3**: 1 kΩ each, side by side.
- **LED**: yellow.

## circuit

Press **Run**. The LED glows with about 4.7 mA, the same as through a single 1.5 kΩ resistor.

Select R2 and R3 to see their currents. Each one carries half of the current that goes through R1.

Change R3 to 1 MΩ. Hardly any current takes that path now, so the pair acts like R2 alone. The total is about 2 kΩ and the LED dims.

## maths

The parallel pair first:

$$ R_23 = R_2 × R_3 / (R_2 + R_3) = {{ r2.resistance * r3.resistance / (r2.resistance + r3.resistance) : Ω }} $$

Then add R1 in series:

$$ R = R_1 + R_23 = {{ r1.resistance + r2.resistance * r3.resistance / (r2.resistance + r3.resistance) : Ω }} $$

A yellow LED takes about 2 V, so about 7 V is left for the resistors. The LED has {{ I(led) }} through it.

## deeper:more-tricks

Equal resistors give easy fractions: n in series give n·R, n in parallel give R/n, so 1 kΩ parts alone can make 250 Ω, 333 Ω, 500 Ω, 1.5 kΩ, 2 kΩ, 3 kΩ and many more. Combinations also share heat: four 0.25 W resistors in a 2 × 2 series-parallel block have the same resistance as one, but can dissipate 1 W. And a series pair of ±5 % parts often lands closer to the target than either alone, because random errors partly cancel.
`,
  },
  {
    id: 'one-resistor-per-led',
    topic: 'resistors',
    parts: [
      res('shared', '+', 'node', 330),
      led('shared-red', 'node', '-', 'red'),
      led('shared-blue', 'node', '-', 'blue'),
      ...ledWithResistor('own-red', '+', '-', 'red', 470),
      ...ledWithResistor('own-blue', '+', '-', 'blue', 390),
    ],
    check(p) {
      p.at(0.05);
      p.expect(p.lit('shared-red'), 'the red LED on the shared resistor lights');
      p.expect(p.dark('shared-blue'), 'the blue LED on the shared resistor stays dark');
      p.expect(p.lit('own-red') && p.lit('own-blue'), 'LEDs with their own resistors both light');
    },
    words: `
## title

One resistor for each LED

## summary

LEDs side by side should each have their own resistor. If they share one, the current is not shared fairly.

## overview

You might try to save a part by giving two LEDs one resistor. It seems fine, but it is not.

LEDs in parallel all get the same voltage. A red LED lights at about 1.8 V. A blue one needs about 3 V. With both joined, the red one holds the voltage at 1.8 V. That is too low for the blue one, so it never lights. The red one takes all the current.

Even two LEDs of the same colour don't share well. One always lights at a slightly lower voltage, so it takes more of the current.

The fix is easy. Give each LED its own resistor. Then each one sets its own current.

## components

- **Battery**: 9 V.
- **Shared resistor**: 330 Ω, feeding a red LED and a blue LED side by side.
- **Red LED** with its own 470 Ω resistor.
- **Blue LED** with its own 390 Ω resistor.

## circuit

Press **Run**. On the shared resistor, only the red LED lights. The blue one stays dark.

The other two LEDs each have their own resistor, and both light well.

Change the colour of the shared red LED to blue. Now both shared LEDs are blue, and both light.

## maths

The shared LEDs sit at the red LED's voltage, {{ V(shared-red) }}. The blue one needs about 3 V, so it gets {{ I(shared-blue) }}, which is next to nothing.

With its own resistor, each LED gets its own current:

$$ I_red = {{ V(own-red-resistor) }} / {{ own-red-resistor.resistance }} = {{ V(own-red-resistor) / own-red-resistor.resistance : A }} $$

$$ I_blue = {{ V(own-blue-resistor) }} / {{ own-blue-resistor.resistance }} = {{ V(own-blue-resistor) / own-blue-resistor.resistance : A }} $$

## deeper:thermal-runaway

An LED's forward voltage falls by about 2 mV per °C as it warms. In a parallel group sharing one resistor, the LED taking the most current heats up, its voltage drops, and it takes even more: a positive-feedback loop called current hogging or thermal runaway, which can burn out LEDs one after another. Individual ballast resistors provide negative feedback that swamps these small differences. High-power lighting instead puts LEDs in series strings driven by a constant-current driver.
`,
  },
  {
    id: 'matching-led-brightness',
    topic: 'resistors',
    parts: [
      ...ledWithResistor('red', '+', '-', 'red', 470),
      ...ledWithResistor('blue', '+', '-', 'blue', 390),
    ],
    check(p) {
      p.at(0.05);
      p.near(p.current('blue'), p.current('red'), 0.15, 'the blue LED current');
    },
    words: `
## title

Matching LED currents

## summary

LEDs of different colours need different resistors to get the same current.

## overview

Each LED colour takes a different voltage. Red takes about 1.8 V. Blue and white take about 3 V.

The resistor gets whatever voltage is left over. With a blue LED, less is left over. So for the same current, a blue LED needs a smaller resistor than a red one.

This matters when you want a row of coloured LEDs to look even. You can't just use the same resistor for all of them.

## components

- **Battery**: 9 V.
- **Red LED** with a 470 Ω resistor.
- **Blue LED** with a 390 Ω resistor.

## circuit

Press **Run**. Select each LED and look at its current. Both are about 15 mA.

Now set the blue LED's resistor to 470 Ω, the same as the red one. Its current drops to about 13 mA. Same resistor, less current.

## maths

The resistor for each LED is the voltage left over, over the current we want:

$$ R = (V − V_LED) / I $$

For 15 mA, red needs (9 − 1.8) / 0.015 = 480, so 470 Ω. Blue needs:

$$ R = (9 − 3) / 0.015 = 400 $$

The nearest value is 390 Ω. Right now the red LED has {{ I(red) }} and the blue one has {{ I(blue) }}.

## deeper:equal-current-is-not-equal-light

Equal current doesn't mean equal brightness. Luminous efficacy varies widely between colours and the eye's sensitivity peaks at green (555 nm), so a green LED at 10 mA can look far brighter than a red or blue one at the same current. Datasheets give luminous intensity in millicandela at a test current; to balance colours by eye, designers scale each current by the ratio of intensities, and RGB lighting adds per-channel calibration.
`,
  },
  {
    id: 'shunt-resistors',
    topic: 'resistors',
    parts: [
      res('resistor', '+', 'led-a', 470),
      led('led', 'led-a', 'low', 'red'),
      res('shunt', 'low', '-', 10),
    ],
    check(p) {
      p.at(0.05);
      p.near(p.live('V(shunt) / shunt.resistance'), p.current('led'), 0.01, 'the shunt reading');
    },
    words: `
## title

Sensing current with a resistor

## summary

A small resistor in the loop turns the current into a voltage you can measure.

## overview

Voltage is easy to measure. You just touch two probes across a part. Current is harder, because you have to break the loop.

Here is a neat trick. Put a small resistor in the loop. It is called a **shunt**. All the current flows through it. By Ohm's law, the voltage across it is the current times its resistance. So if you measure the voltage, you know the current.

The shunt must be small, so it takes very little of the battery's voltage. Here it is just 10 Ω. Chargers, power banks and meters all use this trick.

## components

- **Battery**: 9 V.
- **Resistor**: 470 Ω, to set the LED current.
- **LED**: red.
- **Shunt resistor**: 10 Ω, between the LED and −.

## circuit

Press **Run**. Open the **Multimeter**, set it to **DC volts**, and put the probes across the shunt. It reads about 0.15 V.

Divide by 10 Ω and you get 0.015 A, or 15 mA. Select the LED to check: it has the same current.

Change the 470 Ω resistor to 1 kΩ. The shunt voltage falls, because less current flows.

## maths

Ohm's law, turned round, gives the current from the shunt voltage:

$$ I = V_shunt / R_shunt = {{ V(shunt) }} / {{ shunt.resistance }} = {{ V(shunt) / shunt.resistance : A }} $$

The simulator measures {{ I(led) }} through the LED, the same current.

## deeper:low-side-high-side

A shunt between the load and ground is "low-side" sensing: easy to measure with respect to ground, but the load is no longer at true ground potential. A "high-side" shunt sits in the supply line and needs a differential or current-sense amplifier, since both its ends are near the supply voltage. Real shunts are chosen so full-scale current gives 50–100 mV, and four-terminal (Kelvin) shunts keep the lead resistance out of the measurement.
`,
  },
  {
    id: 'resistance-of-wires',
    topic: 'resistors',
    parts: [
      res('resistor', '+', 'led-a', 220),
      led('led', 'led-a', 'far', 'green'),
      res('wire1', 'far', 'w1', 220),
      res('wire2', 'w1', 'w2', 220),
      res('wire3', 'w2', '-', 220),
      toggle('short-wire', 'far', '-'),
    ],
    check(p) {
      p.at(0.05);
      const long = p.current('led');
      p.near(long, (9 - 2) / 880, 0.12, 'the current through the long wire');
      p.set('short-wire', 'on', true);
      p.wait(0.05);
      p.expect(p.current('led') > 3 * long, 'the short wire lets much more current flow');
    },
    words: `
## title

Long wires, thin wires

## summary

Every wire has some resistance. A long, thin wire has more than a short, thick one.

## overview

We often pretend a wire has no resistance at all. For short wires, that is nearly true. But all metal fights the current a little.

A **longer** wire has more resistance. The charge has further to squeeze through. Twice the length gives twice the resistance.

A **thicker** wire has less resistance. There is more room for the charge to flow. This is why a cooker or a car starter motor uses thick cables.

What the wire is made of matters too. Copper is very good. Steel is worse. Nichrome, used in toasters, is worse still, so it gets hot.

## components

- **Battery**: 9 V.
- **Resistor**: 220 Ω, to keep the LED safe.
- **LED**: green.
- **Three 220 Ω resistors**: they stand in for a very long, thin wire back to −.
- **Toggle switch**: a short, thick wire that skips the long one. It starts off.

## circuit

Press **Run**. The current has to go the long way, through all three wire resistors. The LED is dim.

Select the switch and tick **Switch on**. Now the current takes the short cut, which has almost no resistance. The LED gets much brighter.

## maths

The long wire adds its resistance to the loop:

$$ R = R + R_wire = 220 + 3 × 220 = 880 $$

With the switch off, the current is about:

$$ I = 7 / 880 ≈ 0.008 $$

Right now the LED has {{ I(led) }} through it.

## deeper:resistivity

A uniform wire's resistance is R = ρL / A: resistivity ρ times length over cross-sectional area. Copper's ρ is about 1.7 × 10⁻⁸ Ω·m, so 1 m of 0.5 mm² wire is about 0.034 Ω; nichrome is roughly 65 times worse. Our 660 Ω "wire" would need around 20 km of that copper. In real circuits wire resistance matters for high currents (voltage drop and heating in cables) and long runs, which is why power is sent over long distances at high voltage and low current.
`,
  },
  {
    id: 'resistors-as-protectors',
    topic: 'resistors',
    related: ['missions/why-resistors-matter'],
    parts: [
      res('resistor', '+', 'led-a', 470),
      led('led', 'led-a', '-', 'red'),
      button('button', 'led-a', '-'),
    ],
    check(p) {
      p.at(0.05);
      p.expect(p.lit('led'), 'the LED lights');
      p.stim('button', 'pressed', true);
      p.wait(0.05);
      p.expect(p.dark('led'), 'the button turns the LED off');
      p.near(p.current('resistor'), 9 / 470, 0.05, 'the resistor current while pressed');
    },
    words: `
## title

A resistor as a guard

## summary

A resistor in the supply line keeps the current safe, even when something goes wrong.

## overview

A **short circuit** is a path with almost no resistance. If it goes straight across a battery, a huge current flows. Wires get hot and the battery is ruined.

A resistor in the line stops this. However the parts after it are joined, the current can never be more than the battery voltage over the resistor.

In this circuit, a button sits across the LED. Pressing it makes a short across the LED. The LED goes out, as the current takes the easy path. But the 470 Ω resistor is still in the way, so the current stays small and safe.

## components

- **Battery**: 9 V.
- **Resistor**: 470 Ω, the guard.
- **LED**: red.
- **Push button**: across the LED.

## circuit

Press **Run**. The LED lights.

Select the button and hold **Press and hold**. The LED goes out. Select the resistor: it now has the full 9 V across it, and about 19 mA flows. That is safe.

Try a much smaller resistor, such as 22 Ω, and press again. The resistor gets too hot. The guard has to be big enough.

## maths

With the button pressed, the resistor has the whole battery across it. The current is:

$$ I = V / R = 9 / {{ resistor.resistance }} = {{ 9 / resistor.resistance : A }} $$

The power in the resistor is:

$$ P = V^2 / R = 81 / {{ resistor.resistance }} = {{ 81 / resistor.resistance : W }} $$

That is below the 0.5 W it can take. Right now the resistor carries {{ I(resistor) }}.

## deeper:fuses-and-ptc

A series resistor is the simplest current limiter, but it wastes power all the time and sets a hard ceiling on normal current too. Fuses and polyfuses (PTC resettable fuses) do better for power circuits: near-zero resistance normally, open or high resistance under a fault. Series resistors remain standard where currents are small anyway, such as protecting microcontroller pins, LED inputs and sensor lines against shorts and wiring mistakes.
`,
  },
  {
    id: 'kilohms-and-megohms',
    topic: 'resistors',
    parts: [...ledWithResistor('led', '+', '-', 'red', 10000)],
    check(p) {
      p.at(0.05);
      p.near(p.current('led'), (9 - 1.7) / 10000, 0.12, 'the LED current');
      p.set('led-resistor', 'resistance', 1000000);
      p.wait(0.05);
      p.expect(p.dark('led'), 'a megohm lets almost no current through');
    },
    words: `
## title

Kilohms and megohms

## summary

Big resistances are written with k and M, just as big distances use kilometres.

## overview

Resistors come in a huge range, from less than 1 Ω up to millions of ohms. Writing all those zeros is a pain. So we use short words in front:

- **k** means kilo, a thousand. 10 kΩ is 10 000 Ω.
- **M** means mega, a million. 1 MΩ is 1 000 000 Ω.

Current has small units too. **m** means milli, a thousandth. **µ** means micro, a millionth. So 1 mA is 0.001 A.

On a parts list or a diagram you may see 4k7. That means 4.7 kΩ. The letter takes the place of the dot.

## components

- **Battery**: 9 V.
- **Resistor**: 10 kΩ.
- **LED**: red.

## circuit

Press **Run**. The LED glows faintly, with less than 1 mA.

Change the resistor to 1 kΩ. Ten times less resistance gives about ten times the current. Now try 100 kΩ and then 1 MΩ. The current falls to a few microamps, and the LED is dark.

## maths

With 10 kΩ:

$$ I = 7.2 / 10000 = 0.00072 $$

That is 0.72 mA, or 720 µA. With the resistor at {{ led-resistor.resistance }}, the LED has:

$$ I = {{ I(led) }} $$

## deeper:si-prefixes

SI prefixes step by factors of 1000: pico (10⁻¹²), nano (10⁻⁹), micro (10⁻⁶), milli (10⁻³), kilo (10³), mega (10⁶), giga (10⁹). Capacitors use pF, nF and µF; resistors use Ω, kΩ and MΩ. The "4k7" style (also R47 for 0.47 Ω, 2M2 for 2.2 MΩ) comes from IEC 60062 and exists because a decimal point can vanish in a smudged printout or photocopy, turning 4.7 k into 47 k.
`,
  },
];

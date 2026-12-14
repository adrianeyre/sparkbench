/** New Lessons: op-amps and comparators. */
import { cap, led, ledWithResistor, part, pot, res, toggle } from '../templates/specs/parts';
import type { Probe } from './probe';
import type { LessonSpec } from './types';

/** An op-amp's output: the drop across its load resistor and LED. */
const out = (p: Probe, resistor = 'resistor', ledId = 'led') =>
  p.voltage(resistor) + p.voltage(ledId, 'd');
/** A knob's wiper voltage above −: the drop across its lower part. */
const wiper = (p: Probe, id = 'knob') => Math.abs(p.voltage(id, 'r1'));

/** Times the LED turned on so far. */
function turnOns(p: Probe, ledId = 'led'): number {
  let count = 0;
  let lit = false;
  for (const s of p.run.samples) {
    const now = Math.abs(s.elements[`${ledId}/d`]!.current) > 1e-3;
    if (now && !lit) count += 1;
    lit = now;
  }
  return count;
}

export const OP_AMPS_AND_COMPARATORS: LessonSpec[] = [
  {
    id: 'inverting-amplifiers',
    topic: 'op-amps-and-comparators',
    related: ['quizzes/predict-the-output'],
    parts: [
      part('op-amp', 'dual-op-amp', { '8': '+', '4': '-', '3': 'mid', '2': 'sum', '1': 'out' }),
      pot('knob', '-', 'wiper', '+', 10000),
      res('rin', 'wiper', 'sum', 10000),
      res('rf', 'out', 'sum', 10000),
      res('mid-top', '+', 'mid', 10000),
      res('mid-bottom', 'mid', '-', 10000),
      res('resistor', 'out', 'led-a', 470),
      led('led', 'led-a', '-', 'blue'),
    ],
    check(p) {
      p.at(0.05);
      p.near(out(p), 4.5, 0.05, 'output with the knob in the middle');
      p.set('knob', 'wiper', 0.65);
      p.wait(0.05);
      const vin = wiper(p);
      p.near(out(p), 4.5 - (vin - 4.5), 0.06, 'output with the knob turned up');
    },
    words: `
## title

Inverting amplifiers

## summary

An op-amp that turns its input upside down: when the input goes up, the output goes down.

## overview

An **op-amp** is a chip with two inputs, **+** and **−**, and one output. It does one simple thing. It moves its output until its two inputs are at the same voltage.

Here the + input is held at 4.5 V, half the battery. The knob's voltage comes in through a resistor to the − input. A second resistor, the **feedback** resistor, goes from the output back to the − input.

Say the knob goes up by 1 V. To keep the − input at 4.5 V, the op-amp must pull its output **down** by 1 V. So the output is a mirror image of the input. That is why it is called **inverting**.

## components

- **Battery**: 9 V.
- **Op-amp**: an LM358, which has two op-amps inside. We use one.
- **Two 10 kΩ resistors**: a divider that makes 4.5 V for the + input.
- **Potentiometer**: the knob that sets the input voltage.
- **Input resistor**: 10 kΩ, from the knob to the − input.
- **Feedback resistor**: 10 kΩ, from the output to the − input.
- **Resistor**: 470 Ω, and a blue **LED** on the output.

## circuit

Press **Run**. The knob is in the middle, at 4.5 V. The output is 4.5 V too.

Select the knob and turn **Knob position** up. The LED gets **dimmer**, because the output goes down. Turn it down and the LED gets brighter.

Now make the feedback resistor 22 kΩ. The same turn of the knob now moves the output about twice as far.

## maths

The gain is set by the two resistors. It tells you how far the output moves, the other way, for each volt the input moves:

$$ gain = R_f / R_in = {{ rf.resistance }} / {{ rin.resistance }} = {{ rf.resistance / rin.resistance }} $$

The output moves away from 4.5 V by the gain times how far the input has moved:

$$ V_out = 4.5 − (R_f / R_in) × (V_in − 4.5) $$

Right now {{ I(led) }} flows through the LED.

## deeper:virtual-earth

Because the op-amp holds its − input at the same voltage as its + input, the − input is called a virtual earth (here, a virtual 4.5 V). The input current is therefore (V_in − 4.5) / R_in, and since almost none of it can enter the op-amp's input, all of it flows on through R_f: V_out − 4.5 = −I × R_f. That is where −R_f / R_in comes from. The input resistance the source sees is simply R_in, much lower than a non-inverting amplifier's, so the knob is loaded a little.
`,
  },
  {
    id: 'op-amp-saturation',
    topic: 'op-amps-and-comparators',
    parts: [
      part('op-amp', 'dual-op-amp', { '8': '+', '4': '-', '3': 'in', '2': 'fb', '1': 'out' }),
      pot('knob', '-', 'in', '+', 10000),
      res('rf', 'out', 'fb', 22000),
      res('rg', 'fb', '-', 10000),
      res('resistor', 'out', 'led-a', 1000),
      led('led', 'led-a', '-', 'green'),
    ],
    check(p) {
      p.set('knob', 'wiper', 0.15);
      p.at(0.05);
      p.near(out(p), 3.2 * wiper(p), 0.05, 'output in the straight part');
      p.set('knob', 'wiper', 0.5);
      p.wait(0.05);
      p.expect(out(p) < 8 && out(p) > 7, `output stops below the supply (${out(p).toFixed(2)} V)`);
    },
    words: `
## title

Hitting the rails

## summary

An op-amp's output can never go past its supply. Ask for too much, and it gets stuck.

## overview

An amplifier makes a small voltage bigger. This one has a **gain** of 3.2. Put in 1 V and you get 3.2 V out.

But the op-amp gets all its power from the battery. Its output can never go higher than the battery's + or lower than its −. We call these the **rails**. In fact, this op-amp can only get to about 1.5 V from each rail.

So with a 9 V battery, the output tops out at about 7.5 V. Ask for 10 V or 14 V, and you still get 7.5 V. The output is stuck flat. We say it has **saturated**, or **clipped**.

## components

- **Battery**: 9 V.
- **Op-amp**: one half of an LM358.
- **Potentiometer**: the knob that sets the input voltage.
- **Feedback resistors**: 22 kΩ and 10 kΩ. They set the gain to 3.2.
- **Resistor**: 1 kΩ, and a green **LED** on the output.

## circuit

Press **Run**. The knob is in the middle, so the input is 4.5 V. Times 3.2 is 14.4 V. That is more than the battery has, so the output is stuck at about 7.5 V.

Select the knob and turn **Knob position** down to 0.1. Now the input is about 0.9 V, and the output is about 2.9 V. Turn the knob up slowly. The LED brightens, then stops changing past about 0.25.

## maths

The gain of this amplifier is:

$$ gain = 1 + R_f / R_g = 1 + {{ rf.resistance }} / {{ rg.resistance }} = {{ 1 + rf.resistance / rg.resistance }} $$

The output is the gain times the input:

$$ V_out = gain × V_in $$

But it can only go up to about:

$$ V_max ≈ V − 1.5 = {{ battery.voltage - 1.5 : V }} $$

Right now {{ I(led) }} flows through the LED.

## deeper:rail-to-rail

The 1.5 V of headroom comes from the LM358's output stage, a Darlington-style arrangement that cannot pull closer to the positive rail. (It can actually get near the negative rail at light loads, though the simulated model treats both sides alike.) "Rail-to-rail" op-amps such as the MCP6002 use complementary common-source output transistors and get within tens of millivolts of both rails, which matters at low supply voltages like 3.3 V. Audio that clips sounds harsh because flattening the tops of a wave adds many new harmonics.
`,
  },
  {
    id: 'summing-amplifiers',
    topic: 'op-amps-and-comparators',
    parts: [
      part('op-amp', 'dual-op-amp', { '8': '+', '4': '-', '3': 'mid', '2': 'sum', '1': 'out' }),
      pot('knob-a', '-', 'wa', '+', 1000),
      pot('knob-b', '-', 'wb', '+', 1000),
      res('ra', 'wa', 'sum', 10000),
      res('rb', 'wb', 'sum', 10000),
      res('rf', 'out', 'sum', 10000),
      res('mid-top', '+', 'mid', 10000),
      res('mid-bottom', 'mid', '-', 10000),
      res('resistor', 'out', 'led-a', 470),
      led('led', 'led-a', '-', 'yellow'),
    ],
    check(p) {
      const expected = () => 3 * 4.5 - wiper(p, 'knob-a') - wiper(p, 'knob-b');
      p.at(0.05);
      p.near(out(p), expected(), 0.05, 'output with both knobs centred');
      p.set('knob-a', 'wiper', 0.6);
      p.wait(0.05);
      p.near(out(p), expected(), 0.05, 'output with A turned up');
      p.expect(out(p) < 4, 'turning A up lowers the output');
      p.set('knob-b', 'wiper', 0.4);
      p.wait(0.05);
      p.near(out(p), 4.5, 0.05, 'B turned down by the same amount cancels it');
    },
    words: `
## title

Summing amplifiers

## summary

An op-amp can add voltages together. This is how a sound mixer blends many inputs into one.

## overview

The **Inverting amplifiers** Lesson used one input resistor. What if we add a second one, from a second knob?

The op-amp still keeps its − input at 4.5 V. So each input pushes its own current through its own resistor. All those currents meet at the − input, and they all have to leave through the feedback resistor.

So the output moves by the **sum** of what each input asks for. Turn knob A up by 1 V and the output falls by 1 V. Turn knob B up by 1 V too, and it falls by 2 V in all. A sound mixer in a studio works this way, with one input for each microphone.

## components

- **Battery**: 9 V.
- **Op-amp**: one half of an LM358.
- **Two 10 kΩ resistors**: a divider that makes 4.5 V for the + input.
- **Knob A** and **knob B**: two potentiometers, the two inputs.
- **Two input resistors**: 10 kΩ each, one from each knob.
- **Feedback resistor**: 10 kΩ.
- **Resistor**: 470 Ω, and a yellow **LED** on the output.

## circuit

Press **Run**. Both knobs are in the middle, so the output is 4.5 V.

Select knob A and turn **Knob position** up to 0.6. The output falls by about 0.9 V, and the LED dims. Now select knob B and turn it down to 0.4. B now asks for 0.9 V more. The two cancel, and the output is back at 4.5 V.

Make the resistor from knob B bigger. Now B counts for less in the mix.

## maths

With all three resistors the same, each input counts the same. The output is:

$$ V_out = 3 × 4.5 − V_A − V_B $$

With both knobs at 4.5 V, that gives 13.5 − 9 = 4.5 V.

Each input has its own weight, set by its own resistor:

$$ weight of A = R_f / R_A = {{ rf.resistance / ra.resistance }} $$

$$ weight of B = R_f / R_B = {{ rf.resistance / rb.resistance }} $$

Right now {{ I(led) }} flows through the LED.

## deeper:weighted-sums

With different input resistors the circuit computes a weighted sum, V_out = −R_f × (V_A/R_A + V_B/R_B + …), relative to the reference. Choose R, R/2, R/4 and R/8 for four switched inputs and the output is proportional to a 4-bit binary number: a simple digital-to-analogue converter. Because the summing node is a virtual earth, the inputs don't interact; turning one fader doesn't change the level of another, which is exactly what a mixer needs.
`,
  },
  {
    id: 'difference-amplifiers',
    topic: 'op-amps-and-comparators',
    parts: [
      part('op-amp', 'dual-op-amp', { '8': '+', '4': '-', '3': 'p', '2': 'n', '1': 'out' }),
      pot('knob-a', '-', 'wa', '+', 10000),
      pot('knob-b', '-', 'wb', '+', 10000),
      res('ra', 'wa', 'p', 100000),
      res('rg', 'p', '-', 100000),
      res('rb', 'wb', 'n', 100000),
      res('rf', 'out', 'n', 100000),
      res('resistor', 'out', 'led-a', 470),
      led('led', 'led-a', '-', 'red'),
    ],
    check(p) {
      p.set('knob-a', 'wiper', 0.8);
      p.set('knob-b', 'wiper', 0.3);
      p.at(0.05);
      p.near(out(p), wiper(p, 'knob-a') - wiper(p, 'knob-b'), 0.05, 'output is A − B');
      p.set('knob-b', 'wiper', 0.5);
      p.wait(0.05);
      p.near(out(p), wiper(p, 'knob-a') - wiper(p, 'knob-b'), 0.05, 'output follows B');
    },
    words: `
## title

Difference amplifiers

## summary

An op-amp with four equal resistors gives out the difference between two voltages.

## overview

Sometimes the voltage itself does not matter. What matters is the **gap** between two voltages. A sensor bridge is like this. So is the signal on a long cable, where noise hits both wires the same.

A **difference amplifier** gives out A minus B. Input A goes to the + side through a pair of resistors. Input B goes to the − side, with a feedback resistor from the output. When all four resistors match, the output is just A − B.

Raise both inputs by the same amount and the output does not move. Only the difference counts.

## components

- **Battery**: 9 V.
- **Op-amp**: one half of an LM358.
- **Knob A** and **knob B**: two potentiometers, the two inputs.
- **Four resistors**: 100 kΩ each.
- **Resistor**: 470 Ω, and a red **LED** on the output.

## circuit

Press **Run**. Knob A is at 0.8 (about 7.2 V) and knob B at 0.3 (about 2.7 V). The output is the gap, about 4.5 V.

Select knob B and turn **Knob position** up to 0.5. The gap shrinks to about 2.7 V, and the LED dims. Now turn both knobs up a little, by the same amount. The output hardly moves.

This op-amp cannot go below about 1.5 V, so keep A above B by at least that much.

## maths

With all four resistors the same:

$$ V_out = V_A − V_B $$

The op-amp makes this happen by holding its two inputs at the same voltage. Right now the output resistor has {{ V(resistor) }} across it, and {{ I(led) }} flows through the LED.

## deeper:common-mode-rejection

The difference amplifier's ability to ignore a voltage common to both inputs is its common-mode rejection ratio (CMRR). It depends on resistor matching: with 1 % resistors the worst-case CMRR is only about 34 dB. Instrumentation amplifiers (such as the INA128) put a voltage follower in front of each input, so the sources aren't loaded by the 100 kΩ resistors, and use laser-trimmed resistor networks for a CMRR above 100 dB. They are the standard way to read strain gauges, thermocouples and ECG electrodes.
`,
  },
  {
    id: 'schmitt-triggers',
    topic: 'op-amps-and-comparators',
    parts: [
      part('comparator', 'comparator', {
        vcc: '+',
        gnd: '-',
        in1p: 'ref',
        in1m: 'in',
        out1: 'out',
      }),
      pot('knob', '-', 'in', '+', 10000),
      res('ref-top', '+', 'ref', 10000),
      res('ref-bottom', 'ref', '-', 10000),
      res('feedback', 'out', 'ref', 47000),
      res('pull-up', '+', 'out', 10000),
      res('resistor', '+', 'led-a', 1000),
      led('led', 'led-a', 'out', 'yellow'),
    ],
    check(p) {
      p.at(0.05);
      p.expect(p.dark(), 'starts dark at 4.5 V');
      p.set('knob', 'wiper', 0.6);
      p.wait(0.05);
      p.expect(p.lit(), 'lit above the upper threshold');
      p.set('knob', 'wiper', 0.5);
      p.wait(0.05);
      p.expect(p.lit(), 'still lit back at 4.5 V');
      p.set('knob', 'wiper', 0.4);
      p.wait(0.05);
      p.expect(p.dark(), 'dark below the lower threshold');
    },
    words: `
## title

Schmitt triggers

## summary

A comparator with a little positive feedback switches cleanly, with a gap between its on and off points.

## overview

A plain **comparator** has one switching point. If the input wobbles near that point, the output flicks on and off, again and again. A light sensor at dusk can do this.

The fix is to give the comparator **two** switching points. A resistor feeds a little of the output back to the + input. Now, when the output changes, it moves the switching point out of the way.

So the input has to rise past a high point to switch on. Then it has to fall past a lower point to switch off. Small wobbles in the gap do nothing. This is called a **Schmitt trigger**, and the gap is called **hysteresis**.

## components

- **Battery**: 9 V.
- **Comparator**: an LM393. We use one of its two halves.
- **Potentiometer**: the knob that sets the input.
- **Two 10 kΩ resistors**: a divider that sets the switching point near 4.5 V.
- **Feedback resistor**: 47 kΩ, from the output back to the divider.
- **Pull-up resistor**: 10 kΩ, from + to the output.
- **Resistor**: 1 kΩ, and an **LED** that lights when the output is low.

## circuit

Press **Run**. The knob is at 4.5 V and the LED is dark.

Select the knob and turn **Knob position** up to 0.6 (5.4 V). The LED lights. Now turn it back to 0.5. The LED stays lit! Keep going down to 0.4 (3.6 V). Only now does it go out.

Try a bigger feedback resistor, such as 220 kΩ. The gap gets smaller.

## maths

With the output high, the + input is pulled up a little. It switches on at about:

$$ V_high ≈ 4.9 V $$

With the output low, the + input is pulled down. It switches off at about:

$$ V_low ≈ 4.1 V $$

A bigger feedback resistor pulls less, so the gap gets smaller. Right now {{ I(led) }} flows through the LED.

## deeper:thresholds

The reference divider has a Thévenin equivalent of 4.5 V behind 5 kΩ. With the open-collector output pulled to 9 V through 10 kΩ, the 47 kΩ feedback lifts the + input to (4.5 × 57 k + 9 × 5 k) / 62 k ≈ 4.86 V; with the output saturated near 0 V, it drops it to 4.5 × 47 k / 52 k ≈ 4.07 V. The hysteresis is about 0.8 V. Every logic input marked with a Schmitt symbol (a small hysteresis loop) has this built in, which is why a 74HC14 can turn a slow RC ramp or a bouncing switch into clean edges.
`,
  },
  {
    id: 'window-comparators',
    topic: 'op-amps-and-comparators',
    parts: [
      part('lm339', 'quad-comparator', {
        '3': '+',
        '12': '-',
        '5': 'sense',
        '4': 'low',
        '7': 'high',
        '6': 'sense',
        '2': 'ok',
        '1': 'ok',
      }),
      part('thermistor', 'thermistor', { '1': '+', '2': 'sense' }),
      res('sense-bottom', 'sense', '-', 10000),
      res('ref-top', '+', 'high', 10000),
      res('ref-middle', 'high', 'low', 10000),
      res('ref-bottom', 'low', '-', 10000),
      res('pull-up', '+', 'ok', 1000),
      ...ledWithResistor('led', 'ok', '-', 'green', 470),
    ],
    check(p) {
      p.at(0.05);
      p.expect(p.lit(), 'room temperature is inside the window');
      p.stim('thermistor', 'temperature', 80);
      p.wait(0.05);
      p.expect(p.dark(), 'too hot: off');
      p.stim('thermistor', 'temperature', -10);
      p.wait(0.05);
      p.expect(p.dark(), 'too cold: off');
    },
    words: `
## title

Window comparators

## summary

Two comparators together check that a voltage is not too high and not too low, but just right.

## overview

One **comparator** can tell you if a voltage is above a set point. But sometimes you want to know if it is **between** two points. Is the fish tank not too cold, and not too hot?

So we use two comparators. One checks "above the low point". The other checks "below the high point". The window is the space between the two.

These comparators have **open-collector** outputs. Each one can only pull its output down to 0 V. So we can tie both outputs together. If **either** one pulls down, the shared output goes low and the LED goes out. It only stays lit when both are happy.

## components

- **Battery**: 9 V.
- **LM339**: four comparators in one chip. We use two.
- **Thermistor** and a **10 kΩ resistor**: a divider whose middle rises as it gets warmer.
- **Three 10 kΩ resistors**: a ladder that makes the high point (6 V) and the low point (3 V).
- **Pull-up resistor**: 1 kΩ, from + to the shared output.
- **Resistor**: 470 Ω, and a green **LED**: lit when all is well.

## circuit

Press **Run**. At 25 °C the sensor gives 4.5 V. That is inside the window, so the LED is lit.

Select the thermistor and raise **Temperature**. Past about 40 °C the sensor voltage goes above 6 V, and the LED goes out. Now bring it down below about 10 °C. The voltage drops under 3 V, and the LED goes out again.

## maths

The ladder of three equal resistors splits 9 V into three:

$$ V_high = 9 × 2/3 = 6 V $$

$$ V_low = 9 × 1/3 = 3 V $$

The LED is lit only when the sensor voltage is above 3 V and below 6 V. Right now the sensor voltage is {{ V(sense-bottom) }}, and {{ I(led) }} flows through the LED.

## deeper:wired-and

Tying open-collector outputs together with one pull-up is called a wired-AND (or, seen from the active-low side, a wired-OR): the line is high only if every output is off. It is the same trick I²C uses for its shared data line. A window comparator is used in battery monitors (flag both over- and under-voltage), in power-good signals, and in test equipment that checks a value is within tolerance. Adding a little hysteresis to each comparator stops the LED flickering at the window edges.
`,
  },
  {
    id: 'bar-graph-meters',
    topic: 'op-amps-and-comparators',
    parts: [
      part('lm339', 'quad-comparator', {
        '3': '+',
        '12': '-',
        '4': 'level',
        '6': 'level',
        '8': 'level',
        '10': 'level',
        '5': 'ref1',
        '7': 'ref2',
        '9': 'ref3',
        '11': 'ref4',
        '2': 'o1',
        '1': 'o2',
        '14': 'o3',
        '13': 'o4',
      }),
      pot('knob', '-', 'level', '+', 10000),
      res('ladder5', '+', 'ref4', 10000),
      res('ladder4', 'ref4', 'ref3', 10000),
      res('ladder3', 'ref3', 'ref2', 10000),
      res('ladder2', 'ref2', 'ref1', 10000),
      res('ladder1', 'ref1', '-', 10000),
      res('r1', '+', 'a1', 1000),
      led('led1', 'a1', 'o1', 'green'),
      res('r2', '+', 'a2', 1000),
      led('led2', 'a2', 'o2', 'green'),
      res('r3', '+', 'a3', 1000),
      led('led3', 'a3', 'o3', 'yellow'),
      res('r4', '+', 'a4', 1000),
      led('led4', 'a4', 'o4', 'red'),
    ],
    check(p) {
      const count = () => ['led1', 'led2', 'led3', 'led4'].filter((id) => p.lit(id)).length;
      p.at(0.05);
      p.expect(count() === 2, `half way lights two LEDs, not ${count()}`);
      p.set('knob', 'wiper', 0.1);
      p.wait(0.05);
      p.expect(count() === 0, 'near the bottom, none');
      p.set('knob', 'wiper', 0.9);
      p.wait(0.05);
      p.expect(count() === 4, 'near the top, all four');
    },
    words: `
## title

Bar graph meters

## summary

Four comparators and a ladder of resistors light more LEDs as a voltage rises.

## overview

A **bar graph** shows a level with a row of lights. The higher the level, the more lights come on. You see them on music players and battery chargers.

We can build one from four **comparators**. A ladder of five equal resistors makes four steps: 1.8 V, 3.6 V, 5.4 V and 7.2 V. Each comparator checks the input against one step.

When the input climbs past a step, that comparator pulls its output low. Its LED lights. So as the input rises, the LEDs come on one by one, from the bottom to the top.

## components

- **Battery**: 9 V.
- **LM339**: four comparators in one chip.
- **Potentiometer**: the knob that sets the input level.
- **Five 10 kΩ resistors**: the ladder that makes the four steps.
- **Four 1 kΩ resistors** and **four LEDs**: green, green, yellow and red.

## circuit

Press **Run**. The knob is half way, at 4.5 V. That is above the first two steps, so two green LEDs are lit.

Select the knob and slide **Knob position** up slowly. The yellow LED joins at 0.6, and the red one at 0.8. Slide it down to the bottom and they all go out.

## maths

Five equal resistors split 9 V into five equal steps:

$$ step = 9 / 5 = 1.8 V $$

The steps are at 1.8, 3.6, 5.4 and 7.2 V. The input is at about:

$$ V_in = {{ knob.wiper * battery.voltage : V }} $$

Right now {{ I(led1) }} flows through the first LED.

## deeper:log-scales

This is the idea behind the LM3914 bar-graph driver, which packs ten comparators, a precision reference and a resistor ladder into one chip. Its sibling the LM3915 uses a logarithmic ladder in 3 dB steps, better suited to audio levels, since loudness is perceived roughly logarithmically. Scale the same idea up to hundreds of comparators, read their outputs as a number, and you have a flash analogue-to-digital converter, the fastest kind of ADC.
`,
  },
  {
    id: 'relaxation-oscillators',
    topic: 'op-amps-and-comparators',
    parts: [
      part('op-amp', 'dual-op-amp', { '8': '+', '4': '-', '3': 'thr', '2': 'cap', '1': 'out' }),
      res('thr-top', '+', 'thr', 10000),
      res('thr-bottom', 'thr', '-', 10000),
      res('hysteresis', 'out', 'thr', 10000),
      res('timing', 'out', 'cap', 47000),
      cap('timing-cap', 'cap', '-', 10e-6),
      ...ledWithResistor('led', 'out', '-', 'red', 470),
    ],
    check(p) {
      p.at(6);
      p.expect(turnOns(p) >= 6, `the LED flashes by itself (${turnOns(p)} flashes in 6 s)`);
    },
    words: `
## title

Relaxation oscillators

## summary

An op-amp, a capacitor and some resistors make an LED flash on and off all by itself.

## overview

An **oscillator** is a circuit that keeps changing by itself, over and over. This one is built from a Schmitt trigger and a capacitor.

The output is either high or low. It fills the capacitor slowly through a 47 kΩ resistor. The op-amp compares the capacitor with a switching point. When the capacitor gets past it, the output flips. Now it drains the capacitor the other way, until it passes a second, lower point. Then the output flips back.

So the capacitor fills and drains, and the output flips each time. The LED flashes. We call it a **relaxation** oscillator: it builds up, then "relaxes", again and again.

## components

- **Battery**: 9 V.
- **Op-amp**: one half of an LM358.
- **Three 10 kΩ resistors**: they set the two switching points.
- **Timing resistor**: 47 kΩ, from the output to the capacitor.
- **Capacitor**: 10 µF, the timing capacitor.
- **Resistor**: 470 Ω, and a red **LED** on the output.

## circuit

Press **Run**. The LED flashes on and off, a little more than once a second.

Select the capacitor and make it 47 µF. It takes longer to fill, so the LED flashes more slowly. Make the timing resistor 10 kΩ and it flashes faster.

## maths

How fast it flashes depends on R times C, like the RC time constant:

$$ τ = R × C = {{ timing.resistance }} × {{ timing-cap.capacitance }} = {{ timing.resistance * timing-cap.capacitance : s }} $$

Each flash, on and off, takes about one to two of these time constants. Right now the capacitor has {{ V(timing-cap) }} across it.

## deeper:period

With an ideal rail-to-rail op-amp and three equal threshold resistors, the thresholds sit at ⅓ and ⅔ of the supply, and each half-cycle charges the capacitor from one threshold towards a rail that is twice as far away, giving t = RC ln 2 per half and a period of 2RC ln 2 ≈ 1.39 RC. The LM358's output only reaches about 1.5 V from each rail and the threshold resistor loads the output too, so the real thresholds and period differ a little. The 555 timer is essentially the same circuit, with two comparators and a flip-flop in place of the op-amp.
`,
  },
  {
    id: 'open-collector-outputs',
    topic: 'op-amps-and-comparators',
    parts: [
      part('comparator', 'comparator', {
        vcc: '+',
        gnd: '-',
        in1p: 'in',
        in1m: 'ref',
        out1: 'out',
      }),
      pot('knob', '-', 'in', '+', 10000),
      res('ref-top', '+', 'ref', 10000),
      res('ref-bottom', 'ref', '-', 10000),
      toggle('switch', '+', 'pull'),
      res('pull-up', 'pull', 'out', 1000),
      res('source-resistor', 'out', 'source-a', 470),
      led('source-led', 'source-a', '-', 'green'),
    ],
    check(p) {
      p.set('knob', 'wiper', 0.7);
      p.at(0.05);
      p.expect(p.dark('source-led'), 'no pull-up: the output can not go high');
      p.set('switch', 'on', true);
      p.wait(0.05);
      p.expect(p.lit('source-led'), 'with the pull-up the green LED lights');
      p.set('knob', 'wiper', 0.3);
      p.wait(0.05);
      p.expect(p.dark('source-led'), 'output low: green dark');
    },
    words: `
## title

Open-collector outputs

## summary

A comparator's output can pull down, but it cannot push up. A pull-up resistor does that job.

## overview

Most chips drive their output both ways: up to + or down to −. Many **comparators** are different. Their output is a transistor that can only connect the output to −. We call this an **open-collector** output.

When the comparator says "low", the transistor turns on and pulls the output down. When it says "high", the transistor just lets go. The output is left floating, joined to nothing.

To get a real high, you add a **pull-up resistor** from the output to +. Now, when the transistor lets go, the resistor lifts the output up.

## components

- **Battery**: 9 V.
- **Comparator**: an LM393. It compares the knob with 4.5 V.
- **Potentiometer**: the knob that sets the input.
- **Two 10 kΩ resistors**: make the 4.5 V point.
- **Toggle switch** and **1 kΩ pull-up resistor**: from + to the output.
- **Green LED** and **470 Ω resistor**: from the output to −. It lights when the output is high.

## circuit

Press **Run**. The knob is at 0.7, above 4.5 V, so the comparator says "high". But the switch is off, so there is no pull-up. The green LED stays dark. Nothing lifts the output.

Select the switch and tick **Switch on**. Now the pull-up lifts the output, and the green LED lights.

Select the knob and turn **Knob position** down to 0.3. The comparator pulls its output down, and the green LED goes out. The pull-up still has current through it, which the comparator soaks up to −.

## maths

When the comparator lets go, the pull-up and the green LED's path form a loop:

$$ I = (V − V_LED) / (R_pull-up + R) $$

Right now {{ I(source-led) }} flows through the green LED. When the output is low, the pull-up has the full battery across it:

$$ I_pull-up = V / R_pull-up = {{ battery.voltage / pull-up.resistance : A }} $$

## deeper:why-open-collector

An open-collector (or open-drain) output lets the pull-up go to a different voltage from the comparator's own supply, so a 12 V comparator can talk to a 3.3 V microcontroller just by pulling up to 3.3 V. It also lets several outputs share one line safely (as in the window comparator), since none of them ever drives the line high against another driving it low. The price is speed: the rising edge is an RC curve set by the pull-up and the line's capacitance, so smaller pull-ups give faster edges but waste more current while low.
`,
  },
];

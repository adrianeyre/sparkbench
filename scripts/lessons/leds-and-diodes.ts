/** New Lessons: LEDs and diodes. Phase 1 Components only, so every diode here is an LED. */
import { led, ledWithResistor, pot, res, toggle } from '../templates/specs/parts';
import type { LessonSpec } from './types';

export const LEDS_AND_DIODES: LessonSpec[] = [
  {
    id: 'leds-in-series',
    topic: 'leds-and-diodes',
    related: ['missions/light-an-led'],
    parts: [
      res('resistor', '+', 'a', 220),
      led('led1', 'a', 'b', 'red'),
      led('led2', 'b', 'c', 'red'),
      led('led3', 'c', '-', 'red'),
    ],
    check(p) {
      p.at(0.05);
      p.near(p.current('led1'), (9 - 3 * 1.8) / 220, 0.15, 'current through the chain');
      p.near(p.current('led3'), p.current('led1'), 0.01, 'same current in every LED');
      p.set('resistor', 'resistance', 100);
      p.wait(0.05);
      p.expect(p.current('led1') < 0.064, 'three LEDs on 100 Ω stay below the warning');
    },
    words: `
## title

LEDs in series

## summary

Three LEDs in a row share one current, and each one takes its own share of the voltage.

## overview

You can put LEDs one after another, in **series**. The current has only one path. So the same current flows through every LED, and they all glow the same.

Each red LED takes about 1.8 V. Three of them take about 5.4 V. The resistor gets what is left of the 9 V.

This saves power. One resistor and one current light all three LEDs. But there is a limit. Each LED you add takes more of the voltage. Five red LEDs need 9 V just for themselves, and then there is none left to push the current.

## components

- **Battery**: 9 V.
- **Resistor**: 220 Ω. It sets the current for the whole chain.
- **Three red LEDs**: in a row, each one's short leg to the next one's long leg.

## circuit

Press **Run**. All three LEDs light. Select each one and look at its current. They are all the same.

Now select the battery and turn its **Voltage** down. At about 6 V the LEDs get very dim. Below 5 V they go out. Three LEDs need more push than that.

## maths

The LEDs take about 3 × 1.8 V. The resistor gets the rest:

$$ V_R = 9 − 3 × 1.8 = 3.6 V $$

So the current is:

$$ I = V_R / R = {{ V(resistor) }} / {{ resistor.resistance }} = {{ V(resistor) / resistor.resistance : A }} $$

The simulator measures {{ I(led1) }} in the first LED and {{ I(led3) }} in the last. They match.

## deeper:headroom

The resistor's voltage is the "headroom" that keeps the current steady. With 3.6 V of headroom, a 0.1 V change in the LEDs' forward voltage (from temperature or part-to-part spread) changes the current by about 3 %. Squeeze in a fourth LED and the headroom drops to 1.8 V, so the same 0.1 V now moves the current by 6 %, and a sagging battery dims the string quickly. Designers keep at least a volt or two across the resistor, or use a constant-current driver for long strings.
`,
  },
  {
    id: 'current-hogging',
    topic: 'leds-and-diodes',
    parts: [
      res('resistor', '+', 'a', 330),
      led('red', 'a', '-', 'red'),
      led('blue', 'a', '-', 'blue'),
    ],
    check(p) {
      p.at(0.05);
      p.expect(p.lit('red'), 'red is lit');
      p.expect(p.current('blue') < p.current('red') / 50, 'blue gets almost nothing');
    },
    words: `
## title

Why LEDs share badly

## summary

Two LEDs side by side on one resistor do not share the current. The one that needs the least voltage takes it all.

## overview

Here a red LED and a blue LED sit side by side, in **parallel**. They share one resistor. You might think they would share the current too. They do not.

A red LED lights at about 1.8 V. A blue one needs about 3 V. Both LEDs sit across the same two points, so they get the same voltage. The red LED holds that voltage down at 1.8 V. That is far too low for the blue LED, so it stays dark.

This is called **current hogging**. Even two LEDs of the same colour do it a little, since no two are quite alike. The fix is simple: give each LED its own resistor.

## components

- **Battery**: 9 V.
- **Resistor**: 330 Ω, shared by both LEDs.
- **Red LED** and **blue LED**: side by side, both long legs to the resistor.

## circuit

Press **Run**. The red LED is bright. The blue LED is dark.

Select the red LED and change its **Colour** to blue. Now both LEDs need the same voltage, and both light.

## maths

The two LEDs have the same voltage across them. Right now it is:

$$ V = {{ V(red) }} $$

The current through the resistor is:

$$ I = {{ V(resistor) }} / {{ resistor.resistance }} = {{ I(resistor) }} $$

The red LED takes {{ I(red) }} of it. The blue LED gets just {{ I(blue) }}.

## deeper:matched-leds

An LED's current rises exponentially with its voltage: roughly ten times more current for every extra 0.1 V or so. So even two LEDs from the same reel, whose forward voltages differ by only 50 mV, can split a shared current 70:30. As the hotter one warms, its forward voltage falls further and it takes even more, a mild form of thermal runaway. A separate resistor per LED swamps these small differences, which is why every LED string you buy has one per branch.
`,
  },
  {
    id: 'leds-in-parallel',
    topic: 'leds-and-diodes',
    parts: [
      ...ledWithResistor('red', '+', '-', 'red', 470),
      ...ledWithResistor('blue', '+', '-', 'blue', 470),
    ],
    check(p) {
      p.at(0.05);
      p.expect(p.lit('red') && p.lit('blue'), 'both LEDs lit');
      p.near(p.current('red'), (9 - 1.8) / 470, 0.1, 'red current');
      p.near(p.current('blue'), (9 - 3) / 470, 0.12, 'blue current');
    },
    words: `
## title

LEDs in parallel, done right

## summary

Give each LED its own resistor, and each one gets its own fair share of current.

## overview

When LEDs share one resistor, one LED can take all the current. The fix is to give each LED its own resistor. Now each LED and its resistor make a separate path from + to −.

Each path works on its own. Each one gets the full 9 V. The current in one path does not care about the other. If one LED fails, the other stays lit.

This is how many lights are wired in a house. Each lamp has its own path, so you can turn one off and the rest stay on.

## components

- **Battery**: 9 V.
- **Two resistors**: 470 Ω each.
- **Red LED** and **blue LED**: each one in series with its own resistor.

## circuit

Press **Run**. Both LEDs light. The red one gets a bit more current, since it needs less voltage.

Select the red LED's resistor and make its **Resistance** bigger. The red LED dims, but the blue one does not change.

## maths

Each path has the whole battery across it. The red LED's resistor gets:

$$ I_red = (9 − 1.8) / 470 ≈ 15 mA $$

The blue LED needs more voltage, so it gets a bit less:

$$ I_blue = (9 − 3.0) / 470 ≈ 13 mA $$

The simulator says {{ I(red) }} and {{ I(blue) }}. The battery gives the sum of the two:

$$ I_total = {{ I(red) + I(blue) : A }} $$

## deeper:wasted-power

Parallel strings cost more current than series ones: here the battery supplies about 28 mA to light two LEDs, while a series chain would light both from one 13 mA current. Most of the extra goes as heat in the resistors (about 0.1 W in total here). That's why battery-powered LED products tend to put LEDs in series where the voltage allows, and why mains LED bulbs use long series strings running from a high voltage.
`,
  },
  {
    id: 'two-colour-leds',
    topic: 'leds-and-diodes',
    parts: [
      pot('pot', '-', 'wiper', '+', 1000),
      res('top', '+', 'mid', 220),
      res('bottom', 'mid', '-', 220),
      res('resistor', 'wiper', 'a', 100),
      led('red', 'a', 'mid', 'red'),
      led('green', 'mid', 'a', 'green'),
    ],
    check(p) {
      p.set('pot', 'wiper', 1);
      p.at(0.05);
      p.expect(p.lit('red') && p.dark('green'), 'knob at + lights red only');
      p.set('pot', 'wiper', 0);
      p.wait(0.05);
      p.expect(p.lit('green') && p.dark('red'), 'knob at − lights green only');
      p.set('pot', 'wiper', 0.5);
      p.wait(0.05);
      p.expect(p.dark('red') && p.dark('green'), 'knob in the middle lights neither');
    },
    words: `
## title

Two-colour LEDs

## summary

Two LEDs back to back show which way the current flows: red one way, green the other.

## overview

An LED is a **diode**. It only lets current flow one way, from its long leg to its short leg.

Here two LEDs sit back to back. The red one points one way and the green one points the other. Whichever way the current tries to go, one LED lets it pass and lights up. The other LED blocks it and stays dark.

Some LEDs have two chips like this inside one case. They are called **two-colour** LEDs. They can show if a battery is charging or not, or if a motor is going forwards or backwards.

## components

- **Battery**: 9 V.
- **Potentiometer**: 1 kΩ. Its knob sets one side of the LEDs anywhere from 0 V to 9 V.
- **Two resistors**: 220 Ω each. They hold the other side of the LEDs at about 4.5 V.
- **Resistor**: 100 Ω, to keep the LEDs safe.
- **Red LED** and **green LED**: back to back.

## circuit

Press **Run**. The knob starts in the middle. Both sides of the LEDs are at about 4.5 V, so no current flows and both are dark.

Select the knob and slide **Knob position** up to 1. The knob side is now higher, so current flows one way and red lights. Slide it down to 0. Now current flows the other way and green lights.

## maths

The two resistors split the battery in half:

$$ V_mid = 9 × 220 / (220 + 220) = 4.5 V $$

Right now the red LED has {{ I(red) }} through it and the green LED has {{ I(green) }}. At most one of them is ever lit.

## deeper:reverse-voltage

Each LED here is protected by its partner: when one is reverse biased, the other is forward biased and clamps the reverse voltage to about 2 V. That matters, because real LEDs only tolerate about 5 V in reverse before they break down. The same trick, a diode wired backwards across an LED, protects LEDs that are driven from AC or from signals that swing both ways.
`,
  },
  {
    id: 'led-turn-on-voltage',
    topic: 'leds-and-diodes',
    parts: [
      pot('pot', '-', 'wiper', '+', 1000),
      res('resistor', 'wiper', 'a', 100),
      led('led', 'a', '-', 'red'),
    ],
    check(p) {
      p.set('pot', 'wiper', 0.15);
      p.at(0.05);
      p.expect(p.dark(), 'about 1.3 V does not light the LED');
      p.set('pot', 'wiper', 0.5);
      p.wait(0.05);
      p.expect(p.lit(), 'about 4.5 V lights it');
    },
    words: `
## title

The turn-on voltage

## summary

An LED does nothing at all until the voltage reaches its turn-on point.

## overview

A resistor lets a little current through for a little voltage. Double the voltage and you double the current.

An LED is not like that. Below its **turn-on voltage**, almost no current flows. It is like a door held shut by a spring. Push gently and nothing moves. Push past a point and it swings open.

For a red LED, the door opens at about 1.6 V. Once it is open, a tiny bit more voltage lets a lot more current through. That is why an LED always needs a resistor to hold the current back.

## components

- **Battery**: 9 V.
- **Potentiometer**: 1 kΩ. Its knob sets a voltage from 0 V to 9 V.
- **Resistor**: 100 Ω, to keep the LED safe.
- **LED**: red.

## circuit

Press **Run**. Select the knob and slide **Knob position** down to 0.1. The voltage is about 0.9 V, and the LED is dark. Select the LED: its current is almost zero.

Slide the knob up slowly. Near 0.2 the LED starts to glow. Above that it gets bright fast.

## maths

The knob gives roughly:

$$ V_knob ≈ 9 × knob position = {{ 9 * pot.wiper : V }} $$

Right now the LED has {{ V(led) }} across it and {{ I(led) }} through it. Its resistance, the voltage over the current, is:

$$ R_LED = {{ V(led) / I(led) : Ω }} $$

Try two knob settings. The LED's resistance is huge when it is dark and small when it is lit.

## deeper:shockley

A diode's current follows the Shockley equation, I = I_s × (e^(V / (n × V_T)) − 1), where V_T is about 26 mV at room temperature, n is between 1 and 2, and I_s is tiny (around 10⁻¹⁸ A for a red LED). The exponential means there is no sharp turn-on voltage, just a point where the current becomes big enough to see. Each extra 60–120 mV multiplies the current by ten. The "forward voltage" on a datasheet is simply the voltage at the test current, usually 20 mA.
`,
  },
  {
    id: 'led-absolute-maximum',
    topic: 'leds-and-diodes',
    expectFault: true,
    parts: [...ledWithResistor('led', '+', '-', 'red', 100)],
    check(p) {
      p.at(0.05);
      p.expect(
        p.run.faults().some((f) => f.kind === 'overCurrent' && f.severity === 'warning'),
        '100 Ω warns that the LED is near its limit',
      );
      p.set('led-resistor', 'resistance', 470);
      p.wait(0.05);
      p.expect(p.current('led') < 0.02, '470 Ω is a safe current');
    },
    words: `
## title

How much current can an LED take?

## summary

Every LED has a safe current. Go too far over it and the LED burns out.

## overview

A small LED is made to run at about **20 mA**. That is its safe, everyday current. It can take a bit more for a short time, but not for long. Too much current makes the tiny chip inside too hot, and it burns out for good.

The simulator warns you when an LED is close to its limit. Here a 100 Ω resistor lets about 70 mA through. That is more than three times the safe current, so you get a warning.

Pick a bigger resistor and the warning goes away. The LED is a little dimmer, but it will last for years.

## components

- **Battery**: 9 V.
- **Resistor**: 100 Ω. Too small for a 9 V battery.
- **LED**: red.

## circuit

Press **Run**. The LED is very bright, and a warning shows that it is getting too hot.

Select the resistor and change its **Resistance** to 470 Ω. The warning goes. The LED now has about 15 mA, which is safe.

## maths

To find a safe resistor, use the voltage the resistor must take and the current you want:

$$ R = (9 − 1.8) / 0.02 = 360 Ω $$

The next size up is 390 Ω. Right now the LED has {{ I(led) }}, with a {{ led-resistor.resistance }} resistor.

## deeper:pulsed-ratings

Datasheets give two current ratings: a continuous one (typically 20–30 mA for a 5 mm LED) and a peak pulsed one (often 100 mA at 10 % duty cycle, 0.1 ms pulses). The chip's thermal mass lets it survive short overloads as long as the average heating stays within limits. Multiplexed displays rely on this: each digit is lit only a quarter of the time, so it is driven harder to look as bright. The simulator's damage threshold models the short-term maximum, which is why 100 Ω only warns.
`,
  },
  {
    id: 'where-the-power-goes',
    topic: 'leds-and-diodes',
    parts: [...ledWithResistor('led', '+', '-', 'white', 330)],
    check(p) {
      p.at(0.05);
      p.expect(p.lit(), 'the white LED lights');
      p.expect(
        p.live('P(led-resistor)') > p.live('P(led)'),
        'the resistor turns more power to heat',
      );
    },
    words: `
## title

Where the power goes

## summary

The battery's power is split between the LED, which makes light, and the resistor, which makes heat.

## overview

**Power** is how fast energy is used. We measure it in watts (W).

In this circuit the battery gives power to two parts. The LED turns most of its share into light. The resistor turns all of its share into heat. That heat does nothing useful. It is the price we pay to keep the current safe.

An old bulb made light by getting very hot, so most of its power was lost as heat. An LED makes light without much heat. That is why LED lights use so much less power.

## components

- **Battery**: 9 V.
- **Resistor**: 330 Ω.
- **LED**: white. A white LED needs about 3 V.

## circuit

Press **Run**. The white LED lights. Select the resistor and the LED, and look at the power each one uses.

Now select the battery and turn its **Voltage** down to 5 V. The resistor has less voltage left over, so it wastes less. Change its **Resistance** to 100 Ω to keep the LED bright.

## maths

Power is voltage times current:

$$ P = V × I $$

For the LED:

$$ P_LED = {{ V(led) }} × {{ I(led) }} = {{ P(led) }} $$

For the resistor:

$$ P_R = {{ V(led-resistor) }} × {{ I(led-resistor) }} = {{ P(led-resistor) }} $$

So the LED gets {{ P(led) / (P(led) + P(led-resistor)) * 100 }} % of the battery's power.

## deeper:efficacy

Even the LED's share isn't all light: a good white LED converts around 30–50 % of its electrical power into light, against about 2–5 % for an incandescent bulb. Lighting engineers compare sources by luminous efficacy in lumens per watt: roughly 15 lm/W for a filament bulb and 100–200 lm/W for modern LEDs. Running the LED from a supply just above its forward voltage, or from a switching constant-current driver, avoids most of the resistor's loss.
`,
  },
  {
    id: 'resistor-either-side',
    topic: 'leds-and-diodes',
    parts: [
      ...ledWithResistor('top-led', '+', '-', 'green', 470),
      led('bottom-led', '+', 'b', 'green'),
      res('bottom-resistor', 'b', '-', 470),
    ],
    check(p) {
      p.at(0.05);
      p.near(p.current('bottom-led'), p.current('top-led'), 0.01, 'both LEDs get the same current');
      p.expect(p.lit('top-led'), 'lit');
    },
    words: `
## title

Which side for the resistor?

## summary

The resistor works just as well before the LED as after it.

## overview

People often ask: should the resistor go on the + side of the LED, or the − side? The answer is: it does not matter.

In a series circuit there is only one path. The current is the same at every point along it. The resistor limits that one current, wherever it sits in the loop. It does not "use up" current before the LED, and it does not "catch" it after.

What matters is the total voltage and the total resistance round the loop. Both orders have the same parts, so both get the same current.

## components

- **Battery**: 9 V.
- **Two green LEDs** and **two resistors**: 470 Ω each.
- In the first path, the resistor comes before its LED. In the second path, it comes after.

## circuit

Press **Run**. Both LEDs glow the same. Select each one and compare their currents. They match.

Change the **Resistance** of either resistor. Only its own LED changes.

## maths

In each loop the battery's voltage is shared by the resistor and the LED, in either order:

$$ V_battery = V_R + V_LED $$

So the current is the same both ways:

$$ I = (9 − 2.1) / 470 ≈ 15 mA $$

The simulator gives {{ I(top-led) }} and {{ I(bottom-led) }}.

## deeper:charge-flow

The intuition that the resistor "must come first" pictures current as something that runs out along the way. In fact the whole loop sets up its current almost instantly, at the speed the electric field spreads (a large fraction of the speed of light), and charge is neither used up nor piled up anywhere. That's Kirchhoff's current law. The order does matter in other ways, though: with the resistor on the − side, the LED's cathode sits above 0 V, which counts when a chip or transistor drives the LED.
`,
  },
  {
    id: 'power-on-indicator',
    topic: 'leds-and-diodes',
    parts: [
      toggle('switch', '+', 'on'),
      res('load', 'on', '-', 470),
      ...ledWithResistor('led', 'on', '-', 'green', 3300),
    ],
    check(p) {
      p.at(0.05);
      p.expect(p.dark(), 'off with the switch off');
      p.set('switch', 'on', true);
      p.wait(0.05);
      p.expect(p.lit(), 'on with the switch on');
      p.expect(p.current('led') < 0.003, 'the indicator uses only a little current');
    },
    words: `
## title

A power-on light

## summary

A small LED with a big resistor shows that a gadget is on, while using very little of the battery.

## overview

Most gadgets have a little light that shows they are switched on. It is an LED with a resistor, wired across the power after the switch.

The light should not waste the battery. So it gets a big resistor and a small current. A modern LED is easy to see with just 2 mA, ten times less than its full current.

Here a 470 Ω resistor stands in for the main gadget. It uses far more current than the LED does.

## components

- **Battery**: 9 V.
- **Toggle switch**: turns everything on.
- **Resistor**: 470 Ω. This is the "gadget".
- **Resistor**: 3.3 kΩ, for the LED.
- **LED**: green, the power light.

## circuit

Press **Run**. Nothing happens yet. Select the switch and tick **Switch on**. The power light comes on.

Select the "gadget" resistor and the LED, and compare the currents. The light uses only a small part of the total.

## maths

The LED's current is small:

$$ I_LED = (9 − 2.1) / 3300 ≈ 2 mA $$

The gadget uses:

$$ I_load = 9 / 470 ≈ 19 mA $$

The simulator gives {{ I(led) }} for the LED and {{ I(load) }} for the gadget. The light uses just {{ I(led) / (I(led) + I(load)) * 100 }} % of the total.

## deeper:low-current-leds

Human vision is roughly logarithmic, so an LED at 2 mA looks far more than a tenth as bright as at 20 mA. Indicator LEDs from high-efficiency InGaN or AlInGaP chips are clearly visible indoors at 0.5–1 mA, and some datasheets are specified at 2 mA. On a 9 V battery of about 500 mAh, a 2 mA light alone would flatten it in around ten days, which is why long-life products blink their indicators instead.
`,
  },
];

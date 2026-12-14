/** New Lessons: basics. Phase 1 Components only. */
import { led, ledWithResistor, part, res, toggle } from '../templates/specs/parts';
import type { LessonSpec } from './types';

const MORE_BASICS: LessonSpec[] = [
  {
    id: 'series-circuits',
    topic: 'basics',
    related: ['missions/light-an-led'],
    parts: [
      res('resistor', '+', 'a', 330),
      led('led1', 'a', 'b', 'red'),
      led('led2', 'b', '-', 'yellow'),
    ],
    check(p) {
      p.at(0.05);
      p.expect(p.lit('led1') && p.lit('led2'), 'both LEDs light');
      p.near(p.current('led2'), p.current('led1'), 0.01, 'the second LED current');
      p.near(p.current('led1'), (9 - 1.8 - 2) / 330, 0.12, 'the loop current');
    },
    words: `
## title

Series circuits: one path

## summary

When parts sit one after another, the same current flows through each of them.

## overview

A **series** circuit has just one path. The current leaves the battery, goes through each part in turn, and comes back. It has no other way to go.

So the current is the same at every point in the loop. The same amount of charge goes through the resistor, the red LED and the yellow LED each second.

There is a catch. If one part breaks, the path is cut. Then the current stops everywhere, and every part goes off. Old strings of fairy lights worked like this. One dead bulb made the whole string go dark.

## components

- **Battery**: 9 V.
- **Resistor**: 330 Ω. It keeps the current safe.
- **Red LED** and **yellow LED**: in a row, one after the other.

## circuit

Press **Run**. Both LEDs light. Select each one and look at its current. The two numbers are the same.

Now make the resistor bigger, such as 1 kΩ. Both LEDs dim together, because they share the one current.

## maths

Each LED takes its own share of the voltage. The resistor gets what is left:

$$ V_R = V − V_red − V_yellow ≈ 9 − 1.8 − 2.0 = 5.2 $$

One current flows all the way round:

$$ I = V_R / R = {{ V(resistor) }} / {{ resistor.resistance }} = {{ V(resistor) / resistor.resistance : A }} $$

The simulator measures {{ I(led1) }} in the red LED and {{ I(led2) }} in the yellow one.

## deeper:why-the-same

Current is the flow of charge, and charge can't pile up or vanish in a wire. Whatever flows into a part in a series loop must flow out of it, so every part carries the same current at every instant. This is Kirchhoff's current law applied to a loop with no junctions. Voltage is what gets shared out: each part takes a drop, and the drops add up to the supply.
`,
  },
  {
    id: 'parallel-circuits',
    topic: 'basics',
    related: ['missions/add-a-switch'],
    parts: [
      ...ledWithResistor('led-a', '+', '-', 'green', 470),
      toggle('switch', '+', 'b', true),
      ...ledWithResistor('led-b', 'b', '-', 'red', 470),
    ],
    check(p) {
      p.at(0.05);
      p.expect(p.lit('led-a') && p.lit('led-b'), 'both LEDs light');
      p.set('switch', 'on', false);
      p.wait(0.05);
      p.expect(p.lit('led-a') && p.dark('led-b'), 'only the switched branch goes out');
    },
    words: `
## title

Parallel circuits: many paths

## summary

Parts side by side each get their own path, so one can go off while the others stay on.

## overview

A **parallel** circuit has more than one path. Each path, or **branch**, goes from + to − on its own.

Every branch gets the full battery voltage. Each branch takes its own current. The battery gives the total of all the branch currents.

If one branch is cut, the others don't care. They still have their own path. The lights in your home are wired like this. You can turn off one lamp and the rest stay on.

## components

- **Battery**: 9 V.
- **Green LED** with a 470 Ω resistor: the first branch.
- **Toggle switch**: on, in the second branch.
- **Red LED** with a 470 Ω resistor: the second branch.

## circuit

Press **Run**. Both LEDs light.

Select the switch and untick **Switch on**. The red LED goes out, but the green one stays lit. Its path was never cut.

Tick it again. Then make one resistor bigger. Only that LED dims.

## maths

Each branch has the whole battery voltage across it. So each one works out on its own:

$$ I_A = {{ V(led-a-resistor) }} / {{ led-a-resistor.resistance }} = {{ V(led-a-resistor) / led-a-resistor.resistance : A }} $$

The battery gives the sum of the branch currents:

$$ I = I_A + I_B = {{ I(led-a) + I(led-b) : A }} $$

## deeper:parallel-and-power

Because each branch sees the full supply voltage, adding a branch adds current: the battery works harder and drains faster. This is why mains sockets are in parallel and why a fuse or breaker protects the whole set. Too many loads in parallel add up to more current than the wiring can safely carry, even though each one alone is fine.
`,
  },
  {
    id: 'bench-power-supply',
    topic: 'basics',
    supply: { def: 'dc-supply', settings: { voltage: 5, currentLimit: 0.1 } },
    parts: [...ledWithResistor('led', '+', '-', 'green', 330)],
    check(p) {
      p.at(0.05);
      const five = p.current('led');
      p.near(five, (5 - 2) / 330, 0.15, 'LED current at 5 V');
      p.set('supply', 'voltage', 12);
      p.wait(0.05);
      p.expect(p.current('led') > 2.5 * five, 'more voltage gives more current');
      p.set('supply', 'voltage', 1);
      p.wait(0.05);
      p.expect(p.dark('led'), 'too little voltage leaves the LED off');
    },
    words: `
## title

The bench power supply

## summary

A bench power supply gives any voltage you choose, so you can test a circuit safely.

## overview

A battery gives one voltage, and it runs down. On a workbench, makers use a **bench power supply** instead. It plugs into the wall. It has a knob to set the voltage, from 0 V up to 30 V.

This is handy when you test a new circuit. Start low and turn it up bit by bit. Watch what happens at each step.

It is the same as a battery in one way. It has a + side and a − side, and current flows out of + and back into −.

## components

- **Bench power supply**: set to 5 V.
- **Resistor**: 330 Ω. It keeps the current safe.
- **LED**: green.

## circuit

Press **Run**. The LED glows at 5 V.

Select the power supply and change its **Voltage**. Try 1 V: the LED is off, as that is not enough to light it. Try 3 V: a faint glow. Try 9 V and then 12 V: brighter and brighter.

## maths

A green LED takes about 2 V. The resistor gets the rest:

$$ V_R = V_supply − 2 $$

The current is:

$$ I = V_R / R = {{ V(led-resistor) }} / {{ led-resistor.resistance }} = {{ V(led-resistor) / led-resistor.resistance : A }} $$

The supply is set to {{ supply.voltage }}. Below about 2 V, the LED gets almost no current at all.

## deeper:current-limit

A real bench supply also has a **current limit**. If the circuit tries to draw more than the limit, the supply lowers its own voltage just enough to hold the current at the limit (it switches from constant-voltage to constant-current mode, usually shown by a "CC" light). Setting a low limit, such as 100 mA, before powering a new build means a wiring mistake gives a warning light instead of smoke. Sparkbench's supply has a Current limit setting, but its model is an ideal voltage source with a tiny series resistance, so in a simulation it is the Fault checks that warn you instead.
`,
  },
  {
    id: 'ground-and-zero-volts',
    topic: 'basics',
    parts: [
      res('r1', '+', 'b', 1000),
      res('r2', 'b', 'a', 1000),
      res('r3', 'a', '-', 1000),
      part('ground', 'ground', { gnd: '-' }),
    ],
    check(p) {
      p.at(0.05);
      p.near(p.live('V(r3)'), 3, 0.02, 'the voltage at the lower point');
      p.near(p.live('V(r2) + V(r3)'), 6, 0.02, 'the voltage at the upper point');
    },
    words: `
## title

Ground: the 0 V point

## summary

Every voltage is measured from somewhere. Ground is the point we call 0 V.

## overview

A voltage is always a **difference** between two points. It is like height. A hill is 100 m high, but only if you measure from the sea.

In a circuit we pick one point and call it 0 V. That point is called **ground**. Most of the time it is the − side of the battery. Then a voltage "at" a point means the voltage between that point and ground.

The ground symbol looks like a short stack of lines. Many circuits have several of them. They are all joined, so they are all the same point.

## components

- **Battery**: 9 V.
- **Three resistors**: 1 kΩ each, in a row from + to −.
- **Ground**: on the − side. This is our 0 V.

## circuit

Press **Run**. Open the **Multimeter** and set it to **DC volts**. Put the black probe on the − rail, which is ground.

Touch the red probe on each point in turn. Going up from ground, you see 0 V, 3 V, 6 V and 9 V. Each resistor adds 3 V.

Now put the black probe on the point between the top two resistors. The same points now read −6 V, −3 V, 0 V and 3 V. Only the 0 V point moved.

## maths

The three equal resistors share the 9 V equally. The lowest one has:

$$ V_3 = {{ V(r3) }} $$

So the point above it sits {{ V(r3) }} above ground. The next point up is:

$$ V_2 + V_3 = {{ V(r2) + V(r3) : V }} $$

## deeper:earth-and-ground

In mains wiring, "earth" is a real connection to the soil, there for safety: it gives fault current an easy path so a fuse blows before a metal case can become live. In electronics, "ground" usually just means the common reference node, often called 0 V or GND, with no link to the planet at all. Simulators need one: the solver measures every node voltage from a reference node, and a circuit with no ground is given one automatically.
`,
  },
  {
    id: 'circuit-diagrams',
    topic: 'basics',
    related: ['quizzes/find-the-part'],
    parts: [toggle('switch', '+', 'feed'), ...ledWithResistor('led', 'feed', '-', 'red', 470)],
    check(p) {
      p.at(0.05);
      p.expect(p.dark('led'), 'the LED starts off');
      p.set('switch', 'on', true);
      p.wait(0.05);
      p.expect(p.lit('led'), 'the switch turns the LED on');
    },
    words: `
## title

Circuit diagrams

## summary

A circuit diagram uses simple symbols to show how the parts are joined.

## overview

A photo of a circuit can be hard to follow. Wires cross and parts hide each other. So we draw a **circuit diagram**, also called a **schematic**.

Each part has its own simple symbol:

- A **battery** is a long line and a short line. The long line is +.
- A **resistor** is a small box, or a zigzag.
- An **LED** is a triangle with a bar, and two small arrows for the light. Current flows the way the triangle points.
- A **switch** is a line with a gap and a lever.

Straight lines are wires. A dot where lines meet means they are joined.

A diagram shows what is joined to what. It does not show where the parts sit.

## components

- **Battery**: 9 V.
- **Toggle switch**: off to start with.
- **Resistor**: 470 Ω.
- **LED**: red.

## circuit

Switch to the **Schematic** view. You see the same Circuit drawn with symbols. Follow the loop with your finger, from + round to −.

Press **Run**, then select the switch and tick **Switch on**. The LED lights. Select a symbol in the Schematic and the same part is picked on the Bench.

## maths

Reading round the loop on the diagram, the voltages add up to the battery's:

$$ V = V_switch + V_R + V_LED $$

A closed switch takes almost none. With the switch on, the resistor has {{ V(led-resistor) }} and the LED has {{ V(led) }}.

## deeper:conventions

Schematic symbols are standardised: IEC 60617 (rectangle resistors, common in Europe) and IEEE 315 / ANSI (zigzag resistors, common in the US). By convention the positive supply is drawn at the top and ground at the bottom, so current flows down the page and signals flow left to right. Where wires cross without a dot they are not connected; good practice avoids four-way junctions entirely, so a missing dot can't be misread.
`,
  },
  {
    id: 'measuring-voltage',
    topic: 'basics',
    parts: [...ledWithResistor('led', '+', '-', 'yellow', 680)],
    check(p) {
      p.at(0.05);
      p.near(p.live('V(led-resistor) + V(led)'), 9, 0.02, 'the two voltages add to 9 V');
    },
    words: `
## title

Measuring voltage

## summary

A voltmeter goes across a part, with one probe on each side.

## overview

A **multimeter** can measure many things. Set to **DC volts**, it is a **voltmeter**.

A voltmeter tells you the difference in voltage between its two probes. So you put the probes on the two sides of a part. We say the meter goes **across** the part, or **in parallel** with it. You don't need to break the circuit.

The red probe goes on the side nearer to +. The black probe goes on the side nearer to −. If you swap them, the meter shows a minus sign. Nothing breaks: it just tells you the probes are the wrong way round.

## components

- **Battery**: 9 V.
- **Resistor**: 680 Ω.
- **LED**: yellow.

## circuit

Press **Run**. Open the **Multimeter** and pick **DC volts**.

Place the red probe on the + rail and the black probe on the − rail. You read the battery: 9 V.

Now put the probes across the resistor, then across the LED. Write down both numbers. Swap the probes on the LED and see the minus sign.

## maths

The LED takes about {{ V(led) }} and the resistor takes {{ V(led-resistor) }}. Together they use up the whole battery:

$$ V_R + V_LED = {{ V(led-resistor) + V(led) : V }} $$

## deeper:meter-resistance

A good voltmeter has a very high input resistance, typically 10 MΩ for a digital meter, so it draws almost no current and barely disturbs the circuit. Measuring across a high-value resistor can still shift the reading: put a 10 MΩ meter across the lower half of a divider made of two 10 MΩ resistors and you'll read about a third of the supply instead of half. Old analogue meters were rated in ohms per volt (often 20 kΩ/V) and loaded circuits far more.
`,
  },
  {
    id: 'measuring-current',
    topic: 'basics',
    parts: [toggle('switch', '+', 'feed'), ...ledWithResistor('led', 'feed', '-', 'red', 1000)],
    check(p) {
      p.at(0.05);
      p.expect(p.dark('led'), 'the gap stops the current');
      p.set('switch', 'on', true);
      p.wait(0.05);
      p.near(p.current('led'), (9 - 1.8) / 1000, 0.1, 'the loop current');
    },
    words: `
## title

Measuring current

## summary

An ammeter goes in the loop, so the current has to flow through it.

## overview

Set to **DC amps**, a multimeter is an **ammeter**. It counts how much current flows through it.

That means the current must go through the meter. So you open a gap in the loop and let the meter bridge it. We say the meter goes **in series**.

Never put an ammeter straight across a battery. Inside, it is almost a plain wire. It would let a huge current flow. Real meters have a fuse inside for this reason.

## components

- **Battery**: 9 V.
- **Toggle switch**: off. It makes a gap in the loop.
- **Resistor**: 1 kΩ.
- **LED**: red.

## circuit

Press **Run**. The switch is off, so there is a gap and the LED is dark.

Open the **Multimeter** and pick **DC amps**. Put one probe on each side of the switch. The meter fills the gap. The LED lights and the meter shows the current: about 7 mA.

Take the meter away and tick **Switch on** instead. The LED lights with the same current.

## maths

The current is the same all the way round a loop, so the meter can go in any gap. Ohm's law tells us what to expect:

$$ I = (9 − 1.8) / 1000 ≈ 0.0072 $$

That is 7.2 mA. With the switch on, the simulator measures {{ I(led) }}.

## deeper:burden-voltage

An ammeter isn't a perfect wire: it measures current by the small voltage across an internal shunt resistor, and that "burden voltage" (often up to 200 mV on a low range) is taken away from the circuit. In low-voltage circuits this can change the very current you are measuring. Meters usually have a separate socket for the 10 A range with its own fuse; leaving a probe in the amps socket and then measuring voltage is a classic way to blow it.
`,
  },
  {
    id: 'battery-life',
    topic: 'basics',
    parts: [...ledWithResistor('led', '+', '-', 'red', 1000)],
    check(p) {
      p.at(0.05);
      p.near(p.current('led'), 0.0072, 0.1, 'the LED current');
    },
    words: `
## title

How long a battery lasts

## summary

A battery holds a set amount of charge. The more current you draw, the sooner it runs out.

## overview

A battery is like a tank of charge. Its size is called its **capacity**. It is printed in **milliamp hours**, or mAh.

A 9 V battery holds about 500 mAh. That means it could give 500 mA for one hour. Or 50 mA for ten hours. Or 5 mA for a hundred hours.

So a small current makes a battery last a long time. This is why we like LEDs. They give plenty of light from just a few milliamps.

## components

- **Battery**: 9 V.
- **Resistor**: 1 kΩ.
- **LED**: red.

## circuit

Press **Run**. Select the LED and read its current: about 7 mA.

Change the resistor to 470 Ω. The LED is brighter, but the current is about twice as big. The battery would only last half as long.

Try 4.7 kΩ. The LED is dim, but the battery would last much longer.

## maths

The time a battery lasts is its capacity over the current:

$$ t = capacity / I $$

Right now the LED draws {{ I(led) }}. For a 500 mAh battery, that gives this many hours:

$$ t = 500 / {{ I(led) * 1000 }} = {{ 0.5 / I(led) }} $$

## deeper:real-capacity

Capacity isn't fixed: it falls at higher currents (the Peukert effect), at low temperatures, and depends on the cut-off voltage you count down to. An alkaline 9 V might give 550 mAh at 25 mA but far less at 250 mA. Energy is a fairer comparison between batteries of different voltages: watt-hours = volts × amp-hours, so a 500 mAh 9 V battery stores about 4.5 Wh, while a 2500 mAh 1.5 V AA cell stores about 3.75 Wh.
`,
  },
];

export const BASICS: LessonSpec[] = [
  {
    id: 'battery-voltage',
    topic: 'basics',
    related: ['missions/light-an-led'],
    parts: [...ledWithResistor('led', '+', '-', 'red', 470)],
    check(p) {
      p.at(0.05);
      const full = p.current('led');
      p.near(full, (9 - 1.9) / 470, 0.1, 'LED current at 9 V');
      p.set('battery', 'voltage', 4.5);
      p.wait(0.05);
      p.expect(p.current('led') < full / 2, 'half the voltage gives less than half the current');
    },
    words: `
## title

Battery voltage

## summary

A bigger voltage pushes more current round the loop.

## overview

A battery has two ends, **+** and **−**. It pushes charge out of its + end, round the circuit, and back in at its − end. How hard it pushes is its **voltage**. We measure it in volts (V).

A small round cell gives 1.5 V. A square battery gives 9 V. That is six times the push.

More push means more current. More current through an LED makes it glow brighter.

## components

- **Battery**: 9 V to start with. You can change its voltage.
- **Resistor**: 470 Ω. It keeps the current safe for the LED.
- **LED**: glows when current flows through it.

## circuit

Press **Run**. The LED glows brightly.

Now select the battery and turn its **Voltage** down to 4.5 V. The LED gets dimmer. Turn it down to 3 V and it is very dim. At 1.5 V it goes out, because one cell is not enough to light it.

## maths

The LED takes about 1.8 V. The resistor gets the rest:

$$ V_R = V_battery − V_LED $$

Then Ohm's law gives the current:

$$ I = V_R / R = {{ V(led-resistor) }} / {{ led-resistor.resistance }} = {{ V(led-resistor) / led-resistor.resistance : A }} $$

The battery is set to {{ battery.voltage }} and the LED has {{ I(led) }} through it.

## deeper:cells-and-batteries

Strictly, a **cell** is one electrochemical unit, and a **battery** is several cells joined together. An alkaline cell gives about 1.5 V; a 9 V battery holds six tiny 1.5 V cells in series inside its case. The voltage comes from the chemistry of the two electrode materials, so every alkaline cell gives the same voltage whatever its size. A bigger cell does not push harder; it just holds more charge and lasts longer.
`,
  },
  ...MORE_BASICS,
];

/** New Lessons: circuit laws. Network theorems and the rules for solving circuits. */
import { ledWithResistor, part, pot, res, toggle } from '../templates/specs/parts';
import type { LessonSpec } from './types';

export const CIRCUIT_LAWS: LessonSpec[] = [
  {
    id: 'thevenin-equivalent',
    topic: 'circuit-laws',
    related: ['quizzes/predict-the-output'],
    parts: [
      res('top', '+', 'out', 10000),
      res('bottom', 'out', '-', 10000),
      res('load', 'out', '-', 10000),
    ],
    check(p) {
      p.at(0.05);
      // 4.5 V behind 5 kΩ, into 10 kΩ.
      p.near(p.voltage('load'), (4.5 * 10) / 15, 0.02, 'load voltage');
      p.set('load', 'resistance', 4700);
      p.wait(0.05);
      p.near(p.voltage('load'), (4.5 * 4.7) / 9.7, 0.02, 'load voltage with 4.7 kΩ');
    },
    words: `
## title

Thévenin: one battery, one resistor

## summary

Any mix of batteries and resistors acts like one battery with one resistor.

## overview

Some circuits look hard. They have lots of parts, and you want to know what happens when you add a **load**: the part that uses the power.

A man called Léon Thévenin found a short cut. Seen from two points, **any** circuit of batteries and resistors acts just like one battery with one resistor in series. We call them the **Thévenin voltage** and the **Thévenin resistance**.

Here, two 10 kΩ resistors make a voltage divider. Seen from its middle, it acts like a 4.5 V battery with a 5 kΩ resistor inside. Once you know that, you can work out what any load will get in one step.

## components

- **Battery**: 9 V.
- **Top and bottom resistors**: 10 kΩ each. They are the voltage divider.
- **Load resistor**: 10 kΩ, from the middle of the divider to −.

## circuit

Press **Run**. With nothing on it, the middle of the divider would sit at 4.5 V. The load pulls it down, to 3 V.

Select the load and change its **Resistance**. A small load pulls the voltage down a lot. A big load hardly pulls it at all. Check each one with the sum on the Maths tab.

## maths

The Thévenin voltage is what the middle sits at with no load:

$$ V_Th = V × R_bottom / (R_top + R_bottom) = {{ battery.voltage * bottom.resistance / (top.resistance + bottom.resistance) : V }} $$

The Thévenin resistance is the two resistors in parallel. The battery counts as a plain wire:

$$ R_Th = R_top × R_bottom / (R_top + R_bottom) = {{ top.resistance * bottom.resistance / (top.resistance + bottom.resistance) : Ω }} $$

Now treat the load as a simple voltage divider with R_Th:

$$ V_load = V_Th × R_load / (R_Th + R_load) $$

The simulator measures {{ V(load) }} across the {{ load.resistance }} load.

## deeper:finding-rth

To find R_Th in general, replace every ideal voltage source with a short circuit and every ideal current source with an open circuit, then work out the resistance seen between the two terminals. In practice you can also measure it: V_Th is the open-circuit voltage and R_Th = V_Th / I_sc, where I_sc is the short-circuit current. Thévenin's theorem holds for any linear network; with diodes or transistors it only holds for small changes around one operating point.
`,
  },
  {
    id: 'norton-equivalent',
    topic: 'circuit-laws',
    parts: [
      res('top', '+', 'out', 10000),
      res('bottom', 'out', '-', 10000),
      toggle('switch', 'out', '-'),
    ],
    check(p) {
      p.at(0.05);
      p.near(p.voltage('bottom'), 4.5, 0.02, 'open-circuit voltage');
      p.set('switch', 'on', true);
      p.wait(0.05);
      p.expect(Math.abs(p.voltage('bottom')) < 0.01, 'the switch shorts the output');
      p.near(p.live('I(switch)'), 4.5 / 5000, 0.02, 'short-circuit current');
    },
    words: `
## title

Norton: short it and measure

## summary

Measure two things, the open voltage and the short current, and you know how a circuit will behave.

## overview

The Thévenin short cut says a circuit acts like a battery and a resistor. But how do you find them on a real board, with a meter?

You measure two things at the output:

- The **open-circuit voltage**: with nothing joined to it.
- The **short-circuit current**: with a wire straight across it.

Divide one by the other, and you get the hidden resistance inside. Edward Norton used the same two numbers to draw the circuit another way: as a fixed current with a resistor beside it.

Only short a circuit like this when the current will be small. Here it is less than 1 mA, so it is safe.

## components

- **Battery**: 9 V.
- **Top and bottom resistors**: 10 kΩ each, a voltage divider.
- **Toggle switch**: shorts the middle of the divider to − when it is on.

## circuit

Press **Run**. The switch is off. Measure the middle of the divider: 4.5 V. That is the open-circuit voltage.

Now select the switch and tick **Switch on**. The middle drops to 0 V. Select the switch to see the current through it: 0.9 mA. That is the short-circuit current.

## maths

The short-circuit current is the battery voltage over the top resistor, as the bottom one is shorted out:

$$ I_sc = V / R_top = {{ battery.voltage / top.resistance : A }} $$

The hidden resistance is the open voltage over the short current:

$$ R = V_oc / I_sc = 4.5 V / 0.9 mA = 5 kΩ $$

That is the same as 10 kΩ and 10 kΩ in parallel. Right now {{ I(switch) }} flows through the switch.

## deeper:sources

A Norton equivalent is an ideal current source I_N in parallel with R_N; a Thévenin equivalent is an ideal voltage source V_Th in series with R_Th. They describe the same terminal behaviour, with R_N = R_Th and I_N = V_Th / R_Th. Converting between them ("source transformation") is a standard way to simplify a network step by step. A real voltage source is best modelled as Thévenin when its internal resistance is small, and a real current source as Norton when its internal resistance is large.
`,
  },
  {
    id: 'maximum-power-transfer',
    topic: 'circuit-laws',
    parts: [res('source', '+', 'out', 1000), res('load', 'out', '-', 1000)],
    check(p) {
      const power = (ohms: number) => {
        p.set('load', 'resistance', ohms);
        p.wait(0.05);
        return p.live('P(load)');
      };
      const matched = power(1000);
      p.near(matched, 81 / 4000, 0.03, 'power into a matched load');
      p.expect(power(470) < matched && power(2200) < matched, 'a matched load gets the most power');
    },
    words: `
## title

Maximum power transfer

## summary

A load gets the most power when its resistance matches the resistance of the source.

## overview

Every real power source has some resistance inside it. Here, a 1 kΩ resistor stands in for it. We want to send as much **power** as we can into the **load**.

If the load's resistance is very small, lots of current flows. But there is hardly any voltage across the load, so it gets little power. If the load's resistance is very big, it gets lots of voltage. But hardly any current flows, so again it gets little power.

The best is in the middle. The load gets the most power when its resistance is the **same** as the source's. Engineers call this **matching**.

## components

- **Battery**: 9 V.
- **Source resistor**: 1 kΩ. It plays the part of the resistance inside the source.
- **Load resistor**: 1 kΩ to start with. This is the part we want to power.

## circuit

Press **Run** and select the load to see its power: about 20 mW.

Now change the load's **Resistance**. Try 470 Ω, then 2.2 kΩ, then 10 kΩ. Each time the power is less than at 1 kΩ. Make a table of the power for each value and find the peak.

## maths

The current is the battery voltage over the two resistors in series:

$$ I = V / (R_source + R_load) $$

The power in the load is:

$$ P = I^2 × R_load $$

When the two resistors match, the load gets a quarter of V squared over R:

$$ P_max = V^2 / (4 × R_source) = {{ battery.voltage * battery.voltage / (4 * source.resistance) : W }} $$

Right now the load takes {{ P(load) }}.

## deeper:efficiency

At the matched point the efficiency is only 50 %: as much power is lost in the source as reaches the load. That is why the power grid does not match its loads; it keeps source resistance as low as possible to deliver energy efficiently. Matching matters where the signal is weak and every bit of it counts, such as radio antennas, audio amplifiers driving speakers and transmission lines, where impedance matching also stops reflections. The proof: dP/dR_L = 0 at R_L = R_S.
`,
  },
  {
    id: 'internal-resistance',
    topic: 'circuit-laws',
    supply: { def: 'coin-cell', id: 'cell' },
    parts: [
      ...ledWithResistor('first', '+', '-', 'red', 68),
      toggle('switch', '+', 'second-feed'),
      ...ledWithResistor('second', 'second-feed', '-', 'red', 68),
    ],
    check(p) {
      p.at(0.05);
      const alone = p.live('V(cell)');
      const dim = p.current('first');
      p.set('switch', 'on', true);
      p.wait(0.05);
      p.expect(p.live('V(cell)') < alone - 0.1, 'the cell voltage sags with two LEDs');
      p.expect(p.current('first') < dim * 0.9, 'the first LED dims');
    },
    words: `
## title

Internal resistance

## summary

A battery has a little resistance inside it, so its voltage drops when you draw more current.

## overview

We often pretend a battery gives a fixed voltage. A real battery does not. Inside it there is some **resistance**, like a small resistor hidden in the case.

When current flows, that hidden resistor uses up some voltage. The more current you draw, the more voltage it uses. So less is left for your circuit. We say the battery voltage **sags**.

A coin cell has a lot of internal resistance, about 15 Ω. That is why it cannot run a motor. Big batteries, such as the one in a car, have very little.

## components

- **Coin cell**: 3 V, with about 15 Ω inside it.
- **First LED** and its 68 Ω resistor: always on.
- **Toggle switch**: adds a second LED.
- **Second LED** and its 68 Ω resistor.

## circuit

Press **Run** and look at the voltage across the coin cell on the Maths tab.

Now select the switch and tick **Switch on**. The second LED lights. The cell's voltage drops, and the first LED gets dimmer. Both LEDs share one tired cell.

## maths

The voltage at the cell's ends is its full voltage, less what the inside uses:

$$ V_out = V_cell − I × r $$

Here r is the internal resistance. Right now the cell gives {{ V(cell) }}, and the first LED takes {{ I(first) }}.

You can find r yourself. Read the voltage and current with one LED, then with two. Then:

$$ r = (V_1 − V_2) / (I_2 − I_1) $$

## deeper:real-cells

Internal resistance comes from the electrolyte's ionic resistance, the electrode materials and the speed of the chemical reactions. It rises as a cell runs down and as it gets cold, which is why a weak battery can read a healthy voltage on a meter (almost no current) yet collapse under load. A CR2032 coin cell is rated for around 0.2 mA continuous; it can only manage short pulses of tens of mA. Battery testers therefore measure voltage under a known load.
`,
  },
  {
    id: 'current-divider-rule',
    topic: 'circuit-laws',
    parts: [
      res('feed', '+', 'node', 1000),
      res('r1', 'node', '-', 1000),
      res('r2', 'node', '-', 2200),
    ],
    check(p) {
      p.at(0.05);
      p.near(p.current('r1') / p.current('r2'), 2.2, 0.01, 'I1 / I2');
      const total = 9 / (1000 + (1000 * 2200) / 3200);
      p.near(p.current('r1'), (total * 2200) / 3200, 0.02, 'I1');
    },
    words: `
## title

The current divider

## summary

When current splits between two paths, more of it takes the easier one.

## overview

Here the current from the battery flows through one resistor. Then it comes to a fork with two paths. Some goes one way and some goes the other.

The two paths have the same voltage across them, because their ends are joined. So the path with **less** resistance gets **more** current. If one path has twice the resistance, it gets half the current.

There is a neat rule for this, called the **current divider**. It tells you how a current splits, without working out any voltages first.

## components

- **Battery**: 9 V.
- **Feed resistor**: 1 kΩ. All the current flows through it.
- **R1**: 1 kΩ, the easy path.
- **R2**: 2.2 kΩ, the harder path.

## circuit

Press **Run**. Select R1, then R2, to see the current through each. R1 gets about 2.2 times as much as R2.

Change R2's **Resistance** to 1 kΩ. Now the paths match, and the current splits in half. Make R2 bigger still, and R1 takes almost all of it.

## maths

If a total current I splits between R1 and R2, the current in R1 is:

$$ I_1 = I × R_2 / (R_1 + R_2) $$

Note that it uses the **other** resistor on top. Here the total is {{ I(feed) }}, so:

$$ I_1 = {{ I(feed) }} × {{ r2.resistance }} / ({{ r1.resistance }} + {{ r2.resistance }}) = {{ I(feed) * r2.resistance / (r1.resistance + r2.resistance) : A }} $$

The simulator measures {{ I(r1) }} in R1 and {{ I(r2) }} in R2.

## deeper:conductance

The current divider is the dual of the voltage divider. It looks neater with conductance, G = 1/R, measured in siemens: each branch takes a share of the current in proportion to its conductance, I_k = I × G_k / ΣG. That form extends to any number of parallel branches, where the two-resistor "other one on top" trick does not.
`,
  },
  {
    id: 'superposition',
    topic: 'circuit-laws',
    supply: { def: 'dc-supply', id: 'supply-a', settings: { voltage: 9, currentLimit: 1 } },
    parts: [
      {
        ...part('supply-b', 'dc-supply', { positive: 'b', negative: '-' }, { voltage: 5 }),
        // Its Pins sit one above the other, so turn it to put them on two strips.
        rotations: [90, 270],
      },
      res('ra', '+', 'node', 1000),
      res('rb', 'b', 'node', 1000),
      res('load', 'node', '-', 1000),
    ],
    check(p) {
      p.at(0.05);
      const both = p.voltage('load');
      p.near(both, 14 / 3, 0.02, 'load voltage with both supplies');
      p.set('supply-b', 'voltage', 0);
      p.wait(0.05);
      const a = p.voltage('load');
      p.set('supply-b', 'voltage', 5);
      p.set('supply-a', 'voltage', 0);
      p.wait(0.05);
      const b = p.voltage('load');
      p.near(a + b, both, 0.01, 'the sum of each supply alone');
    },
    words: `
## title

Superposition: one source at a time

## summary

With two supplies, work out what each does on its own, then add the answers.

## overview

This circuit has two power supplies. Both push current into the same load. How do you work out the voltage on the load?

There is a neat trick called **superposition**. Take one supply at a time. Set the other one to 0 V, so it acts like a plain wire. Work out the load voltage. Then do the same for the other supply. Add the two answers, and you have the real voltage with both on.

It works for any circuit made of supplies and resistors.

## components

- **Supply A**: 9 V, across the top rails.
- **Supply B**: 5 V, a second bench supply.
- **RA and RB**: 1 kΩ each. They join each supply to the middle point.
- **Load**: 1 kΩ, from the middle point to −.

## circuit

Press **Run**. Select the load: it has about 4.67 V across it.

Now select supply B and set its **Voltage** to 0 V. Note the load voltage. Set it back to 5 V. Then set supply A to 0 V, and note the load voltage again. Add your two numbers. You get the voltage you saw with both on.

## maths

With only supply A, RB and the load are in parallel, 500 Ω:

$$ V_A = 9 × 500 / (1000 + 500) = 3 V $$

With only supply B, it is the same shape:

$$ V_B = 5 × 500 / (1000 + 500) = 1.67 V $$

Add them:

$$ V = V_A + V_B = 4.67 V $$

The simulator measures {{ V(load) }} with supply A at {{ supply-a.voltage }} and supply B at {{ supply-b.voltage }}.

## deeper:linearity

Superposition follows from linearity: the node voltages are the solution of linear equations whose right-hand side is the vector of source values, so the response to a sum of sources is the sum of responses. It fails for anything non-linear (diodes, transistors) and it does not apply to power, which goes as the square of current: you cannot add the powers from each source alone. "Turning off" a source means zeroing it: a voltage source becomes a short, a current source an open circuit.
`,
  },
  {
    id: 'power-balance',
    topic: 'circuit-laws',
    parts: [res('r1', '+', 'a', 1000), res('r2', 'a', '-', 2200), res('r3', 'a', '-', 4700)],
    check(p) {
      p.at(0.05);
      const used = p.live('P(r1) + P(r2) + P(r3)');
      p.near(p.live('P(battery)'), used, 0.02, 'battery power');
    },
    words: `
## title

Power in, power out

## summary

All the power a battery gives out is used up by the parts in the circuit.

## overview

Energy can't be made from nothing, and it can't just vanish. So in any circuit, the **power** the battery gives out must equal the power the parts take in. Not a bit more, not a bit less.

Each resistor turns its share into heat. Some get more than others. But add them all up, and you get exactly what the battery supplies.

This is a good way to check your sums. If the powers don't add up, something is wrong.

## components

- **Battery**: 9 V.
- **R1**: 1 kΩ. All the current flows through it.
- **R2**: 2.2 kΩ and **R3**: 4.7 kΩ, side by side after R1.

## circuit

Press **Run**. Select each resistor and note its **power**. Then select the battery to see the power it gives out.

Add the three resistor powers. You get the battery's power. Change any **Resistance** and check again. The total always matches.

## maths

Each part's power is its voltage times its current:

$$ P = V × I $$

Add up the parts:

$$ P_1 + P_2 + P_3 = {{ P(r1) }} + {{ P(r2) }} + {{ P(r3) }} = {{ P(r1) + P(r2) + P(r3) : W }} $$

The battery gives out:

$$ P_battery = {{ P(battery) }} $$

They match.

## deeper:tellegen

This is a special case of Tellegen's theorem: for any network obeying Kirchhoff's laws, the sum over all branches of v_k × i_k is zero (with a consistent sign convention), whatever the components are. It follows from KCL and KVL alone. The battery's own internal resistance (about 1 Ω here) takes a tiny share too, so the power at the battery's terminals is very slightly less than the chemical power it converts.
`,
  },
  {
    id: 'non-ohmic-parts',
    topic: 'circuit-laws',
    parts: [
      pot('knob', '-', 'wiper', '+', 10000),
      res('resistor', 'wiper', 'led-a', 470),
      part('led', 'led', { anode: 'led-a', cathode: '-' }, { colour: 'red' }),
    ],
    check(p) {
      const ratio = (wiper: number) => {
        p.set('knob', 'wiper', wiper);
        p.wait(0.05);
        return [p.live('V(resistor) / I(resistor)'), p.live('V(led) / I(led)')] as const;
      };
      const [r1, led1] = ratio(0.4);
      const [r2, led2] = ratio(0.95);
      p.near(r1, 470, 0.01, 'resistor V/I at 0.4');
      p.near(r2, 470, 0.01, 'resistor V/I at 0.95');
      p.expect(led1 > 2 * led2, 'the LED V/I falls as the current rises');
    },
    words: `
## title

Parts that don't obey Ohm's law

## summary

A resistor keeps the same resistance at any current. An LED does not.

## overview

Ohm's law says the current through a part is the voltage across it divided by its resistance. For a resistor, that resistance stays the same, whatever the current. Double the voltage, and the current doubles. We call parts like this **ohmic**.

An LED is not like that. Below about 1.6 V, almost no current flows at all. Then, just above that, the current shoots up. Its voltage hardly changes while its current grows ten times. So if you work out V ÷ I for an LED, you get a different answer at each current.

## components

- **Battery**: 9 V.
- **Potentiometer**: 10 kΩ, used as a knob to set the voltage.
- **Resistor**: 470 Ω.
- **LED**: red.

## circuit

Press **Run**. Select the potentiometer and move its **Knob position**. Watch the Maths tab.

The resistor's V ÷ I stays at 470 Ω the whole time. The LED's V ÷ I changes a lot. At a low setting it is many kΩ. Turn it up and it falls to about 100 Ω.

## maths

For the resistor:

$$ V / I = {{ V(resistor) / I(resistor) : Ω }} $$

For the LED:

$$ V / I = {{ V(led) / I(led) : Ω }} $$

The LED has {{ V(led) }} across it and {{ I(led) }} through it.

## deeper:diode-equation

A diode follows the Shockley equation, I = I_S (e^(V / n V_T) − 1), so its current grows exponentially with voltage: roughly ten times for every 60 mV × n. Its "static resistance" V/I therefore means little; engineers use the small-signal (dynamic) resistance r_d = n V_T / I instead, about 26 Ω × n at 1 mA. Filament lamps and thermistors are non-ohmic for a different reason: their resistance changes with temperature as current heats them.
`,
  },
  {
    id: 'solving-a-network',
    topic: 'circuit-laws',
    related: ['quizzes/predict-the-output'],
    parts: [
      res('r1', '+', 'a', 1000),
      res('r2', 'a', '-', 2200),
      res('r3', 'a', 'b', 1000),
      res('r4', 'b', '-', 1200),
    ],
    check(p) {
      p.at(0.05);
      p.near(p.current('r1'), 9 / 2100, 0.02, 'total current');
      p.near(p.voltage('r4'), (9 / 2100 / 2) * 1200, 0.02, 'voltage across R4');
    },
    words: `
## title

Solving a network

## summary

Squash a circuit down step by step, then open it back up to find every voltage and current.

## overview

This circuit mixes series and parallel. It looks tricky, but you can solve it with a few simple steps.

First, **squash** it. Find two resistors in series, and swap them for one. Find two in parallel, and swap them for one. Keep going until only one resistor is left. Now Ohm's law gives the current from the battery.

Then **open it back up**. Go back through your steps. Use the current to find each voltage, and each voltage to find the next current. Soon you know them all.

## components

- **Battery**: 9 V.
- **R1**: 1 kΩ, in series with the rest.
- **R2**: 2.2 kΩ, one branch.
- **R3**: 1 kΩ and **R4**: 1.2 kΩ, in series, as the other branch.

## circuit

Work out the numbers on paper first. Then press **Run**, select each resistor, and check your answers. Change a **Resistance** and solve it again.

## maths

Squash R3 and R4 in series:

$$ R_34 = 1000 + 1200 = 2200 Ω $$

R2 and R_34 are both 2.2 kΩ, in parallel, so they make 1.1 kΩ. Add R1:

$$ R_total = 1000 + 1100 = 2100 Ω $$

The battery current is:

$$ I = 9 / 2100 = 4.29 mA $$

It splits in half between the two equal branches, so R4 gets about 2.14 mA:

$$ V_4 = 2.14 mA × 1200 Ω = 2.57 V $$

The simulator measures {{ I(r1) }} through R1 and {{ V(r4) }} across R4.

## deeper:nodal-analysis

Series-parallel reduction only works when the network can be reduced that way. Bridges and circuits with several sources need a systematic method: nodal analysis (write KCL at each node with unknown node voltages, giving one linear equation per node) or mesh analysis (KVL around each loop with unknown loop currents). Nodal analysis is what circuit simulators, including this one, use: modified nodal analysis builds a conductance matrix and solves it for every time step.
`,
  },
];

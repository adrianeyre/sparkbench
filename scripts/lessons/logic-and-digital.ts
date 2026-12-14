/** New Lessons: logic and digital. */
import {
  astable555,
  button,
  cap,
  CD40_GATE_PINS,
  hex,
  ledWithResistor,
  NOR_GATE_PINS,
  part,
  quadGate,
  res,
  toggle,
} from '../templates/specs/parts';
import type { Probe } from './probe';
import { LIT } from './probe';
import type { LessonSpec } from './types';

const FIVE_VOLTS = { def: 'battery', settings: { voltage: 5 } } as const;

/** Times an LED turned on after `from`. */
function turnOns(p: Probe, led: string, from = 0): number[] {
  const times: number[] = [];
  let on = false;
  for (const s of p.run.samples) {
    if (s.time < from) continue;
    const now = Math.abs(s.elements[`${led}/d`]?.current ?? 0) > LIT;
    if (now && !on) times.push(s.time);
    on = now;
  }
  return times;
}

/** Sets switch-a and switch-b through 00, 01, 10, 11 and reads the given LEDs each time. */
function truthTable(p: Probe, leds: readonly string[]): boolean[][] {
  const rows: boolean[][] = [];
  for (const [a, b] of [
    [false, false],
    [false, true],
    [true, false],
    [true, true],
  ] as const) {
    p.set('switch-a', 'on', a);
    p.set('switch-b', 'on', b);
    p.wait(0.05);
    rows.push(leds.map((id) => p.lit(id)));
  }
  return rows;
}

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** Two input switches, each with a 10 kΩ pull-down. */
const inputs = () => [
  toggle('switch-a', '+', 'a'),
  res('pull-a', 'a', '-', 10000),
  toggle('switch-b', '+', 'b'),
  res('pull-b', 'b', '-', 10000),
];

export const LOGIC_AND_DIGITAL: LessonSpec[] = [
  {
    id: 'active-low-inputs',
    topic: 'logic-and-digital',
    supply: FIVE_VOLTS,
    parts: [
      hex('chip', 'not-gate', [['in', 'out']]),
      res('pull-up', '+', 'in', 10000),
      button('button', 'in', '-'),
      ...ledWithResistor('led', 'out', '-', 'red', 330),
    ],
    check(p) {
      p.at(0.05);
      p.expect(p.dark(), 'dark with the button up');
      p.stim('button', 'pressed', true);
      p.wait(0.05);
      p.expect(p.lit(), 'lit while the button is held');
      p.stim('button', 'pressed', false);
      p.wait(0.05);
      p.expect(p.dark(), 'dark again when it is let go');
    },
    words: `
## title

Active-low inputs

## summary

A resistor to + holds a logic input high until a button pulls it low.

## overview

A logic input must always be a clear 1 or a clear 0. An input joined to nothing is called **floating**. It might read 1, or 0, or flip between them. Real chips can go wrong like this.

A **pull-up resistor** fixes it. It joins the input to +. With nothing else on the input, almost no current flows, so the input sits at 5 V. That is a 1.

The button goes from the input to −. Press it, and it joins the input straight to 0 V. Now the input reads 0. The resistor stops this from being a short circuit, as only a small current flows through it.

This button gives a 0 when pressed. We call that **active low**. The NOT gate turns it the other way, so the LED lights when you press.

## components

- **Battery**: 5 V.
- **NOT gate**: the 74HC04. Only one of its six gates is used.
- **Pull-up resistor**: 10 kΩ, from + to the input.
- **Push button**: from the input to −.
- **Resistor**: 330 Ω, to keep the LED safe.
- **LED**: shows the gate's output.

## circuit

Press **Run**. The input is pulled up to 1, so the NOT gate's output is 0. The LED is dark.

Select the button and use **Press and hold**. The input drops to 0, the output goes to 1, and the LED lights. Let go and it goes out.

Try a 100 kΩ pull-up. It still works, and wastes less current when you press.

## maths

With the button up, the input is at the supply voltage, {{ battery.voltage }}. With it pressed, the pull-up has the whole supply across it. Its current is then:

$$ I = V / R = {{ battery.voltage / pull-up.resistance : A }} $$

That is tiny, so very little power is wasted. Right now {{ I(pull-up) }} flows through the pull-up.

## deeper:choosing-a-value

A pull-up must be small enough to win against leakage and noise, and large enough not to waste current when the input is held low. CMOS inputs draw well under 1 µA, so anything from 4.7 kΩ to 100 kΩ works; 10 kΩ is the habit. Smaller values give faster edges, because the resistor charges the input's few picofarads of capacitance more quickly, which matters on shared lines such as I²C, where pull-ups of 2.2–4.7 kΩ are usual. Many microcontrollers have switchable internal pull-ups of around 20–50 kΩ.
`,
  },
  {
    id: 'nor-gates',
    topic: 'logic-and-digital',
    supply: FIVE_VOLTS,
    parts: [
      quadGate('chip', 'nor-gate', [['a', 'b', 'y']], NOR_GATE_PINS),
      ...inputs(),
      ...ledWithResistor('led', 'y', '-', 'green', 330),
    ],
    check(p) {
      p.at(0.02);
      const table = truthTable(p, ['led']).map((r) => r[0]);
      p.expect(same(table, [true, false, false, false]), `NOR table is ${JSON.stringify(table)}`);
    },
    words: `
## title

NOR gates

## summary

A NOR gate's output is 1 only when neither input is 1.

## overview

**NOR** means "not OR". It is an OR gate with a NOT on its output.

An OR gate gives 1 if A or B is 1. A NOR gate flips that. Its output is 1 only when A and B are both 0. If either input is 1, the output is 0.

Think of a room light that should be on only when nobody is in the room. Two sensors each give 1 if they see someone. The light should be on when neither one does. That is NOR.

The chip here is a 74HC02. It has four NOR gates. Its pins are in a different order to most gate chips: on each gate, the output comes first.

## components

- **Battery**: 5 V.
- **NOR gate**: the 74HC02, across the gap in the middle of the breadboard.
- **Two toggle switches**: set inputs A and B. They both start off.
- **Two pull-down resistors**: 10 kΩ each. They hold the inputs low when the switches are off.
- **Resistor**: 330 Ω, to keep the LED safe.
- **LED**: shows the output.

## circuit

Press **Run**. Both inputs are 0, so the LED is lit.

Tick **Switch on** for switch A. The LED goes out. Untick A and tick B. Still out. Tick both: still out. Only "neither" lights the LED.

## maths

NOR is OR, then NOT:

$$ Y = NOT (A + B) $$

The truth table is:

- A = 0, B = 0 gives Y = 1
- A = 0, B = 1 gives Y = 0
- A = 1, B = 0 gives Y = 0
- A = 1, B = 1 gives Y = 0

Right now {{ I(led) }} flows through the LED.

## deeper:universal-nor

Like NAND, NOR is a universal gate: NOT A is A NOR A, A OR B is NOT (A NOR B), and A AND B is (NOT A) NOR (NOT B). The Apollo Guidance Computer was built almost entirely from a single type of chip containing two three-input NOR gates, about 5,600 of them, precisely because one well-understood part simplified manufacture and testing.
`,
  },
  {
    id: 'set-reset-latch',
    topic: 'logic-and-digital',
    parts: [
      quadGate(
        'chip',
        'cd4001-nor',
        [
          ['reset', 'q-bar', 'q'],
          ['set', 'q', 'q-bar'],
        ],
        CD40_GATE_PINS,
      ),
      button('set-button', '+', 'set'),
      res('set-pull-down', 'set', '-', 10000),
      button('reset-button', '+', 'reset'),
      res('reset-pull-down', 'reset', '-', 10000),
      cap('power-on-reset', '+', 'reset', 1e-6),
      ...ledWithResistor('led', 'q', '-', 'red', 1000),
    ],
    check(p) {
      p.at(0.2);
      p.expect(p.dark(), 'the latch starts off');
      p.press('set-button');
      p.wait(0.1);
      p.expect(p.lit(), 'set turns the LED on, and it stays on');
      p.press('set-button');
      p.expect(p.lit(), 'a second set changes nothing');
      p.press('reset-button');
      p.wait(0.1);
      p.expect(p.dark(), 'reset turns it off, and it stays off');
    },
    words: `
## title

The set–reset latch

## summary

Two NOR gates that feed each other can remember which button you pressed last.

## overview

A gate on its own has no memory. Its output only depends on its inputs right now. But join two gates in a loop, and something new happens.

Here each NOR gate's output goes into the other gate's input. Say the top output, **Q**, is 1. That 1 goes into the bottom gate and forces its output to 0. That 0 goes back into the top gate and helps keep Q at 1. The loop holds itself. It works the same way with Q at 0.

So the loop has two steady states. The **set** button pushes it into Q = 1. The **reset** button pushes it into Q = 0. When you let go, it stays where you left it. This is a **latch**. It stores one bit.

## components

- **Battery**: 9 V. CD4000 chips work from 3 V to 15 V.
- **NOR gates**: the CD4001. Two of its four gates make the latch.
- **Set and reset buttons**: each with a 10 kΩ pull-down resistor.
- **Capacitor**: 1 µF, from + to reset. It gives reset a short pulse at switch-on, so the latch starts at 0.
- **Resistor**: 1 kΩ, to keep the LED safe.
- **LED**: shows Q.

## circuit

Press **Run**. The LED is off.

Select the set button and use **Press and hold**, then let go. The LED lights and stays lit. Press set again: nothing changes. Now press reset. The LED goes out and stays out.

## maths

The latch's next state follows a simple rule. S is set and R is reset:

$$ Q_next = S + NOT R · Q $$

In words: Q becomes 1 if you press set. It stays 1 if it was 1 and you do not press reset. Pressing both at once is not allowed, as it forces both outputs to 0.

Right now {{ I(led) }} flows through the LED.

## deeper:sram

An SR latch is the ancestor of every static memory cell. A modern SRAM bit is two cross-coupled CMOS inverters (four transistors) plus two access transistors, the same feedback loop with the set and reset paths replaced by bit lines that overpower it during a write. The "forbidden" S = R = 1 state isn't dangerous, but when both are released together the latch races to an unpredictable state, which is why gated and edge-triggered flip-flops were developed.
`,
  },
  {
    id: 'clock-signals',
    topic: 'logic-and-digital',
    supply: FIVE_VOLTS,
    parts: [
      hex('chip', 'schmitt-inverter', [['cap', 'out']]),
      res('feedback', 'out', 'cap', 47000),
      cap('timing-cap', 'cap', '-', 10e-6),
      ...ledWithResistor('led', 'out', '-', 'blue', 330),
    ],
    check(p) {
      p.at(3);
      const on = turnOns(p, 'led', 0.5);
      p.expect(on.length >= 3, `the LED blinks (${on.length} times in 2.5 s)`);
      const slow = on.length;
      p.set('timing-cap', 'capacitance', 22e-6);
      p.at(3.6);
      p.at(6.5);
      const later = turnOns(p, 'led', 4).length;
      p.expect(later < slow, 'a bigger capacitor blinks more slowly');
    },
    words: `
## title

Clock signals

## summary

One Schmitt NOT gate, a resistor and a capacitor make a clock that ticks by itself.

## overview

Most digital circuits step along in time with a **clock**. A clock is a signal that goes 0, 1, 0, 1, on and on, at a steady rate. Each rise is a tick.

Here one gate makes a clock. It is a **Schmitt** NOT gate. It switches high when its input falls below a low mark, and low when its input rises above a high mark. Between the marks it holds still.

The resistor joins the output back to the input, where a capacitor sits. When the output is 1, the capacitor fills through the resistor. When it passes the high mark, the output flips to 0. Now the capacitor drains back through the resistor. When it drops past the low mark, the output flips to 1 again. And so it goes on, for ever.

## components

- **Battery**: 5 V.
- **Schmitt NOT gate**: the 74HC14. One of its six gates is used.
- **Resistor**: 47 kΩ, from the output back to the input.
- **Capacitor**: 10 µF, from the input to −.
- **Resistor**: 330 Ω, to keep the LED safe.
- **LED**: shows the clock.

## circuit

Press **Run**. The LED blinks two or three times a second.

Select the capacitor and raise its **Capacitance** to 22 µF. The clock ticks more slowly. Try a smaller resistor to make it faster.

## maths

How fast the capacitor fills and drains is set by the time constant:

$$ τ = R × C = {{ feedback.resistance * timing-cap.capacitance : s }} $$

Each tick takes a bit less than one time constant. So a bigger R or C gives a slower clock. The number of ticks each second is the clock's frequency, in hertz (Hz).

## deeper:why-schmitt

An ordinary inverter won't oscillate cleanly here: with a single threshold, the feedback settles the input right at the switching point, where the output sits halfway and the gate draws heavy shoot-through current. The Schmitt trigger's two thresholds (typically about 1.6 V and 2.6 V on a real 74HC14 at 5 V; the simulated chip uses about 2.0 V and 2.9 V) give the capacitor a fixed band to cross each half-cycle. Since those thresholds vary from chip to chip and with supply, this oscillator is simple but only accurate to perhaps ±20 %; computers use quartz crystals instead.
`,
  },
  {
    id: 'divide-by-two',
    topic: 'logic-and-digital',
    supply: FIVE_VOLTS,
    parts: [
      ...astable555('clock', 'clk', 1000, 22000, 22e-6),
      part('chip', 'd-flip-flop', {
        '14': '+',
        '7': '-',
        '3': 'clk',
        '2': 'q-bar',
        '6': 'q-bar',
        '5': 'q',
      }),
      ...ledWithResistor('clock-led', 'clk', '-', 'yellow', 330),
      ...ledWithResistor('half-led', 'q', '-', 'green', 330),
    ],
    check(p) {
      p.at(6);
      const ticks = turnOns(p, 'clock-led', 0.5).length;
      const halves = turnOns(p, 'half-led', 0.5).length;
      p.expect(ticks >= 6, `the clock ticks (${ticks})`);
      p.expect(Math.abs(ticks - 2 * halves) <= 1, `${ticks} ticks, ${halves} halves`);
    },
    words: `
## title

Divide by two

## summary

A D flip-flop that feeds its own output back flips once per clock tick, so it runs at half the speed.

## overview

A **D flip-flop** copies its D input to its output Q each time the clock rises. It also has a second output, **Q bar**, which is always the opposite of Q.

What if we join Q bar back to D? Say Q is 0. Then Q bar is 1, so D is 1. On the next tick, Q becomes 1. Now Q bar is 0, so D is 0. On the next tick, Q goes back to 0.

So Q flips on every tick. It takes two ticks to go round once: up, then down. Its rate is half the clock's rate. This is called **dividing by two**. Chain a few of these and you get a counter.

## components

- **Battery**: 5 V.
- **555 timer**: makes the clock, with 1 kΩ, 22 kΩ and 22 µF.
- **D flip-flop**: the 74HC74, with Q bar joined to D.
- **Yellow LED**: shows the clock, with a 330 Ω resistor.
- **Green LED**: shows Q, with a 330 Ω resistor.

## circuit

Press **Run**. The yellow LED blinks about once a second. The green LED changes each time the yellow one comes on. So it blinks half as often.

Change the clock's capacitor, **clock-c**, to a smaller value. Both speed up, and green is still half of yellow.

## maths

On each rising clock edge the flip-flop copies D, which is Q bar:

$$ Q_next = NOT Q $$

So the output's frequency is half the clock's:

$$ f_Q = f_clock / 2 $$

## deeper:ripple-counters

Feed one divide-by-two stage's Q-bar output into the next stage's clock and you have a ripple counter: n stages divide by 2ⁿ and their Q outputs read out a binary count. Quartz watches do exactly this, dividing a 32,768 Hz crystal (2¹⁵) by fifteen stages to get one tick per second. The flaw of ripple counters is that each stage adds its own propagation delay, so the outputs don't all change at the same instant; synchronous counters clock every stage together to avoid it.
`,
  },
  {
    id: 'jk-flip-flops',
    topic: 'logic-and-digital',
    supply: FIVE_VOLTS,
    parts: [
      part('chip', 'jk-flip-flop', {
        '16': '+',
        '8': '-',
        '1': 'clk',
        '2': 'k',
        '3': 'j',
        '5': 'q',
      }),
      toggle('switch-j', '+', 'j', true),
      res('pull-j', 'j', '-', 10000),
      toggle('switch-k', '+', 'k', true),
      res('pull-k', 'k', '-', 10000),
      button('button', '+', 'clk'),
      res('pull-clock', 'clk', '-', 10000),
      ...ledWithResistor('led', 'q', '-', 'yellow', 330),
    ],
    check(p) {
      p.at(0.05);
      const start = p.lit();
      p.press('button');
      p.expect(p.lit() !== start, 'J = K = 1: a press toggles Q');
      p.press('button');
      p.expect(p.lit() === start, 'and a second press toggles it back');
      p.set('switch-j', 'on', false);
      p.set('switch-k', 'on', false);
      p.wait(0.05);
      const held = p.lit();
      p.press('button');
      p.expect(p.lit() === held, 'J = K = 0: Q holds');
      p.set('switch-j', 'on', true);
      p.wait(0.05);
      p.press('button');
      p.expect(p.lit(), 'J = 1, K = 0: Q sets to 1');
      p.set('switch-j', 'on', false);
      p.set('switch-k', 'on', true);
      p.wait(0.05);
      p.press('button');
      p.expect(p.dark(), 'J = 0, K = 1: Q resets to 0');
    },
    words: `
## title

JK flip-flops

## summary

A JK flip-flop can hold, set, reset or flip over each time the clock ticks.

## overview

A **JK flip-flop** has two inputs, **J** and **K**, and a clock. It only acts at one moment: when the clock falls from 1 to 0. Then it looks at J and K and does one of four things:

- J = 0, K = 0: **hold**. Q stays as it is.
- J = 1, K = 0: **set**. Q becomes 1.
- J = 0, K = 1: **reset**. Q becomes 0.
- J = 1, K = 1: **toggle**. Q flips to the other state.

The toggle mode is what makes it so handy. With J and K both at 1, each tick flips Q over. That is the heart of a counter.

## components

- **Battery**: 5 V.
- **JK flip-flop**: the 74HC112, a 16-pin chip with two flip-flops. One is used.
- **Two toggle switches**: set J and K. They both start on. Each has a 10 kΩ pull-down.
- **Push button**: the clock, with a 10 kΩ pull-down. The flip-flop acts when you let go.
- **Resistor**: 330 Ω, to keep the LED safe.
- **LED**: shows Q.

## circuit

Press **Run**. J and K are both on, so the flip-flop is set to toggle.

Select the button and use **Press and hold**, then let go. The LED changes. Press again and it changes back. Each press flips it.

Now untick **Switch on** for both J and K, and press: nothing changes. Then try J on with K off, and J off with K on. Fill in all four rows of the table yourself.

## maths

All four rows fit in one rule. Q is the state now:

$$ Q_next = J · NOT Q + NOT K · Q $$

Try it for J = K = 1. The rule becomes Q next = NOT Q, which is a toggle.

Right now {{ I(led) }} flows through the LED.

## deeper:edge-triggering

The 74HC112 is negative-edge triggered: it samples J and K just before the clock's falling edge. Early JK designs were "master–slave" types that were sensitive to J and K for the whole time the clock was high (ones-catching), which made them glitch-prone. Edge triggering fixes that. A JK with J = K = 1 is a T (toggle) flip-flop, and a JK with K wired to NOT J behaves like a D flip-flop, so the JK is sometimes called the universal flip-flop.
`,
  },
  {
    id: 'nand-is-universal',
    topic: 'logic-and-digital',
    parts: [
      quadGate(
        'chip',
        'cd4011-nand',
        [
          ['a', 'b', 'x'],
          ['x', 'x', 'y'],
        ],
        CD40_GATE_PINS,
      ),
      ...inputs(),
      ...ledWithResistor('led', 'y', '-', 'green', 1000),
    ],
    check(p) {
      p.at(0.02);
      const table = truthTable(p, ['led']).map((r) => r[0]);
      p.expect(same(table, [false, false, false, true]), `two NANDs give ${JSON.stringify(table)}`);
    },
    words: `
## title

NAND can make any gate

## summary

Two NAND gates wired together act just like an AND gate.

## overview

A **NAND** gate gives 0 only when both inputs are 1. It is AND followed by NOT.

Here is a trick. Join both inputs of a NAND gate together. Now A and B are always the same. If the input is 0, the output is 1. If the input is 1, the output is 0. So a NAND with its inputs joined is a **NOT** gate.

Now put that NOT gate after a normal NAND. NAND then NOT gives "not not AND", which is just **AND**.

You can build OR, NOR and XOR from NAND gates too. That is why NAND is called a **universal** gate. A factory only needs to make one kind of gate.

## components

- **Battery**: 9 V. CD4000 chips work from 3 V to 15 V.
- **NAND gates**: the CD4011. Two of its four gates are used.
- **Two toggle switches**: set inputs A and B, each with a 10 kΩ pull-down.
- **Resistor**: 1 kΩ, to keep the LED safe.
- **LED**: shows the output of the second gate.

## circuit

Press **Run**. Both switches are off, and the LED is dark.

Try each switch on its own. Still dark. Now tick **Switch on** for both. The LED lights. Only both together light it, just like an AND gate.

## maths

The first gate gives NOT (A AND B). The second gate, with its inputs joined, flips it back:

$$ X = NOT (A · B) $$

$$ Y = NOT X = A · B $$

Right now {{ I(led) }} flows through the LED.

## deeper:why-nand

In CMOS, a NAND gate is four transistors: two PMOS in parallel to the supply and two NMOS in series to ground. AND needs six, as it is a NAND plus an inverter, so inverting gates are the natural, cheapest building blocks. Logic synthesis tools exploit this, mapping designs onto NAND, NOR and AND-OR-invert cells. An OR from NANDs needs three gates: invert each input, then NAND them (De Morgan: A + B = NOT(NOT A · NOT B)). XOR takes four.
`,
  },
  {
    id: 'half-adder',
    topic: 'logic-and-digital',
    supply: FIVE_VOLTS,
    parts: [
      quadGate('xor-chip', 'xor-gate', [['a', 'b', 'sum']]),
      quadGate('and-chip', 'and-gate', [['a', 'b', 'carry']]),
      ...inputs(),
      ...ledWithResistor('sum-led', 'sum', '-', 'green', 330),
      ...ledWithResistor('carry-led', 'carry', '-', 'red', 330),
    ],
    check(p) {
      p.at(0.02);
      const table = truthTable(p, ['carry-led', 'sum-led']);
      p.expect(
        same(table, [
          [false, false],
          [false, true],
          [false, true],
          [true, false],
        ]),
        `half adder gives ${JSON.stringify(table)}`,
      );
    },
    words: `
## title

A half adder

## summary

An XOR gate and an AND gate add two bits and give a sum and a carry.

## overview

Computers add numbers in **binary**, which uses only the digits 0 and 1. Adding two bits has just four cases:

- 0 + 0 = 0
- 0 + 1 = 1
- 1 + 0 = 1
- 1 + 1 = 10, which is two in binary

The last one needs two digits. The right digit is the **sum**. The left digit is the **carry**, which moves on to the next column, just as in normal adding.

Look at the sum bit. It is 1 when the inputs are different. That is an **XOR** gate. Now the carry bit. It is 1 only when both inputs are 1. That is an **AND** gate. So two gates can add! This is called a **half adder**.

## components

- **Battery**: 5 V.
- **XOR gate**: the 74HC86. Its output is the sum.
- **AND gate**: the 74HC08. Its output is the carry.
- **Two toggle switches**: the two bits, A and B. Each has a 10 kΩ pull-down.
- **Green LED**: the sum, with a 330 Ω resistor.
- **Red LED**: the carry, with a 330 Ω resistor.

## circuit

Press **Run**. Both bits are 0, so both LEDs are dark: 0 + 0 = 0.

Tick **Switch on** for A. The green sum LED lights: 0 + 1 = 1. Now tick B as well. The green LED goes out and the red carry LED lights. Read red then green: 10, which is two.

## maths

The sum is A XOR B, and the carry is A AND B:

$$ S = A XOR B $$

$$ C = A · B $$

Read the carry and the sum together as a two-digit binary number. It is always A + B.

## deeper:full-adder

A half adder can't take a carry in from a lower column, so it only works for the lowest bit. A full adder adds three bits (A, B and carry-in) and is two half adders plus an OR gate: S = A ⊕ B ⊕ Cin, Cout = A·B + Cin·(A ⊕ B). Chain n full adders, each carry-out feeding the next carry-in, and you get an n-bit ripple-carry adder. Its speed is limited by the carry rippling through every stage, so fast processors use carry-lookahead logic instead.
`,
  },
  {
    id: 'binary-numbers',
    topic: 'logic-and-digital',
    supply: FIVE_VOLTS,
    parts: [
      part(
        'dip',
        'dip-switch',
        { '1': '+', '2': '+', '3': '+', '4': '+', '8': 'b8', '7': 'b4', '6': 'b2', '5': 'b1' },
        { on1: true, on2: false, on3: true, on4: false },
      ),
      ...ledWithResistor('bit8', 'b8', '-', 'red', 330),
      ...ledWithResistor('bit4', 'b4', '-', 'red', 330),
      ...ledWithResistor('bit2', 'b2', '-', 'red', 330),
      ...ledWithResistor('bit1', 'b1', '-', 'red', 330),
    ],
    check(p) {
      const value = () =>
        (p.lit('bit8') ? 8 : 0) +
        (p.lit('bit4') ? 4 : 0) +
        (p.lit('bit2') ? 2 : 0) +
        (p.lit('bit1') ? 1 : 0);
      p.at(0.05);
      p.expect(value() === 10, `starts at ten, not ${value()}`);
      for (const s of ['on1', 'on2', 'on3', 'on4']) p.set('dip', s, true);
      p.wait(0.05);
      p.expect(value() === 15, `all on gives 15, not ${value()}`);
      for (const s of ['on1', 'on2', 'on3']) p.set('dip', s, false);
      p.wait(0.05);
      p.expect(value() === 1, `only switch 4 gives 1, not ${value()}`);
    },
    words: `
## title

Binary numbers

## summary

Four switches and four LEDs show how to count from 0 to 15 with only 1s and 0s.

## overview

We count in tens. Each place in a number is worth ten times the place to its right: ones, tens, hundreds.

Digital circuits count in twos. This is called **binary**. Each wire can only be 0 or 1, so each place can only hold a 0 or a 1. And each place is worth twice the place to its right: ones, twos, fours, eights.

Each 0 or 1 is called a **bit**. Four bits can count from 0 (0000) up to 15 (1111). Eight bits make a **byte**, which can count up to 255.

## components

- **Battery**: 5 V.
- **DIP switch**: four tiny switches in one block. They set the four bits.
- **Four LEDs**: each with a 330 Ω resistor. From left to right they are worth 8, 4, 2 and 1.

## circuit

Press **Run**. The 8 and 2 LEDs are lit. That is 1010 in binary. Add up the lit places: 8 + 2 = 10.

Select the DIP switch and tick or untick **Switch 1 on** to **Switch 4 on**. Can you show 5? What about 12? Turn all four on to see the biggest number, 15.

## maths

Add up the place values of the bits that are 1. For 1010:

$$ 1 × 8 + 0 × 4 + 1 × 2 + 0 × 1 = 10 $$

With n bits, the biggest number you can show is:

$$ 2^n − 1 $$

So four bits go up to 15, and eight bits go up to 255.

## deeper:hex

Long binary numbers are hard to read, so engineers group bits in fours and write each group as one hexadecimal digit, 0–9 then A–F for 10–15. The byte 1010 1111 is 0xAF, or 175. Colours on web pages (#FF8800) and memory addresses are written this way. Negative numbers are usually stored in two's complement, where the top bit carries a weight of −2ⁿ⁻¹, so four bits cover −8 to +7 and the same adder circuit handles both signs.
`,
  },
  {
    id: 'cmos-logic',
    topic: 'logic-and-digital',
    parts: [
      quadGate('chip', 'cd4081-and', [['a', 'b', 'y']], CD40_GATE_PINS),
      ...inputs(),
      ...ledWithResistor('led', 'y', '-', 'yellow', 1000),
    ],
    check(p) {
      p.at(0.02);
      for (const v of [9, 5, 12]) {
        p.set('battery', 'voltage', v);
        const table = truthTable(p, ['led']).map((r) => r[0]);
        p.expect(
          same(table, [false, false, false, true]),
          `AND at ${v} V gives ${JSON.stringify(table)}`,
        );
      }
    },
    words: `
## title

CMOS logic chips

## summary

CD4000 logic chips work from 3 V right up to 15 V, and need almost no current.

## overview

There are two big families of logic chips. Chips with **74HC** in their name want a supply near 5 V. Chips with **CD40** in their name are older and slower, but they are not fussy. They work from 3 V to 15 V. So they run straight from a 9 V battery.

Both families are **CMOS**. Their inputs take almost no current. A chip that is not switching uses tiny power. That is why a CMOS clock can run for years on one cell.

What counts as a 1 or a 0? For CMOS, it depends on the supply. Near + is a 1. Near − is a 0. The switch point is about halfway.

## components

- **Battery**: 9 V to start with.
- **AND gate**: the CD4081, with four AND gates. Its pins are not quite the same as the 74HC08's.
- **Two toggle switches**: set A and B, each with a 10 kΩ pull-down.
- **Resistor**: 1 kΩ, to keep the LED safe.
- **LED**: shows the output.

## circuit

Press **Run**. Tick **Switch on** for both switches. The LED lights, as A AND B is 1.

Now select the battery and change its **Voltage** to 5 V. The gate still works, though the LED is dimmer. Try 12 V. It still works. Check each switch pattern at each voltage.

## maths

A CMOS output swings almost all the way from 0 V to the supply. So the LED gets less current at a lower supply:

$$ I = (V − V_LED) / R = {{ (battery.voltage - 2) / led-resistor.resistance : A }} $$

An input reads 1 above about half the supply, here {{ battery.voltage / 2 : V }}.

## deeper:families

The CD4000 series (RCA, 1968) uses metal-gate CMOS with propagation delays of 50–250 ns, and its output current is modest, a few milliamps, especially at low supply. The 74HC series is silicon-gate CMOS with 74-series pinouts, about ten times faster, but limited to 2–6 V. 74HCT parts have TTL-compatible input thresholds (about 1.4 V), for mixing with old 5 V TTL. Modern families such as 74LVC run at 1.65–3.6 V to match microcontrollers. All CMOS inputs should never be left floating in a real build, even on unused gates.
`,
  },
];

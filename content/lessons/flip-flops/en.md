## title

Flip-flops: digital memory

## summary

A flip-flop remembers a 1 or a 0, even after its input changes.

## overview

A gate's output changes as soon as its inputs change. It can't remember anything. To remember, you need a **flip-flop**.

This chip is a **D flip-flop**. It has a data input, called **D**, a **clock** input and an output, called **Q**. The flip-flop only looks at D at one moment: when the clock goes from low to high. Then it copies D to Q, and holds it there. Changing D at any other time does nothing.

So a flip-flop stores one **bit**, a single 1 or 0. Computer memory is built from millions of tiny bits like this.

## components

- **Battery**: 5 V.
- **D flip-flop**: the 74HC74, sitting across the gap in the middle of the breadboard.
- **Toggle switch**: sets D, with a 10 kΩ pull-down resistor. It starts off.
- **Push button**: the clock, with a 10 kΩ pull-down resistor. Pressing it makes the clock go high.
- **Resistor**: 330 Ω, to keep the LED safe.
- **LED**: shows Q, the stored bit.

## circuit

Press **Run**. The LED is dark: the flip-flop holds 0.

Tick the switch's **Switch on** setting, so D is 1. Nothing happens yet. Now press **Hold to press** under the push button. On the press, the flip-flop copies D, and the LED lights.

Untick **Switch on**. The LED stays lit. The flip-flop remembers the 1. Press the button again, and it copies the new D, 0, so the LED goes out.

## maths

When the clock goes from low to high, the flip-flop copies D to Q. At every other time, Q stays as it was:

$$ Q_next = D $$

The truth table only has a row for the moment the clock rises:

- D = 0 when the clock rises: Q becomes 0
- D = 1 when the clock rises: Q becomes 1
- No rising clock: Q stays the same

Right now {{ I(led) }} flows through the LED.

## deeper:edges

Being **edge-triggered** is what makes flip-flops useful: every flip-flop in a computer samples its input at the same instant, on the clock edge, so signals that are still changing can't race through. The 74HC74 also has preset and clear inputs that force Q to 1 or 0 at any time (here they're held inactive), and a Q̄ output that is always the opposite of Q. Real push buttons bounce, giving several clock edges per press, so a real circuit would debounce the button first.

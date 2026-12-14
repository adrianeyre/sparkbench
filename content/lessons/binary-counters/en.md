## title

Binary counters

## summary

A counter chip counts button presses, and shows the count in binary.

## overview

A **counter** is a chain of flip-flops. Each time its clock input gets a pulse, the number it holds goes up by one.

It shows the number in **binary**, using only 1s and 0s. In our normal numbers, each place is worth ten times the one to its right: ones, tens, hundreds. In binary, each place is worth **two** times the one to its right: ones, twos, fours, eights.

This chip, the 74HC393, has two 4-bit counters. We use the first. Its four outputs light four LEDs. With four bits it can count from 0 up to 15, then it starts again at 0.

## components

- **Battery**: 5 V.
- **Binary counter**: the 74HC393, sitting across the gap in the middle of the breadboard.
- **Push button**: the clock, with a 10 kΩ pull-down resistor.
- **Four resistors**: 330 Ω each, to keep the LEDs safe.
- **Four LEDs**: show the count. The LED in the bottom half nearest the chip is the ones, then the twos, then the fours and eights in the top half.

## circuit

Press **Run**. All the LEDs are dark: the count is 0.

Press and let go of the push button with **Hold to press**. The count goes up by one each time you let go. The ones LED lights. Press again: the ones LED goes out and the twos LED lights. That is 2 in binary, written 10.

Keep going. After 15 presses all four LEDs are lit. One more press, and they all go out: back to 0.

## maths

Each LED is worth a place value. Add up the values of the lit LEDs to get the count:

$$ count = 8 × Q_3 + 4 × Q_2 + 2 × Q_1 + 1 × Q_0 $$

For example, if the eights and the ones are lit:

$$ count = 8 × 1 + 4 × 0 + 2 × 0 + 1 × 1 = 9 $$

So 9 in binary is 1001. With four bits, the biggest number is:

$$ 8 + 4 + 2 + 1 = 15 $$

## deeper:ripple

The 74HC393 is a **ripple counter**: each flip-flop's output clocks the next one, so a change ripples down the chain a few nanoseconds at a time. For a moment, during that ripple, the outputs show wrong values (going from 7 to 8, it briefly passes through 6, 4 and 0). That's harmless for LEDs, but fast logic that reads the count would use a **synchronous** counter, where every bit changes on the same clock edge. The 74HC393 counts on the falling edge of its clock, which here is when you let go of the button.

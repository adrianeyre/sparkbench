## title

Logic gates: AND, OR and friends

## summary

Gates with two inputs combine them by a rule, such as AND or OR.

## overview

Most logic gates have two inputs, A and B. Each kind follows its own rule:

- An **AND** gate's output is 1 only if A **and** B are both 1.
- An **OR** gate's output is 1 if A **or** B (or both) is 1.
- A **NAND** gate is an AND gate followed by a NOT: it is 0 only if both are 1.
- An **XOR** gate (exclusive or) is 1 if A and B are **different**.

You use logic like this every day. A car might beep if the engine is on AND a seat belt is off.

The chip here is a 74HC08, with four AND gates inside. You can swap it for an OR, NAND or XOR chip. They all fit the same holes.

## components

- **Battery**: 5 V.
- **AND gate**: the 74HC08, sitting across the gap in the middle of the breadboard.
- **Two toggle switches**: set inputs A and B. They both start off.
- **Two pull-down resistors**: 10 kΩ each. They hold the inputs low when the switches are off.
- **Resistor**: 330 Ω, to keep the LED safe.
- **LED**: shows the output.

## circuit

Press **Run**. Both switches are off, and the LED is dark.

Tick **Switch on** for switch A. Still dark. Tick it for switch B too. Now both inputs are 1, and the LED lights. That's AND.

Now use the swap list on the gate to try the OR gate (74HC32), then NAND (74HC00) and XOR (74HC86). Try all four switch settings for each, and see if you can fill in each truth table.

## maths

In Boolean algebra, AND is written as a dot, like times, and OR as a plus:

$$ Y = A · B $$

$$ Y = A + B $$

For AND, it really is like times: 0 × 0, 0 × 1 and 1 × 0 are 0, and only 1 × 1 is 1. The truth table for AND is:

- A = 0, B = 0 gives Y = 0
- A = 0, B = 1 gives Y = 0
- A = 1, B = 0 gives Y = 0
- A = 1, B = 1 gives Y = 1

Right now {{ I(led) }} flows through the LED.

## deeper:truth-tables

Any logic function at all can be built from NAND gates alone (or from NOR gates alone), which is why NAND is called a **universal** gate. NOT A is A NAND A; A AND B is NOT (A NAND B); A OR B is (NOT A) NAND (NOT B). De Morgan's laws sum it up: NOT (A · B) = NOT A + NOT B, and NOT (A + B) = NOT A · NOT B. XOR is the heart of binary addition: the sum bit of two bits is A XOR B, and the carry is A AND B.

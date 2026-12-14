## title

Switches in series and parallel

## summary

Two switches can make "both" (AND) or "either" (OR) decisions.

## overview

Two switches in **series** sit one after the other. Current has to get through both. So the LED only lights when switch A **and** switch B are on. This is called **AND**.

Two switches in **parallel** sit side by side. Current can go through either one. So the LED lights when switch A **or** switch B is on, or both. This is called **OR**.

These two ideas are the start of digital logic, which is how computers make decisions.

## components

- **Battery**: one battery powers both loops.
- **Toggle switches**: two on the left in series, two on the right in parallel.
- **Resistors**: 470 Ω, one for each LED.
- **LEDs**: green for AND, yellow for OR.

## circuit

Press **Run**. On each side, one switch starts on and one starts off.

The green AND LED is dark, because only one of its switches is on. The yellow OR LED is lit, because one of its switches is enough.

Try every combination: both off, one on, both on. Which LED lights each time?

## maths

We can write the rules as a table. 1 means on, 0 means off.

- A 0, B 0: AND 0, OR 0
- A 1, B 0: AND 0, OR 1
- A 0, B 1: AND 0, OR 1
- A 1, B 1: AND 1, OR 1

When the LED is lit, its current is about:

$$ I = (9 - 2.1) / 470 ≈ 0.015 $$

## deeper:logic-gates

A table like this is called a **truth table**. Chips called **logic gates** do the same job with transistors instead of switches, billions of times a second. There are a few more kinds: NOT flips its input, and NAND (not AND) is so flexible that any other gate can be built from NAND gates alone.

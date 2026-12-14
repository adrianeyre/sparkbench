<!-- Mission 217. Words only: the circuit and checks are in pick-a-counter.json. -->

## title

Pick a binary counter

## summary

A binary counter counts the beats of a clock and shows the count on four LEDs.

## complete

The counter added one on every beat. The four LEDs show the count in binary, 1, 2, 4 and 8. The 74HC393, the 74HCT393 and the 74LS393 all count the same way.

## step:add-chip

A 555 timer makes a slow clock, about two beats a second. Add a **binary counter** chip across the middle gap, by it. Any one will do: a 74HC393, a 74HCT393 or a 74LS393.

## step:add-leds

Add the four **LEDs**, each with its 330 Ω **resistor**, from the counter’s four outputs to the − side. Press **Run**. The green LED, the lowest bit, flashes on every beat. The others flash slower.

## hint:needs-chip

Drag the counter chip from the **Parts** drawer to the middle gap.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:needs-leds

Drag four LEDs from the **Parts** drawer.

## hint:keep-running

Keep it running for a few seconds to see the LEDs flash.

## hint:never-on

An LED has not come on. Check which way round each LED is.

## hint:never-off

An LED stays on. Check that each one joins its own counter output.

## deeper:binary

Each output flips at half the speed of the one before. Read the LEDs as 1, 2, 4 and 8 and the pattern counts from 0 to 15, then starts again.

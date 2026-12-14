<!-- Mission 349. Words only: the circuit and checks are in cd4017-led-chaser.json. -->

## title

LED chaser with a 555 and CD4017

## summary

A 555 ticks and a CD4017 counts the ticks. Use them to make a light run along a row of LEDs.

## complete

Your chaser runs! The 555 makes the ticks. The CD4017 moves its one high output on with each tick. Q4 joins Reset, so it counts 0, 1, 2, 3 and starts again.

## step:add-counter

The 555 clock and three LEDs are ready. Add the **CD4017** decade counter across the middle gap, notch to the left. Its CLK Pin (14) is on the 555’s output. Press **Run**: the light steps from LED to LED.

## step:add-fourth-led

Add a fourth **LED** from Q3 (Pin 7) to the row of LED legs by the resistor. Press **Run**: now the light runs along all four.

## hint:needs-counter

Drag a CD4017 decade counter from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:clock-not-on-clk

The chip’s CLK Pin (14) must join the 555’s output (Pin 3). Put the chip where its Ghost hint shows.

## hint:keep-running

Press **Run** and let it run for a few seconds.

## hint:never-on

An LED never lit. Check each LED is the right way round, long leg by the chip.

## hint:never-off

An LED never went out. Check the clock reaches the chip’s clock Pin.

## hint:needs-fourth-led

Drag one more LED from the **Parts** drawer.

## hint:led-not-on-q3

The new LED goes from Q3 (Pin 7) to the shared row by the 1 kΩ resistor. Its long leg goes by the chip.

## deeper:one-at-a-time

A **decade counter** has ten outputs, Q0 to Q9. Only one is high at a time, so the four LEDs share one resistor: only one LED is ever on.

Q4 is joined to **Reset**. The moment the count reaches 4, the chip goes back to 0. Move that Wire to Q6 and it would count to 5 instead.

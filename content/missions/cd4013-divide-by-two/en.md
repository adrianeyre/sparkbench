<!-- Mission 353. Words only: the circuit and checks are in cd4013-divide-by-two.json. -->

## title

Divide by two, then count

## summary

A CD4013 flip-flop blinks at half the speed of a 555. Then a CD4040 counts its blinks in binary.

## complete

Each stage halves the speed. The flip-flop flips once for every two ticks. The CD4040 counts its flips: Q1 blinks half as fast again, and Q2 half as fast as Q1.

## step:add-flip-flop

Add the **CD4013** flip-flop across the middle gap, notch to the left. Its CLK (Pin 3) is on the 555’s output, and Q̄ (Pin 2) feeds back to D (Pin 5). Press **Run**: the red LED blinks at half the 555’s speed.

## step:add-counter

Add the **CD4040** counter, notch to the left. Its CLK (Pin 10) is on the flip-flop’s Q. Press **Run**: the green LEDs count the red LED’s blinks in binary.

## hint:needs-flip-flop

Drag a CD4013 flip-flop from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:clock-not-on-clk

CLK (Pin 3) must join the 555’s output (Pin 3). Put the chip where its Ghost hint shows.

## hint:no-feedback

Q̄ (Pin 2) must join D (Pin 5), so the flip-flop takes the other value each time.

## hint:keep-running

Press **Run** and let it run for a few seconds.

## hint:never-on

An LED never lit. Check each LED is the right way round, long leg by the chip.

## hint:never-off

An LED never went out. Check the clock reaches the chip’s clock Pin.

## hint:needs-counter

Drag a CD4040 counter from the **Parts** drawer.

## hint:counter-not-on-q

The counter’s CLK (Pin 10) must join the flip-flop’s Q (Pin 1). Put the chip where its Ghost hint shows.

## deeper:toggle

With Q̄ joined to D, each rising edge on CLK copies the opposite of Q into Q. So Q flips on every tick, and needs two ticks to go on and off once. That halves the speed.

The CD4040 is twelve of these stages in a chain. Its last output, Q12, is the clock divided by 4096.

<!-- Mission 83. Words only: the circuit and checks are in flip-flop-halves.json. -->

## title

Half speed

## summary

A D flip-flop can flip once per clock beat. That makes a light that flashes half as fast.

## complete

The green LED flashes at half the speed of the yellow clock LED. Each rising beat copies the flip-flop’s opposite output back in, so it flips every time. Chain more and you halve again and again.

## step:feed-back

A 555 clock flashes the yellow LED and drives the flip-flop’s clock input. Add a **Wire** from the flip-flop’s Q̄ output (Pin 6) to its D input (Pin 2).

## step:add-led

Add an **LED** from the resistor on the Q output (Pin 5) to the − side. Press **Run**. Count the flashes: the new LED flashes once for every two yellow ones.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:d-not-to-q-bar

Join the flip-flop’s Q̄ output (Pin 6) to its D input (Pin 2) with a Wire.

## hint:needs-led

Drag an LED from the **Parts** drawer.

## hint:led-not-on-q

The new LED must make a chain with the resistor on the Q output (Pin 5), down to −. Its long leg goes by the resistor.

## hint:keep-running

Keep it running for a few seconds to see both LEDs flash.

## hint:never-on

The new LED hasn’t come on. Check which way round it is, and the Wire from Q̄ to D.

## hint:never-off

The new LED stays on. Check the Wire from Q̄ to D.

## deeper:dividing

On each rising clock edge, a D flip-flop copies D to Q. With Q̄ fed back to D, the next value is always the opposite of now, so Q flips on every beat. Two beats make one full flash: the frequency is **divided by two**. Clocks in watches start at 32 768 beats a second and divide by two fifteen times to get one beat a second.

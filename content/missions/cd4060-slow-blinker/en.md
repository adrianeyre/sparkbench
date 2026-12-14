<!-- Mission 354. Words only: the circuit and checks are in cd4060-slow-blinker.json. -->

## title

A blinker with no 555

## summary

A CD4060 has its own oscillator. Add it to two resistors and a capacitor, and it blinks LEDs with no 555.

## complete

The CD4060 ticks by itself, about 35 times a second, then halves that again and again. Q4 is the tick divided by 16, and Q5 by 32. A bigger capacitor makes everything slower.

## step:add-chip

The two resistors, the capacitor and an LED are ready. Add the **CD4060** across the middle gap, notch to the left. Press **Run**: the LED on Q4 blinks about twice a second.

## step:add-led

Add a red **LED** and a **resistor** from Q5 (Pin 5) to the − side. Press **Run**: the new LED blinks half as fast.

## hint:needs-chip

Drag a CD4060 from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:no-timing

The 100 kΩ resistor must go from Pin 10 to the capacitor. Put the chip where its Ghost hint shows.

## hint:keep-running

Press **Run** and let it run for a few seconds.

## hint:never-on

An LED never lit. Check each LED is the right way round, long leg by the chip.

## hint:never-off

An LED never went out. Check the clock reaches the chip’s clock Pin.

## hint:needs-led

Drag an LED from the **Parts** drawer.

## hint:led-not-on-q5

The LED and its resistor make a chain from Q5 (Pin 5) to the − side. The LED’s long leg goes towards the chip.

## deeper:oscillator

Inside, two inverters make the clock. The capacitor pushes the joining point past the switching point. Then the 100 kΩ resistor slowly pulls it back, and the chip flips again. The time is about 2.2 × R × C.

Pin 12 is **Reset**. A high on it stops the clock and sets every output low.

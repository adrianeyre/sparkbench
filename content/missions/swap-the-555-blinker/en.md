<!-- Mission 314. Words only: the circuit and checks are in swap-the-555-blinker.json. -->

## title

Swap the 555 blinker

## summary

Four different 555 chips do the same job. Use any of them to flash an LED.

## complete

Your LED flashes. The timer fills the capacitor through both resistors, then empties it through one, and the output switches each time. A 555, an ICM7555, a TLC555 or an LMC555 would all do this job. The CMOS ones need far less current.

## step:add-timer

Two resistors and a capacitor are ready for the timer. Add a **555 timer**. A plain **555** is a good start. An **ICM7555**, **TLC555** or **LMC555** will do too. Pin 1 goes to the black wire. Pins 4 and 8 go to the red wire. Pins 2 and 6 go by the capacitor’s + leg.

## step:add-led

Add an **LED** from the 470 Ω resistor on the timer’s output (pin 3) to the black wire. Its long leg faces the resistor. Press **Run** and watch it flash for a few seconds.

## hint:needs-timer

Drag a 555 timer from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:no-power

Pin 8 must share a column with the red wire.

## hint:no-ground

Pin 1 must share a column with the black wire.

## hint:threshold-not-on-capacitor

Pin 6 (threshold) must share a column with the capacitor’s + leg.

## hint:trigger-not-on-threshold

Pin 2 (trigger) must join pin 6 (threshold) with a Wire.

## hint:needs-led

Drag an LED from the **Parts** drawer.

## hint:led-not-on-output

The LED must make a chain with the 470 Ω resistor, from the timer’s output (pin 3) to the black wire. Its long leg goes by the resistor.

## hint:keep-running

Keep it running for a couple of seconds so you can see it flash.

## hint:never-on

The LED hasn’t come on. Check that its long leg is by the resistor.

## hint:never-off

The LED stays on. Check the capacitor and that pins 2 and 6 are joined.

## deeper:cmos-timers

The plain 555 is a bipolar chip. The ICM7555, TLC555 and LMC555 are CMOS. They set the same times, with the same maths:

$$ f = 1.44 / ((R_1 + 2 R_2) × C) $$

Here that is 1.44 ÷ (21 000 × 0.00001), about 6.9 flashes a second. The CMOS chips draw tiny currents, so they can use huge resistors and small capacitors for slow times. Their outputs also swing right up to the supply.

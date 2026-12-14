<!-- Mission 72. Words only: the circuit and checks are in knob-flash-rate.json. -->

## title

Flash-rate knob

## summary

Put a knob in the 555’s timing chain to set how fast an LED flashes.

## complete

Your flasher has a speed knob. The potentiometer adds resistance to the timing chain. More resistance means the capacitor fills more slowly, so the LED flashes more slowly.

## step:add-knob

The timing chain has a gap between two 1 kΩ resistors. Add a **potentiometer** to close it. One end goes by the first resistor. The middle leg, the wiper, goes by the second resistor.

## step:add-led

Add an **LED** after the 470 Ω resistor on the 555’s output. Press **Run** and watch it flash for a few seconds. Then turn the **Knob position** and see the speed change.

## hint:needs-pot

Drag a potentiometer from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:pot-end-not-on-discharge

One end leg of the potentiometer must join the first 1 kΩ resistor, at the 555’s discharge Pin (Pin 7).

## hint:wiper-not-to-r2

The potentiometer’s middle leg (the wiper) must join the second 1 kΩ resistor, which leads to the capacitor.

## hint:needs-led

Drag an LED from the **Parts** drawer.

## hint:led-not-on-output

The LED must make a chain with the 470 Ω resistor, from the 555’s output (Pin 3) to −.

## hint:keep-running

Keep it running for a couple of seconds so you can see it flash.

## hint:never-on

The LED hasn’t come on. Check that its long leg is by the resistor.

## hint:never-off

The LED stays on. Check the potentiometer’s legs and the capacitor.

## deeper:rate-formula

The 555 flashes at about

$$ f = 1.44 / ((R_1 + 2 R_2) × C) $$

Here R₂ is the 1 kΩ resistor plus the part of the potentiometer in use. Turning the knob changes R₂ from about 1 kΩ to 11 kΩ, so the speed changes by about seven times.

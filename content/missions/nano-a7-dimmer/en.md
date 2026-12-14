<!-- Mission 120. Words only: the circuit and checks are in nano-a7-dimmer.json. -->

## title

Dimmer on the Nano-style A7 pin

## summary

Use A7, an analog pin only the Nano-style board has, to set how bright an LED glows.

## complete

The board read the knob on A7 and set the LED to match. The Uno-style board has no A6 or A7: those two extra analog inputs are one thing that makes the Nano-style board different.

## step:add-knob

The **Nano-style board** sits across the middle of the breadboard. Its Program reads pin **A7** and sets how brightly pin **D9** glows.

Add a **potentiometer**. Wire one end to **5V**, the other end to **GND**, and the middle pin to **A7**.

## step:add-led

Now add a **resistor** and an **LED** on the lower half. Wire them from **D9** to the **GND** pin on that side.

## step:turn-up

Press **Run**. Select the potentiometer and turn **Wiper** all the way up. The LED glows at full brightness.

## tip:turn-up

Press **Run**, then turn the knob all the way up.

## step:turn-down

Now turn it all the way down. The LED fades out.

## tip:turn-down

Turn the knob all the way down and watch the LED fade.

## hint:knob-not-wired

The potentiometer's middle pin (the wiper) must join **A7**. Its two ends join **5V** and **GND**, either way round.

## hint:led-not-wired

The resistor and LED must make one path: from the board pin, through the resistor and the LED, to **GND**. The LED's long leg (the anode) must face the pin.

## hint:turn-it-up

Turn the knob all the way up while it runs.

## hint:turn-it-down

Turn the knob all the way down while it runs.

## deeper:analog-only

A6 and A7 can only read voltages. They have no digital circuit inside the chip, so `digitalWrite` and `pinMode` do nothing on them. The chip in the Uno-style board is in a bigger package with fewer legs, so A6 and A7 are not there at all.

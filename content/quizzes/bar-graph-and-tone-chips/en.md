## title

Bar graph faults

## summary

An LM3914 lights a bar of LEDs. Each circuit has one mistake. Find it.

## question:lm3914-no-supply

The LM3914 should light a bar of LEDs, but none light. What is wrong?

## hint:lm3914-no-supply

Look at the chip’s V+ pin, pin 3.

## explain:lm3914-no-supply

Pin 3 (V+) is not joined to the + rail, so the chip has no power.

## question:lm3914-led-backwards

The first LED of the bar stays dark while the second lights. What is wrong?

## hint:lm3914-led-backwards

Look at the way round each LED is.

## explain:lm3914-led-backwards

The first LED is turned round. The LM3914 pulls each LED’s short leg down, so the long leg must go to +.

## question:lm3914-signal-loose

The LM3914 has power, but no LED lights. The divider gives SIG half of REF OUT. What is wrong?

## hint:lm3914-signal-loose

Follow the divider from REF OUT down to SIG.

## explain:lm3914-signal-loose

The top resistor of the divider is not joined to REF OUT. SIG is pulled down to 0 V, so the chip lights no LEDs.

## question:lm3914-led2-loose

The first LED of the bar lights, but the second stays dark. What is wrong?

## hint:lm3914-led2-loose

The second LED is driven by pin 18.

## explain:lm3914-led2-loose

Pin 18 (LED2) is not joined to the second LED, so no current can flow through it.

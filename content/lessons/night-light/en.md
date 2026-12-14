## title

A night light

## summary

An LDR and a transistor turn a light on when it gets dark.

## overview

An LDR on its own makes a light **brighter** when it is bright. A night light should do the opposite: switch **on** when it gets dark.

The trick is a **voltage divider**. A fixed resistor and the LDR are in series. In daylight the LDR's resistance is low, so the middle point is near 0 V. In the dark its resistance is high, so the middle point rises.

The middle point feeds a transistor's base. When it rises above about 0.7 V, the transistor turns on, and the light comes on.

## components

- **Battery**: 9 V.
- **Resistor**: 47 kΩ, the top half of the voltage divider.
- **Light sensor (LDR)**: the bottom half of the divider.
- **Base resistor**: 10 kΩ, from the middle of the divider to the base.
- **NPN transistor**: switches the LED.
- **Resistor**: 470 Ω, to keep the LED safe.
- **LED**: the night light.

## circuit

Press **Run**. The light level starts at 300 lux, like a bright room, and the LED is dark.

Turn the LDR's **Light level** down. As it gets dark, the LED comes on. Turn it back up and the LED goes off again.

Try a different top resistor. A smaller one means it must get darker before the light comes on.

## maths

The voltage at the middle of the divider is:

$$ V_mid = V × R_LDR / (R_top + R_LDR) $$

From the running circuit, the LDR's resistance is:

$$ R_LDR = {{ V(ldr) / I(ldr) : Ω }} $$

So the middle point is at {{ V(ldr) }}. The transistor turns on once this is above about 0.7 V. Right now {{ I(led) }} flows through the LED.

## deeper:tuning

The switching point is where V_mid ≈ 0.7 V (a little more, because the base resistor also drops some voltage). With a 47 kΩ top resistor, that's when R_LDR rises to roughly 4 kΩ, about 35 lux here. Swap the top resistor for a potentiometer and you can set the switching point by hand. Real night lights add hysteresis so the light doesn't flicker as dusk passes through the threshold.

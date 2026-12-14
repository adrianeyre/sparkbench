## title

Amplifier faults

## summary

An LM358 doubles 2 V to light an LED. Each circuit has one mistake.

## question:amp-unpowered

The LED stays dark. Which wire is in the wrong place?

## hint:amp-unpowered

Pin 8 of the chip is its supply. Follow its wire.

## explain:amp-unpowered

The wire to pin 8 is one column away, so the chip has no power and its output stays at 0 V.

## question:amp-input-shorted

The LED stays dark. Which wire is the problem?

## hint:amp-input-shorted

Is there a wire that holds the input at 0 V?

## explain:amp-input-shorted

This wire joins the input to the − rail. The input is 0 V, so 2 × 0 V is still 0 V at the output.

## question:amp-led-backwards

The output is 4 V, but the LED stays dark. What is wrong?

## hint:amp-led-backwards

Check which way the LED faces.

## explain:amp-led-backwards

The LED is the wrong way round, so it blocks the current from the output.

## question:amp-big-resistor

The LED is far too dim to see. Which part has the wrong value?

## hint:amp-big-resistor

Read the value of the resistor in the LED’s path.

## explain:amp-big-resistor

The LED resistor is 470 kΩ, not 470 Ω. Almost no current can flow.

## question:amp-ground-wrong-rail

The LED stays dark. Which wire goes to the wrong rail?

## hint:amp-ground-wrong-rail

Pin 4 of the chip must go to −.

## explain:amp-ground-wrong-rail

The wire from pin 4 goes to the + rail. Both supply pins are at +, so the chip has no power.

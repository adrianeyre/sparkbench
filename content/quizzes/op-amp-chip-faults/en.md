## title

Op-amp chip faults

## summary

Each op-amp should light an LED. Find the one mistake in each circuit.

## question:tl072-unpowered

The LED stays dark. Which wire is in the wrong place?

## hint:tl072-unpowered

Pin 8 of the chip is its supply. Follow its wire.

## explain:tl072-unpowered

The wire to pin 8 is one column away, so the TL072 has no power and its output stays at 0 V.

## question:ne5532-led-backwards

The NE5532 output is high, but the LED stays dark. What is wrong?

## hint:ne5532-led-backwards

Check which way the LED faces.

## explain:ne5532-led-backwards

The LED is the wrong way round, so it blocks the current from the output.

## question:mcp6002-ground

The LED stays dark. Which wire goes to the wrong rail?

## hint:mcp6002-ground

Pin 4 of the chip must go to −.

## explain:mcp6002-ground

The wire from pin 4 goes to the + rail. Both supply pins are at +, so the MCP6002 has no power.

## question:lm2904-reference

The LM2904 never lights the LED. Which part has the wrong setting?

## hint:lm2904-reference

The − input must stay below the + input, which sits at about 4.1 V.

## explain:lm2904-reference

The knob is turned right up, so the − input sits near 4.75 V. That is above the + input at 4.1 V, so the output stays low.

## question:tl071-follower-loose

The TL071 follower’s LED stays dark. Which part is in the wrong place?

## hint:tl071-follower-loose

Check that the LED resistor’s legs each share a row with something.

## explain:tl071-follower-loose

One leg of the LED’s resistor is in a row of its own, so the output cannot reach the LED.

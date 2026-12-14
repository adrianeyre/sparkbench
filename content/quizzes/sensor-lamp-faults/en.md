## title

Sensor lamp faults

## summary

Each sensor lights an LED at rest. One mistake has stopped it. Find the mistake in each Circuit.

## question:ldr-lamp-backwards

The GL5516 lets current through in room light, but the LED stays dark. What is wrong?

## hint:ldr-lamp-backwards

Check which way the LED faces.

## explain:ldr-lamp-backwards

The LED is the wrong way round, so it blocks the current.

## question:ldr-lamp-huge-resistor

The LED is far too dim to see. Which part has the wrong value?

## hint:ldr-lamp-huge-resistor

Read the value of the resistor.

## explain:ldr-lamp-huge-resistor

The resistor is 10 MΩ, far too big. About 330 Ω lets the LED light with the LDR in room light.

## question:ntc-loose

The LED stays dark. Which part is in the wrong place?

## hint:ntc-loose

Check both legs of the thermistor.

## explain:ntc-loose

One leg of the thermistor is in a row of its own, so the loop is broken.

## question:heat-led-backwards

The heat switch module holds OUT low in a cool room, so the LED should light. It stays dark. What is wrong?

## hint:heat-led-backwards

Check which way the LED faces.

## explain:heat-led-backwards

The LED is the wrong way round, so it blocks the current.

## question:gas-ground-loose

In clean air the gas sensor module holds OUT low, so the LED should light. It stays dark. What is wrong?

## hint:gas-ground-loose

Check the module’s GND pin.

## explain:gas-ground-loose

The module’s GND pin is in a row of its own. OUT has no path to ground, so no current flows through the LED.

## question:water-out-loose

With dry pads the water sensor module holds OUT low, so the LED should light. It stays dark. What is wrong?

## hint:water-out-loose

Follow the module’s OUT pin to the LED.

## explain:water-out-loose

The module’s OUT pin is in a row of its own. It joins nothing, so no current reaches the LED.

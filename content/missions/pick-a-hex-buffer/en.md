<!-- Mission 214. Words only: the circuit and checks are in pick-a-hex-buffer.json. -->

## title

Pick a hex buffer

## summary

A hex buffer turns a light sensor’s voltage into a clean high or low.

## complete

The buffer turned a soft voltage from the light sensor into a firm high or low. In daylight the LED is lit. The CD4050 and the 74HC4050 both copy the input to the output, six times over.

## step:add-chip

A light sensor (**LDR**) and a 10 kΩ resistor make a voltage that changes with the light. Add a **hex buffer** chip across the middle gap, by the sensor. Either will do: a CD4050 or a 74HC4050.

## step:add-led

Add a 330 Ω **resistor** and a yellow **LED** from the chip’s output to the − side. Press **Run**. It is bright, so the LED lights.

## hint:needs-gate

Drag the hex buffer chip from the **Parts** drawer to the middle gap.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:needs-led

Drag an LED from the **Parts** drawer.

## hint:led-off-when-it-should-be-on

The LED is off. Check that the chip has power and that the LED faces the right way.

## deeper:buffer

A buffer does not flip its input, like a NOT gate. It copies it, but with a strong, clean output. Select the LDR and lower its **Light level**: once the voltage drops below the buffer’s switching level, the LED snaps off.

<!-- Mission 77. Words only: the circuit and checks are in capacitor-thirds.json. -->

## title

One third, two thirds

## summary

Watch the 555’s capacitor fill and empty between one third and two thirds of the supply.

## complete

You saw the trick inside every 555 flasher. The capacitor fills to two thirds of the supply, about 6 V. Then the 555 empties it to one third, about 3 V, and starts again.

## step:add-capacitor

The timing chain needs its capacitor. Add a **capacitor** from the end of the 22 kΩ resistor to the − side, + leg by the resistor. Set its **Capacitance** to 22 µF.

## step:add-led

Add an **LED** after the resistor on the output. Press **Run** for a few seconds. Open the **Multimeter** on the capacitor if you like. Its voltage swings between about 3 V and 6 V.

## hint:needs-capacitor

Drag a capacitor from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:cap-plus

The capacitor’s + leg must join the end of the 22 kΩ resistor, at the 555’s threshold Pin (Pin 6).

## hint:cap-minus

The capacitor’s − leg must join the − side.

## hint:needs-led

Drag an LED from the **Parts** drawer.

## hint:led-not-on-output

The LED must make a chain with the resistor on the 555’s output (Pin 3), down to −.

## hint:cap-out-of-range

The capacitor voltage went outside 3–6 V. Keep it running a little longer, and check the capacitor’s legs.

## hint:cap-never-high

The capacitor never filled to two thirds. Is it set to 22 µF? Keep it running for a few seconds.

## hint:cap-never-low

The capacitor never emptied to one third. Check that the 555 is flashing the LED.

## deeper:inside-the-555

Inside the 555 are two comparators and three equal 5 kΩ resistors. The resistors split the supply into thirds. One comparator watches for the capacitor passing two thirds, and switches the output low and opens the discharge Pin. The other watches for it falling to one third, and switches it all back. That’s where the chip’s name comes from: three 5 kΩ resistors.

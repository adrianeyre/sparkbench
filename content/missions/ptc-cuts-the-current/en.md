<!-- Mission 221. Words only: the circuit and checks are in ptc-cuts-the-current.json. -->

## title

A PTC cuts the current

## summary

A PTC thermistor does the opposite of an NTC: it gets more resistant as it warms. Use it to guard an LED.

## complete

Your guard works. A cool PTC is only 1 kΩ, so the LED takes about 5 mA. As the PTC heats to 100 °C its resistance climbs to over 5 kΩ, and the current falls to about 1 mA. This is how a PTC protects a circuit: more heat means less current, so it cools down again.

## step:add-ptc

Add a **PTC thermistor**. One leg goes by the red wire and the other by the 470 Ω resistor. Press **Run**. It is cool, so the LED glows.

## step:heat-it

Select the PTC and raise **Temperature** to 100 °C. Its resistance climbs, so the LED current falls below 2 mA.

## tip:heat-it

Select the PTC thermistor, then slide **Temperature** up while the Circuit runs.

## hint:needs-ptc

Drag a **PTC thermistor** from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:ptc-not-in-loop

The PTC, the resistor and the LED must make one loop from the red wire to the black wire.

## hint:led-glow

The LED current is not right yet.

## hint:led-dim

The LED is dim or dark. Check that the PTC is in the loop and not a Wire.

## hint:led-weak

The LED current is not low enough yet.

## hint:ptc-still-cool

The current is still high. Select the PTC and raise **Temperature** to 100 °C.

## deeper:ptc-fuse

Many PTC parts are resettable fuses. Too much current heats them, their resistance jumps, and the current falls to a trickle. When the fault goes away and the part cools, it works again. The simulated PTC here rises from 1 kΩ at 25 °C to about 5 kΩ at 100 °C.

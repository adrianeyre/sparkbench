<!-- Mission 23. Words only: the circuit and checks are in hit-the-target.json. -->

## title

Hit the target

## summary

Work out the right resistor to give an LED about 10 mA.

## complete

You picked resistors with Ohm’s law. Take the LED’s voltage from the battery’s. Then divide what is left by the current you want. Blue LEDs need more voltage, so they need a smaller resistor.

## step:red-target

Aim for 10 mA through the red LED. It needs about 1.8 V, so the resistor gets 7.2 V. 7.2 / 0.01 = 720 Ω, and the nearest real value is 680 Ω. Add a **resistor** to the red LED. Set it to 680 Ω and press **Run**.

## step:blue-target

Now a blue LED, also at 10 mA. It needs about 3 V, so the resistor gets 6 V. That makes 600 Ω, so use 560 Ω. Add a **resistor** and an **LED**. Set them to 560 Ω and blue. Press **Run**.

## hint:needs-resistor

Drag a resistor from the **Parts** drawer.

## hint:red-path

The resistor goes from the red wire to the red LED’s long leg: + rail, resistor, LED, − rail.

## hint:red-current

The red LED isn’t at about 10 mA yet.

## hint:red-too-dim

Too little current. Pick a smaller **Resistance**, such as 680 Ω.

## hint:red-too-bright

Too much current. Pick a bigger **Resistance**, such as 680 Ω.

## hint:needs-blue-led

Add an LED and set its **Colour** to blue.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:blue-path

The blue LED needs its own path: + rail, new resistor, blue LED, − rail.

## hint:blue-current

The blue LED isn’t at about 10 mA yet.

## hint:blue-too-dim

Too little current. Pick a smaller **Resistance**, such as 560 Ω.

## hint:blue-too-bright

Too much current. Pick a bigger **Resistance**, such as 560 Ω.

## deeper:e12-values

Resistors come in a fixed set of values, the E12 series: 10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68 and 82, times 1, 10, 100 and so on. When your sum gives a value that isn’t on the list, pick the nearest one, or the next one up to be safe.

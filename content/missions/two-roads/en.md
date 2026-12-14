<!-- Mission 19. Words only: the circuit and checks are in two-roads.json. -->

## title

Two roads

## summary

Put two resistors side by side and give the current two ways through.

## complete

Two 1 kΩ resistors side by side act like one 500 Ω resistor. Each one carries half the current. Resistors in parallel let more current through, not less.

## step:one-road

Add a **resistor** from the red wire to the green LED’s long leg. Set its **Resistance** to 1 kΩ (1000 Ω). Press **Run** and note how bright the LED is.

## step:two-roads

Add a second 1 kΩ **resistor** right next to the first. Its legs share the same two columns. Press **Run**. The LED is brighter.

## hint:needs-resistor

Add a resistor and set its **Resistance** to 1 kΩ.

## hint:resistor-not-to-led

The resistor goes from the red wire to the LED’s long leg, so the loop is + rail, resistor, LED, − rail.

## hint:one-road-current

The LED current isn’t right for one 1 kΩ resistor. Check the **Resistance** is 1 kΩ.

## hint:needs-second-resistor

Add a second resistor and set its **Resistance** to 1 kΩ.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:not-side-by-side

The two resistors must sit side by side: both have one leg in the red wire’s column and the other in the LED’s long-leg column.

## hint:two-roads-current

The LED current isn’t right for two roads. Check both resistors are 1 kΩ and side by side.

## deeper:parallel-sum

For two resistors in parallel, 1 / R = 1 / R1 + 1 / R2. With two 1 kΩ resistors, 1 / R = 2 / 1000, so R = 500 Ω. The current doubles, from about 7 mA to about 14 mA.

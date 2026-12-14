<!-- Mission 393. Words only: the circuit and checks are in split-12v-supply.json. -->

## title

Split ±12 V supply

## summary

Op-amps and audio often need +12 V and −12 V. Split a 30 V supply in the middle and regulate each half.

## complete

You built a split supply. The two 1 kΩ resistors make a middle point: your ground. The 7812 holds +12 V above it and the 7912 holds 12 V below it. Note the 7912’s legs: GND, IN, OUT, not the order of a 7812.

## step:add-7812

The supply gives 30 V, and the two 1 kΩ resistors split it at a middle point: your ground. Add a **12 V regulator (7812)**: IN to the + rail, GND to the middle point, and OUT to the red LED’s resistor. Press **Run**.

## step:add-7912

Now the negative half. Add a **−12 V regulator (7912)**. Its legs are GND, IN, OUT. GND goes to the middle point, IN to the − rail, and OUT to the blue LED’s resistor. Press **Run**.

## hint:needs-7812

Drag a 12 V regulator (7812) from the **Parts** drawer.

## hint:short-circuit

The + and − rails are joined directly. Remove the Wire that joins them.

## hint:7812-input

The 7812’s left leg (IN) must go to the + rail.

## hint:plus-led-dark

The red LED does not light. Check the 7812: IN to +, GND to the middle, OUT to the LED’s resistor.

## hint:needs-7912

Drag a −12 V regulator (7912) from the **Parts** drawer.

## hint:7912-input

The 7912’s middle leg is IN, and it goes to the − rail.

## hint:minus-not-twelve

The blue LED’s side is not 12 V below ground. Check the 7912’s legs: GND, IN, OUT from the left.

## deeper:real-supplies

A real split supply often uses a transformer with a centre tap: its middle wire is ground. The two resistors here do the same job for small currents only. A 7912 needs its input at least 2.5 V more negative than −12 V.

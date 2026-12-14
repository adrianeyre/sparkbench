<!-- Mission 394. Words only: the circuit and checks are in negative-five-volts.json. -->

## title

Two ways to make −5 V

## summary

A 7905 makes −5 V on its own. An LM337 makes it with two resistors. Use the + rail as ground and build both.

## complete

Both regulators give −5 V. The 7905 is fixed. The LM337 can be set to any negative voltage by its two resistors, just like an LM317 for positive voltages. Their legs are in different orders, so always check them.

## step:add-7905

Here the + rail is ground, so the − rail is 9 V below it. Add a **−5 V regulator (7905)**: GND to the + rail, IN to the − rail, and OUT to the yellow LED’s resistor. Press **Run**.

## step:add-lm337

Now add a **negative adjustable regulator (LM337)**. Its legs are ADJ, IN, OUT. IN goes to the − rail, OUT to the 240 Ω resistor, and ADJ to the middle of the two resistors. Press **Run**.

## hint:needs-7905

Drag a −5 V regulator (7905) from the **Parts** drawer.

## hint:short-circuit

The + and − rails are joined directly. Remove the Wire that joins them.

## hint:7905-ground

The 7905’s left leg is GND. It goes to the + rail, which is ground here.

## hint:7905-input

The 7905’s middle leg is IN. It goes to the − rail.

## hint:7905-not-minus-five

Its output is not 5 V below the + rail. Check its legs: GND, IN, OUT.

## hint:needs-lm337

Drag a negative adjustable regulator (LM337) from the **Parts** drawer.

## hint:lm337-input

The LM337’s middle leg is IN. It goes to the − rail.

## hint:lm337-not-minus-five

Its output is not 5 V below the + rail. Check that OUT goes to the 240 Ω resistor and ADJ to the middle of the two resistors.

## deeper:measuring-from-minus

The checks here measure from the − rail. The − rail is 9 V below ground, so −5 V reads as 4 V above it.

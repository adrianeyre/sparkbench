<!-- Mission 89. Words only: the circuit and checks are in a-divider-under-load.json. -->

## title

A divider under load

## summary

A voltage divider gives half the battery voltage, until something draws current from it.

## complete

You loaded a divider. With nothing on it, the middle sits at 4.5 V. The 1 kΩ load sits beside the bottom resistor and takes most of the current, so the middle drops below 1 V.

## step:add-bottom

A 10 kΩ resistor hangs from the + rail. Add a **resistor** from its free end to the − rail, and set it to 10 kΩ. Press **Run**. The middle should sit at half of 9 V.

## step:add-load

Now add a load: a **resistor** from the middle to the − rail, set to 1 kΩ. Press **Run** and look at the middle voltage again.

## hint:needs-bottom

Add a resistor and set its **Resistance** to 10 kΩ.

## hint:short-circuit

The + and − rails are joined directly. Remove the Wire that joins them.

## hint:bottom-not-at-middle

The new resistor goes from the free end of the top resistor to the − rail.

## hint:middle-half

The middle should sit at about 4.5 V. Are both resistors 10 kΩ?

## hint:needs-load

Add a resistor and set its **Resistance** to 1 kΩ.

## hint:load-not-on-bottom

The load goes from the middle to the − rail, beside the bottom 10 kΩ resistor.

## hint:middle-loaded

The middle should drop below 1 V. Is the load 1 kΩ, from the middle to −?

## deeper:loading

The load and the bottom resistor share the same two points, so they act like one resistor:

$$ R = (10 × 1) / (10 + 1) ≈ 0.91 $$

That is about 0.91 kΩ.

The middle is now 9 V × 0.91 / 10.91 ≈ 0.75 V. A divider only holds its voltage when the load is much bigger than the divider’s own resistors, about ten times or more.

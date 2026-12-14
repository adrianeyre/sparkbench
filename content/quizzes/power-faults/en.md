## title

Power faults

## summary

Regulators and supplies that give the wrong voltage or none at all. Find the mistake.

## question:no-input

The regulator’s LED stays dark. Which wire is wrong?

## hint:no-input

Does the regulator’s input leg join to the + rail?

## explain:no-input

The wire to the regulator’s IN leg goes nowhere. No voltage reaches the regulator, so nothing comes out of it.

## question:no-output

The LED stays dark, but the supply is fine. Which part is wrong?

## hint:no-output

A regulator needs all three legs wired. Which leg is on its own?

## explain:no-output

The OUT leg is in a row of its own, so nothing joins it to the LED. The regulator works, but its voltage never reaches the load.

## question:output-short

The LED stays dark and the regulator gets hot. What is wrong?

## hint:output-short

Is anything joining the regulator’s output straight to the − rail?

## explain:output-short

This wire joins the output straight to the − rail. The regulator is shorted, and it gets hot trying to push current through it.

## question:cap-backwards

The big capacitor on the regulator’s input swells and fails. What is wrong?

## hint:cap-backwards

An electrolytic capacitor has a long + leg. Which way does it face?

## explain:cap-backwards

The capacitor is the wrong way round. An electrolytic one can only take about 1 V backwards, so it is damaged.

## question:supply-too-low

This 7805 should give 5 V, but its output is lower and the LED is dim. Which part is wrong?

## hint:supply-too-low

A 7805 needs its input at least 7 V. What is it getting?

## explain:supply-too-low

The bench supply is set to 3 V. A 7805 needs about 2 V more than its output, so it cannot reach 5 V from that. Raise the supply to 9 V or more.

## question:led-too-much

The LED on the battery flashes and dies. Which part is wrong?

## hint:led-too-much

Check the value of the resistor.

## explain:led-too-much

The resistor is only 1 Ω. A 6 V battery pack then pushes far too much current through the LED, and it burns out. About 330 Ω is right.

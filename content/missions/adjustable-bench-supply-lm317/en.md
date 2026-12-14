<!-- Mission 392. Words only: the circuit and checks are in adjustable-bench-supply-lm317.json. -->

## title

Adjustable bench supply with an LM317

## summary

An LM317 and two resistors make any voltage you like from a 12 V battery. Build one and set it to 5 V, then 9 V.

## complete

You built a bench supply. The LM317 always keeps 1.25 V across the 240 Ω resistor, so about 5 mA flows down through both resistors. A bigger bottom resistor needs more voltage for that same current, so the output goes up.

## step:add-lm317

The two resistors and the LED are ready. Add the **adjustable regulator (LM317)**. Its legs are ADJ, OUT and IN. IN goes to the + rail, OUT to the 240 Ω resistor and the LED, and ADJ to the middle of the two resistors. Press **Run**.

## step:turn-it-up

Turn your supply up to 9 V. Select the 720 Ω resistor and set its **Resistance** to 1.5 kΩ. Keep the Circuit running.

## tip:turn-it-up

Select the 720 Ω resistor and set its **Resistance** to 1.5 kΩ.

## hint:needs-lm317

Drag an adjustable regulator (LM317) from the **Parts** drawer.

## hint:short-circuit

The + and − rails are joined directly. Remove the Wire that joins them.

## hint:input-not-on-plus

The LM317’s IN leg (on the right) must go to the + rail.

## hint:adj-not-on-resistor

The ADJ leg (on the left) must share a column with the 240 Ω and 720 Ω resistors.

## hint:not-five-volts

The output is not near 5 V. Check that OUT goes to the 240 Ω resistor and ADJ to the middle of the two resistors.

## hint:not-nine-volts

Set the bottom resistor to 1.5 kΩ, so the output rises to about 9 V.

## deeper:the-formula

The LM317 holds 1.25 V between OUT and ADJ. That sets the current in R1, and the same current flows on through R2, so

$$ V_out = 1.25 V × (1 + R_2 / R_1) $$

With 240 Ω and 1.5 kΩ that is about 9.1 V. The input must stay about 2 V above the output, or the output sags.

<!-- Mission 38. Words only: the circuit and checks are in halve-the-wait.json. -->

## title

Halve the wait

## summary

A capacitor fills through a resistor. Give the current a second path and it fills twice as fast.

## complete

Two 10 kΩ resistors side by side act like one 5 kΩ resistor. Twice the current flows in, so the capacitor filled in half the time.

## step:add-capacitor

Add a **capacitor** from the 10 kΩ resistor to −, stripe to −. Press **Run**. It fills to 5.6 V in about 1 second.

## step:add-resistor

Add a second **resistor** right beside the first one, from the red wire to the capacitor. Set its **Resistance** to 10 kΩ. Press **Run**. Now it takes only about half a second.

## hint:needs-capacitor

Drag a capacitor from the **Parts** drawer onto the board.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:capacitor-not-in-series

The capacitor goes from the resistor’s free end to −: + leg by the resistor.

## hint:one-timing

The capacitor should take about a second to reach 5.6 V.

## hint:too-fast

It filled too fast. Are both resistors 10 kΩ, and the capacitor 100 µF?

## hint:too-slow

It filled too slowly. Keep the Run going, or check the values.

## hint:needs-second

You need a second resistor.

## hint:not-parallel

The second resistor must sit across the same two points as the first: the red wire and the capacitor’s + leg.

## hint:capacitor-plus

The capacitor’s + leg must share a column with the resistors.

## hint:two-timing

Now the capacitor should take about half a second to reach 5.6 V.

## deeper:time-constant

The time constant is R × C. With 10 kΩ and 100 µF it is 1 s. Two 10 kΩ resistors in parallel make 5 kΩ, so it falls to 0.5 s. After one time constant a capacitor reaches about 63% of the supply: 0.63 × 9 ≈ 5.6 V. You might expect a second capacitor in parallel to double the time instead: it would, because capacitors in parallel add up.

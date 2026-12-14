<!-- Mission 90. Words only: the circuit and checks are in double-the-time-constant.json. -->

## title

Double the time constant

## summary

A resistor and a capacitor fill up in a set time. Double the resistance and time it again.

## complete

You measured two time constants. Through 10 kΩ, the capacitor reached 63 % of 9 V in about 1 second. Through 20 kΩ, half the current flows, so the same capacitor took about 2 seconds.

## step:add-capacitor

One 10 kΩ resistor hangs from the + rail on its own. Add a **capacitor** from its free end to the − rail, + leg up. Press **Run**. It should pass 5.7 V after about 1 second.

## step:add-second-capacitor

The other chain has two 10 kΩ resistors, so it is 20 kΩ. Add a second **capacitor** from its free end to −, + leg up. Press **Run** again. How long does this one take to pass 5.7 V?

## hint:needs-capacitor

Drag a capacitor from the **Parts** drawer.

## hint:short-circuit

The + and − rails are joined directly. Remove the Wire that joins them.

## hint:capacitor-not-in-chain

The capacitor’s + leg must share a column with the single resistor’s free end, and its − leg goes to the − rail.

## hint:one-tau

Keep it running until the capacitor passes 5.7 V.

## hint:too-fast

It filled up too fast. Check the capacitor is 100 µF and the resistors are 10 kΩ.

## hint:too-slow

It filled up too slowly. Check the resistors are 10 kΩ and the capacitor is 100 µF.

## hint:needs-second-capacitor

Drag a second capacitor from the **Parts** drawer.

## hint:second-not-in-chain

The second capacitor’s + leg goes to the free end of the two-resistor chain, and its − leg to the − rail.

## hint:two-tau

Keep it running until the second capacitor passes 5.7 V.

## deeper:tau

The time constant is resistance times capacitance:

$$ τ = R × C = 10 000 × 0.0001 = 1 s $$

After one τ a charging capacitor has 63 % of the supply: 0.63 × 9 V ≈ 5.7 V. Two 10 kΩ resistors in a row add up to 20 kΩ, so τ doubles to 2 s. Doubling the capacitance would do the same.

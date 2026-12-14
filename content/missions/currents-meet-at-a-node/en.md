<!-- Mission 86. Words only: the circuit and checks are in currents-meet-at-a-node.json. -->

## title

Currents meet at a node

## summary

Where wires meet, the current in equals the current out. Watch it split between two paths.

## complete

You saw Kirchhoff’s current law. All the current comes in through the 470 Ω resistor. At the node it splits into the two 1 kΩ paths, about half each. No current is lost or made: in equals out.

## step:add-first-path

The 470 Ω resistor brings current to a node, where paths can meet. Add a **resistor** from the node to the − rail and set it to 1 kΩ. Press **Run**.

## step:add-second-path

Add a second 1 kΩ **resistor** from the node to −, beside the first. Press **Run**. Read the current in each resistor. Do the two paths add up to the feed?

## hint:needs-path

Add a resistor and set its **Resistance** to 1 kΩ.

## hint:short-circuit

The + and − rails are joined directly. Remove the Wire that joins them.

## hint:path-not-in-chain

The 1 kΩ resistor goes from the node (the free end of the 470 Ω resistor) to the − rail.

## hint:feed-one-path

The current is not right yet. Check the resistor values: 470 Ω and 1 kΩ.

## hint:needs-second-path

Add a second resistor and set it to 1 kΩ too.

## hint:paths-not-side-by-side

Both 1 kΩ resistors must go from the node to the − rail, side by side.

## hint:feed-two-paths

The feed current is not right yet. Both 1 kΩ resistors must join the node to −.

## hint:branch-current

The current in each 1 kΩ resistor should be about half the feed current.

## deeper:kirchhoffs-current-law

Two 1 kΩ resistors side by side act like 500 Ω. With the 470 Ω feed, the total is 970 Ω:

$$ I = 9 / 970 ≈ 9.3 mA $$

Each path takes half, about 4.6 mA. Kirchhoff’s current law says the currents into any node add up to the currents out of it: 9.3 = 4.6 + 4.6 (give or take rounding).

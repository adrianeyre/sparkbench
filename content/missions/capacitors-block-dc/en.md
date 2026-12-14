<!-- Mission 37. Words only: the circuit and checks are in capacitors-block-dc.json. -->

## title

Blocked by a capacitor

## summary

A capacitor lets current flow only while it fills. Then the flow stops.

## complete

In series, the capacitor let a short flash through while it filled. Then it blocked the steady current. The resistor beside it gave the current a path again.

## step:add-capacitor

Add a **capacitor** between the resistor and the LED. The + leg goes by the resistor. Press **Run**. The LED flashes once, then goes dark.

## step:bypass

Now add a **resistor** beside the capacitor, from one of its legs to the other. Press **Run**. The LED lights and stays lit.

## hint:needs-capacitor

Drag a capacitor from the **Parts** drawer onto the board.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:capacitor-not-in-series

The resistor, capacitor and LED must make one chain: +, resistor, capacitor (+ leg first), LED, −.

## hint:still-lit

Keep the Run going: the LED should go dark once the capacitor is full.

## hint:needs-bypass

Drag a second resistor from the **Parts** drawer.

## hint:not-bypassed

The new resistor must sit across the capacitor: one leg in each of its columns.

## hint:led-dark

The LED is dark. Is the resistor across the capacitor?

## deeper:why-it-blocks

Inside a capacitor two metal plates face each other with an insulator between. No current crosses the gap. Charge piles up on one plate and leaves the other, so current flows in the wires only while it fills. Changing signals keep it filling and emptying, which is why capacitors pass sound but block a steady voltage. The resistor beside it carries a steady current, about (9 − 1.8) / (470 + 220) ≈ 10 mA.

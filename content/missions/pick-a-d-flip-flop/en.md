<!-- Mission 215. Words only: the circuit and checks are in pick-a-d-flip-flop.json. -->

## title

Pick a D flip-flop

## summary

A D flip-flop copies a switch only when you press the clock button, then remembers it.

## complete

The D flip-flop stored one bit. The switch said what to save, and the clock button said when. The 74HCT74 and the 74LS74 each hold two of these.

## step:add-chip

A **toggle switch** (on) and a **push button** are ready. Add a **D flip-flop** chip across the middle gap, by them. Any one will do: a 74HCT74 or a 74LS74, or the 74HC74.

## step:add-led

Add a 330 Ω **resistor** and a green **LED** from the Q output to the − side. Press **Run**. Tap the button with **Press and hold** and let go. The LED lights and stays lit.

## hint:needs-chip

Drag the D flip-flop chip from the **Parts** drawer to the middle gap.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:needs-led

Drag an LED from the **Parts** drawer.

## hint:bit-not-stored

The LED is off. Is the data switch on? Tap the clock button once and let go.

## deeper:edge

A D flip-flop copies D to Q only at the instant the clock rises. At all other times it ignores D. That is how it keeps a bit.

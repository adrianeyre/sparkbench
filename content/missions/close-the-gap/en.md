<!-- Mission 302. Words only: the circuit and checks are in close-the-gap.json. -->

## title

Close the gap

## summary

A zero-ohm link is a resistor with no resistance. It is a tidy jumper.

## complete

The link joined the resistor to the LED, and almost no voltage was lost across it. A zero-ohm link is a jumper that looks like a resistor. Makers use one to cross another track, or to make a connection they can cut later.

## step:add-resistor

Add a **resistor** from the red wire to an empty column. Select it and set its **Resistance** to 470 Ω.

## step:add-link

The LED is on the board, but a gap lies between it and the resistor. Add a **zero-ohm link** across the gap. One leg goes in the resistor’s free column. The other goes in the LED’s long-leg column. Press **Run**. The LED lights.

## hint:needs-resistor

Drag a resistor from the **Parts** drawer onto the board.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:resistor-not-fed

One end of the resistor must share a column with the red wire.

## hint:needs-link

Drag a **zero-ohm link** from the **Parts** drawer onto the board.

## hint:link-not-in-place

The link must join the resistor’s free column to the LED’s long-leg column.

## hint:led-current

The LED current isn’t right yet.

## hint:led-dark

The LED is dark. Does the link reach both the resistor and the LED?

## hint:link-drop

The link should use almost no voltage. Is something else in the way?

## deeper:zero-ohm

A zero-ohm link is not quite zero. It has about 0.01 Ω. At 15 mA that is 0.15 mV, too small to matter. It can carry about 2 A before it fails.

<!-- Mission 308. Words only: the circuit and checks are in a-coil-in-line.json. -->

## title

A coil in line

## summary

A coil does not mind a steady current. Put one in line with an LED and see.

## complete

The LED lit as if the coil were a plain wire, and almost no voltage fell across it. An inductor only fights changes in current, not a steady flow. Power, toroidal and axial inductors, and a ferrite bead, all behave this way.

## step:add-resistor

An LED is on the board. Add a **resistor** from an empty column to the LED’s long-leg column. Set its **Resistance** to 470 Ω.

## step:add-coil

Add any **inductor** from the red wire to the resistor’s free leg. An **axial inductor** is a good start. An **inductor**, **power inductor**, **toroidal inductor** or **ferrite bead** will do too. Set its **Inductance** to 1 mH if it has one. Press **Run**.

## hint:needs-resistor

Drag a resistor from the **Parts** drawer onto the board.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:resistor-not-in-place

The resistor must have one leg in the LED’s long-leg column.

## hint:needs-coil

Drag an inductor from the **Parts** drawer onto the board. Any kind will do.

## hint:coil-not-in-place

The coil goes from the red wire to the resistor, so the loop is +, coil, resistor, LED, −.

## hint:led-current

The LED current isn’t right yet.

## hint:led-dark

The LED is dark. Does the coil reach both the red wire and the resistor?

## hint:coil-drop

The coil should use almost no voltage. Is something else in the way?

## deeper:coil-job

A coil stores energy in a magnetic field. When the current tries to change, the coil pushes back. In a steady flow the current is not changing, so the coil does nothing. That is why coils are used to block fast ripples and let slow, steady current through.

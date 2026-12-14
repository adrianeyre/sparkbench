<!-- Mission 259. Words only: the circuit and checks are in green-digit.json. -->

## title

A green digit

## summary

A common-cathode display shares its − leg. Feed a segment from + and it lights.

## complete

The green display shows a 7. On a common-cathode display, the shared leg goes to − and each segment is fed from + through a resistor. A red common-cathode display works the same way.

## step:add-display

Add a **green seven-segment display** across the middle of the board. Its shared leg (**com**) goes to the black wire, **−**. A red common-cathode display will do too.

## step:draw-a-seven

Add three **resistors** from the red wire to segments **a**, **b** and **c**. Press **Run**. The display shows a green 7.

## hint:needs-display

Drag a seven-segment display from the **Parts** drawer onto the board.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:common-not-to-minus

On a common-cathode display, the shared leg must go to the black wire, −.

## hint:needs-resistors

You need three resistors. Drag them from the **Parts** drawer.

## hint:a-not-joined

A resistor must share a column with the leg for segment a.

## hint:b-not-joined

A resistor must share a column with the leg for segment b.

## hint:c-not-joined

A resistor must share a column with the leg for segment c.

## hint:segment-current

The segments aren’t getting a safe current yet.

## hint:dark

No current flows. Does each resistor join + to a segment leg?

## deeper:two-colours

The red and the green displays are made the same way: seven LEDs sharing one leg. Only the LED material, and so its colour and forward voltage, is different.

<!-- Mission 258. Words only: the circuit and checks are in show-a-one-common-anode.json. -->

## title

Common anode display

## summary

A common-anode display shares its + leg. Join a segment to − through a resistor and it lights.

## complete

The display shows a 7. On a common anode display, the shared leg goes to + and a segment lights when current leaves it towards −. The green display works the same way, but glows green.

## step:add-display

Add a **seven-segment display** across the middle of the board. Its shared leg (**com**) goes to the red wire, **+**. A **green** common-anode display will do too. Nothing lights yet.

## step:draw-a-one

Add two **resistors** from segment **b** and segment **c** to −, the black wire. Press **Run**. The two right-hand segments light and show a 1.

## step:draw-a-seven

Add one more **resistor** from segment **a**, at the top, to −. Press **Run**. Now it reads 7.

## hint:needs-display

Drag a seven-segment display from the **Parts** drawer onto the board.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:common-not-to-plus

On a common-anode display, the shared leg must go to the red wire, +. Hover over the legs to see their names.

## hint:needs-resistors

You need two resistors. Drag them from the **Parts** drawer.

## hint:b-not-to-minus

Each resistor must join a segment leg to the black wire, −.

## hint:b-not-joined

A resistor must share a column with the leg for segment b.

## hint:c-not-joined

A resistor must share a column with the leg for segment c.

## hint:segment-current

The segments aren’t getting a safe current yet.

## hint:dark

No current flows. Is the shared leg on +, and does each resistor reach −?

## hint:needs-third

You need three resistors in all. Add one for segment a.

## hint:a-not-joined

A resistor must share a column with the leg for segment a.

## hint:a-current

The top segment isn’t getting a safe current.

## hint:a-dark

Segment a is dark. Check its resistor reaches −.

## deeper:common-anode

A common-anode display has its seven LED anodes joined to one leg. Join that leg to + and pull a segment’s own leg down to − through a resistor to light it. This is the opposite of a common-cathode display, where the shared leg goes to − and each segment is fed from +. Microcontrollers often drive common-anode displays by pulling a pin low.

<!-- Mission 29. Words only: the circuit and checks are in draw-a-seven.json. -->

## title

Draw a 7

## summary

A seven-segment display is seven LEDs in one case. Light the right ones to draw a 7.

## complete

You drew a 7 with segments a, b and c. Every digit from 0 to 9 is just a different set of segments, each with its own resistor.

## step:draw-a-one

The display’s shared leg is joined to −. Add two **resistors**: one from the red wire to segment **b**, one to segment **c**. Those two make a 1.

## step:draw-a-seven

Add one more **resistor**, from the red wire to segment **a** at the top. Press **Run**. Now it reads 7.

## hint:needs-resistors

You need two resistors. Drag them from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:b-not-fed

A resistor must join the red wire to the leg for segment b. Hover over the legs to see their names.

## hint:c-not-fed

A resistor must join the red wire to the leg for segment c.

## hint:a-not-fed

A resistor must join the red wire to the leg for segment a.

## hint:segment-current

The segments aren’t getting a safe current yet.

## hint:dark

No current flows. Check each resistor joins + to a segment leg.

## deeper:common-cathode

In a **common cathode** display all seven LED cathodes share one leg, joined to −. Each anode has its own leg, so you light a segment by feeding it through a resistor. A common anode display is the other way round: the shared leg goes to +, and you light a segment by joining its leg to − through a resistor.

<!-- Mission 260. Words only: the circuit and checks are in mix-a-colour-anode.json. -->

## title

Mix on a common anode

## summary

A common-anode RGB LED shares its + leg. Pull a colour down to − and it lights.

## complete

Red and green together made yellow, and adding blue made white. On a common-anode RGB LED each colour lights when its leg is joined to − through a resistor, the opposite of a common-cathode one.

## step:add-rgb

Add the **RGB LED**. Its long shared leg goes to the red wire, **+**. Nothing lights yet.

## step:add-red-green

Add a **resistor** from the **red** leg to −, and one from the **green** leg to −. Press **Run**. Red and green mix to yellow.

## step:add-blue

Add a third **resistor** from the **blue** leg to −. Press **Run**. All three colours together look white.

## hint:needs-rgb

Drag an RGB LED from the **Parts** drawer onto the board.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:common-not-to-plus

On a common-anode RGB LED, the shared leg must go to the red wire, +. Hover over the legs to see their names.

## hint:needs-resistors

You need two resistors. Drag them from the **Parts** drawer.

## hint:red-not-joined

A resistor must share a column with the red leg.

## hint:green-not-joined

A resistor must share a column with the green leg.

## hint:colour-current

The colours aren’t getting a safe current yet.

## hint:colour-dark

Hardly any current flows. Check each resistor reaches −.

## hint:needs-third

You need three resistors in all.

## hint:blue-not-joined

A resistor must share a column with the blue leg.

## hint:blue-current

The blue current isn’t right yet.

## hint:blue-dark

The blue colour is dark. Check its resistor reaches −.

## deeper:anode-versus-cathode

The RGB LED has three LEDs in one case. In a common-cathode one the cathodes are joined, and you feed each colour from +. In a common-anode one the anodes are joined, and you pull each colour down to −. Blue needs more voltage than red, so it gets a little less current from the same resistor.

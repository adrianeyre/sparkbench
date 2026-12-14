<!-- Mission 41. Words only: the circuit and checks are in pick-a-light.json. -->

## title

Pick a light

## summary

A slide switch sends current one way or the other. Use it to pick a light.

## complete

Your slide switch picks a light. Its middle leg joins one side or the other, never both. So only one LED can be lit at a time.

## step:add-red

The slide switch has three legs. The middle one is joined to + by the red wire. Add a **red LED** after the 470 Ω resistor. Then press **Run**.

## step:add-green

Add a second **LED** after the 1 kΩ resistor, and set its **Colour** to green. Then select the switch and tick **Switch on**. Press **Run**.

## hint:needs-led

Drag an LED from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:red-not-in-loop

The LED’s long leg must share a column with the 470 Ω resistor, and its short leg must reach the − rail.

## hint:red-current

The red LED current is not right yet.

## hint:red-off

The red LED is off. Is the slide switch still on its first side? Untick **Switch on**.

## hint:green-not-in-loop

The green LED’s long leg must share a column with the 1 kΩ resistor, and its short leg must reach the − rail. Is its **Colour** set to green?

## hint:switch-not-moved

Select the slide switch and tick **Switch on** to move it across.

## hint:green-current

The green LED current is not right yet.

## hint:green-off

The green LED is off. Check the new Wire, and that **Switch on** is ticked.

## hint:red-still-on

The red LED is still lit. A slide switch only joins one side at a time: tick **Switch on**.

## deeper:spdt

This kind of switch is called **SPDT**: single pole, double throw. One moving contact (the pole) can be thrown to either of two places. A plain on–off switch is **SPST**: it has only one place to go.

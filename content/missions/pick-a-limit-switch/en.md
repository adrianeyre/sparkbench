<!-- Mission 282. Words only: the circuit and checks are in pick-a-limit-switch.json. -->

## title

Pick a limit switch

## summary

A limit switch has a lever. A moving part presses it to say “I have gone far enough”.

## complete

Your LED lit while the lever was pressed. A limit switch and a roller microswitch are the same switch with different levers. A roller lever lets a moving part roll over it without wearing it out.

## step:add-limit

A 470 Ω resistor and an LED are on the board. Add a **limit switch** between them. A **microswitch** is a good start. A **roller microswitch** will do too.

## step:press-lever

Press **Run**. Select the switch and use **Press and hold**, as a moving part would. The LED lights while the lever is down.

## tip:press-lever

Press **Run**. Select the switch and use **Press and hold**.

## hint:needs-limit

Drag a limit switch from the **Parts** drawer onto the board.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:limit-not-in-place

The switch goes between the resistor and the LED: one leg in the resistor’s column, the other in the LED’s long-leg column.

## hint:led-current

The LED current is not right yet.

## hint:led-dark

The LED is dark. Select the switch and hold **Press and hold**. Check the legs share the right columns.

## deeper:end-stops

A 3D printer and a garage door use limit switches as **end stops**. When the moving part hits the lever, the switch changes and the controller stops the motor. A roller on the lever is gentler on the moving part.

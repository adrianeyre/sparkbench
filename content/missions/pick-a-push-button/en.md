<!-- Mission 279. Words only: the circuit and checks are in pick-a-push-button.json. -->

## title

Pick a push button

## summary

Push buttons come in many sizes. They all work the same way: current flows only while you press.

## complete

Your LED lit while you held the button down. A small push button, a 12 mm tactile button and a big arcade button all do this job. They differ in size and feel, but each one is a switch that closes while pressed.

## step:add-button

A 470 Ω resistor is on the board. Add a **push button** after it, so its legs sit between the resistor and an empty column. A plain **push button** is a good start. A **12 mm tactile button** or an **arcade button** will do too.

## step:add-led

Add the **LED** after the button, with its long leg by the button and its short leg to −. Press **Run**. Select the button and use **Press and hold**. The LED lights while you hold it.

## hint:needs-button

Drag a push button from the **Parts** drawer onto the board. Any kind will do.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:button-not-in-place

One leg of the button must share a column with the resistor. The other leg goes to an empty column.

## hint:needs-led

Drag an LED from the **Parts** drawer onto the board.

## hint:led-not-in-place

The loop must go + rail, resistor, button, LED, − rail. The LED’s long leg goes by the button.

## hint:led-current

The LED current is not right yet.

## hint:led-dark

The LED is dark. Select the button and hold **Press and hold**, and check the LED faces the right way.

## deeper:button-sizes

A push button is a **momentary** switch: it springs open when you let go. The 12 mm tactile button has a bigger cap and a firmer click. An arcade button is the same switch under a big cap you can slap. Inside, all three are two metal contacts that touch while pressed.

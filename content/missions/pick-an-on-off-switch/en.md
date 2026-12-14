<!-- Mission 280. Words only: the circuit and checks are in pick-an-on-off-switch.json. -->

## title

Pick an on-off switch

## summary

A toggle, a rocker, a key switch and a latching button all stay where you leave them.

## complete

Your switch kept the LED on until you turned it off. A toggle switch, a rocker switch, a mini toggle switch, a key switch and a latching push button all do this. Each one is open or closed, and it stays that way.

## step:add-switch

A 470 Ω resistor is on the board. Add a **switch** after it. A **toggle switch** is a good start. A **rocker switch**, **mini toggle switch**, **key switch** or **latching push button** will do too.

## step:add-led

Add the **LED** after the switch, with its long leg by the switch and its short leg to −. Select the switch and tick **Switch on**. Press **Run**.

## hint:needs-switch

Drag a switch from the **Parts** drawer onto the board. Any on-off kind will do.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:switch-not-in-place

One leg of the switch must share a column with the resistor. The other leg goes to an empty column.

## hint:needs-led

Drag an LED from the **Parts** drawer onto the board.

## hint:led-not-in-place

The loop must go + rail, resistor, switch, LED, − rail. The LED’s long leg goes by the switch.

## hint:led-current

The LED current is not right yet.

## hint:led-dark

The LED is dark. Select the switch and tick **Switch on**, and check the LED faces the right way.

## deeper:latching-button

A latching push button looks like a push button, but it clicks in and stays in, then clicks out the next time. A key switch only turns with the right key, so it keeps others from switching a machine on. A rocker switch is a toggle you press at either end. They are all single-pole, single-throw: one path, open or closed.

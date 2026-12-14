<!-- Mission 156. Words only: the circuit and checks are in taxi-sign.json. -->

## title

Taxi sign letter

## summary

A 7-segment display can’t write most letters. A 16-segment one can: light the first letter of TAXI with four segments and their resistors.

## complete

A T glows. Each of the 16 segments (and the point) is its own LED, so with enough of them lit, the display writes any capital letter.

## step:add-display

Add the **16-segment display**. Wire its common cathode **COM** to the **−** rail.

## step:add-resistors

A T is the top bar, in two halves (**A1** and **A2**), and the middle upright, in two halves (**I** and **L**). Add a **330 Ω resistor** from the **+** rail to each of those four Pins.

## step:run-it

Press **Run**: a T glows. Which segments would an A need?

## tip:run-it

Press **Run** and look at the display.

## hint:needs-display

Drag the **16-segment display** from the **Parts** drawer.

## hint:com-not-grounded

Wire **COM** to the **−** rail.

## hint:needs-resistors

Add four **resistors**, one per segment.

## hint:segment-not-wired

Each of **A1**, **A2**, **I** and **L** needs a resistor from the **+** rail.

## hint:letter-dark

The T doesn’t light. Check the resistors go to **A1**, **A2**, **I** and **L**.

## deeper:sixteen-not-fourteen

A 14-segment display has one top bar and one bottom bar. The 16-segment one splits both in two, so letters such as B and D look rounder.

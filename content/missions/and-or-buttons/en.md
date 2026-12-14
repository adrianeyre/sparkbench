<!-- Mission 46. Words only: the circuit and checks are in and-or-buttons.json. -->

## title

AND and OR buttons

## summary

Two buttons in a row need both pressed. Two side by side need just one.

## complete

You built logic from buttons. In series, current must pass both buttons: A AND B. In parallel, it can pass either one: C OR D. Chips do the same thing with transistors.

## step:add-and-button

The red LED has one button before it. Add a second **push button** in a row with it, between the first button and the red LED’s resistor. Press **Run**. Hold both buttons with **Press and hold**. The red LED lights.

## step:add-or-button

Add a fourth **push button** beside the green LED’s button, from the red wire to the green LED’s resistor. Press **Run** and hold only the new one. The green LED lights.

## hint:needs-button

Drag a push button from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:red-current

The red LED current is not right yet.

## hint:red-off

The red LED is off. Hold both buttons on its path. The new button must sit between the first button and the resistor.

## hint:green-current

The green LED current is not right yet.

## hint:green-off

The green LED is off. The new button must join the + rail to the green LED’s resistor, beside the other button.

## deeper:truth-table

A **truth table** lists every input and the output. For AND: only 1 and 1 give 1. For OR: anything but 0 and 0 gives 1. The safety buttons on a big press are wired as AND, so both hands must be out of the way.

<!-- Mission 204. Words only: the circuit and checks are in pick-an-and-gate.json. -->

## title

Pick an AND gate

## summary

Any AND chip lights an LED only when you hold both buttons.

## complete

The AND chip checked both buttons. Hold only one and the LED stays dark. The 74HCT08, the 74LS08 and the CD4081 all do this same job, so any of them would have worked.

## step:add-chip

Two **push buttons** and their 10 kΩ resistors are ready. Add an **AND gate** chip across the middle gap, by the buttons. Any AND chip will do: a 74HCT08, a 74LS08 or a CD4081.

## step:add-led

Add a 330 Ω **resistor** and a green **LED** from the chip’s output to the − side. Press **Run** and hold both buttons with **Press and hold**. The LED lights.

## hint:needs-gate

Drag the gate chip from the **Parts** drawer to the middle gap of the board.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:needs-led

Drag an LED from the **Parts** drawer.

## hint:led-off-when-it-should-be-on

The LED is off. Check that the chip has power, that it sits where the Ghost hint shows, and that the LED faces the right way.

## deeper:many-chips

The same job comes in several chips. The **74HCT08** and **74LS08** are 74-series chips from two different families. The **CD4081** is a 4000-series chip. They need slightly different supply voltages and give a slightly different high level, but each has four AND gates inside.

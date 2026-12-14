<!-- Mission 208. Words only: the circuit and checks are in pick-an-xor-gate.json. -->

## title

Pick an XOR gate

## summary

Any XOR chip lights an LED when the two buttons are different.

## complete

XOR means “exclusive OR”. The LED lights when exactly one button is held. If both are held, or neither, it stays dark. The 74HCT86 and the CD4070 both work this way.

## step:add-chip

Two **push buttons** and their 10 kΩ resistors are ready. Add an **XOR gate** chip across the middle gap, by the buttons. Any XOR chip will do: a 74HCT86 or a CD4070.

## step:add-led

Add a 330 Ω **resistor** and a green **LED** from the chip’s output to the − side. Press **Run** and hold just the first button. The LED lights.

## hint:needs-gate

Drag the gate chip from the **Parts** drawer to the middle gap of the board.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:needs-led

Drag an LED from the **Parts** drawer.

## hint:led-off-when-it-should-be-on

The LED is off. Check that the chip has power, that it sits where the Ghost hint shows, and that the LED faces the right way.

## deeper:checking-bits

XOR tells you when two bits differ. Computers use it to add bits and to check that two numbers match: if every XOR output is low, the numbers are the same.

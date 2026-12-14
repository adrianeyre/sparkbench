<!-- Mission 212. Words only: the circuit and checks are in pick-a-three-input-gate.json. -->

## title

Pick a three-input gate

## summary

A three-input AND lights an LED only when all three buttons are held.

## complete

The 3-input AND needs all three buttons. Hold only two and the LED stays dark. The 74HC10 (NAND) and 74HC27 (NOR) have three inputs too, but they answer differently.

## step:add-chip

Three **push buttons** and their 10 kΩ resistors are ready. Add a three-input gate chip across the middle gap. This Mission uses the AND one, the 74HC11. The 74HC10 and 74HC27 sit in the same group.

## step:add-led

Add a 330 Ω **resistor** and a green **LED** from the chip’s output to the − side. Press **Run** and hold all three buttons. The LED lights.

## hint:needs-gate

Drag the 3-input gate chip from the **Parts** drawer to the middle gap.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:needs-led

Drag an LED from the **Parts** drawer.

## hint:led-off-when-it-should-be-on

The LED is off. Hold all three buttons, and check that the chip is the AND one (74HC11).

## deeper:wider

A gate with more inputs just asks more questions. The 3-input NAND is low only when all three are high. The 3-input NOR is high only when all three are low.

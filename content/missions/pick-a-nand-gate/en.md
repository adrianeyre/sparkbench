<!-- Mission 206. Words only: the circuit and checks are in pick-a-nand-gate.json. -->

## title

Pick a NAND gate

## summary

Any NAND chip keeps an LED lit, until you hold both buttons.

## complete

NAND means “not AND”. It is the opposite of AND: the LED is lit unless both buttons are held. The 74HCT00, the 74LS00 and the CD4011 all work the same way.

## step:add-chip

Two **push buttons** and their 10 kΩ resistors are ready. Add a **NAND gate** chip across the middle gap, by the buttons. Any NAND chip will do: a 74HCT00, a 74LS00 or a CD4011.

## step:add-led

Add a 330 Ω **resistor** and a green **LED** from the chip’s output to the − side. Press **Run**. With no button held, the LED is lit. Hold both buttons and it goes out.

## hint:needs-gate

Drag the gate chip from the **Parts** drawer to the middle gap of the board.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:needs-led

Drag an LED from the **Parts** drawer.

## hint:led-off-when-it-should-be-on

The LED is off. Check that the chip has power, that it sits where the Ghost hint shows, and that the LED faces the right way.

## deeper:universal

A NAND gate can build every other gate. Join both inputs of one and you have a NOT gate. Put a NOT after a NAND and you have an AND. That is why chip makers love it.

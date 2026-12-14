<!-- Mission 207. Words only: the circuit and checks are in pick-a-nor-gate.json. -->

## title

Pick a NOR gate

## summary

Any NOR chip keeps an LED lit, until you hold either button.

## complete

NOR means “not OR”. The LED is lit only when no button is held. The 74HCT02 and the CD4001 both do this, even though their Pins are in different places.

## step:add-chip

Two **push buttons** and their 10 kΩ resistors are ready. Add a **NOR gate** chip across the middle gap, by the buttons. Any NOR chip will do: a 74HCT02 or a CD4001.

## step:add-led

Add a 330 Ω **resistor** and a green **LED** from the chip’s output to the − side. Press **Run**. With no button held, the LED is lit. Hold either button and it goes out.

## hint:needs-gate

Drag the gate chip from the **Parts** drawer to the middle gap of the board.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:needs-led

Drag an LED from the **Parts** drawer.

## hint:led-off-when-it-should-be-on

The LED is off. Check that the chip has power, that it sits where the Ghost hint shows, and that the LED faces the right way.

## deeper:pins

The 74HCT02 has its output first, on Pin 1. The CD4001 has its inputs first, on Pins 1 and 2. Always read the data sheet for the chip in your hand. Do not trust that all gates share one layout.

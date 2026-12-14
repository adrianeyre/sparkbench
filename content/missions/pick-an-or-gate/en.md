<!-- Mission 205. Words only: the circuit and checks are in pick-an-or-gate.json. -->

## title

Pick an OR gate

## summary

Any OR chip lights an LED when you hold either button.

## complete

The OR chip lights the LED when either button is held. A doorbell with two doors works this way. The 74HCT32, the 74LS32 and the CD4071 all give the same answers.

## step:add-chip

Two **push buttons** and their 10 kΩ resistors are ready. Add an **OR gate** chip across the middle gap, by the buttons. Any OR chip will do: a 74HCT32, a 74LS32 or a CD4071.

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

## deeper:truth-table

OR is high when any input is high:

- A low, B low: low
- A high, B low: high
- A low, B high: high
- A high, B high: high

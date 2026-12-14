<!-- Mission 209. Words only: the circuit and checks are in pick-a-not-gate.json. -->

## title

Pick a NOT gate

## summary

Any NOT chip lights an LED until you hold the button.

## complete

A NOT gate flips its input. With the button up the input is low, so the output is high and the LED lights. The 74HCT04, the 74LS04 and the CD4069 all do this, six times each.

## step:add-chip

A **push button** and its 10 kΩ resistor are ready. Add a **NOT gate** chip across the middle gap, by the button. Any NOT chip will do: a 74HCT04, a 74LS04 or a CD4069.

## step:add-led

Add a 330 Ω **resistor** and a red **LED** from the chip’s output to the − side. Press **Run**. The button is up, so the LED is lit. Hold the button and it goes out.

## hint:needs-gate

Drag the NOT gate chip from the **Parts** drawer to the middle gap of the board.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:needs-led

Drag an LED from the **Parts** drawer.

## hint:led-off-when-it-should-be-on

The LED is off. Check that the chip has power, that it sits where the Ghost hint shows, and that the LED faces the right way.

## deeper:six

A hex inverter chip holds six NOT gates. We only use the first one here. The other five sit idle with their inputs unconnected.

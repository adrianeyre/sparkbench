<!-- Mission 78. Words only: the circuit and checks are in and-gate-pair.json. -->

## title

Both buttons

## summary

Use an AND gate so an LED lights only when two buttons are held at once.

## complete

Your AND gate works. One button is not enough. Only A and B together make the output high. Some machines use this so you need both hands on the buttons.

## step:add-button-a

The AND gate chip is ready, with an LED on its output. Add a **push button** from the + side to input A, where the first 10 kΩ resistor is. Press **Run** and hold it with **Press and hold**. The LED stays dark: one input is not enough.

## step:add-button-b

Add a second **push button** from the + side to input B. Press **Run** and hold both buttons. Now the LED lights.

## hint:needs-button

Drag a push button from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:button-a-not-on-input

One side of the button must join the + side. The other side must join input A (Pin 1), by the first 10 kΩ resistor.

## hint:led-on-with-one

The LED should stay dark with one button. Check that the button goes to input A, not to the output.

## hint:needs-second-button

Add a second push button for input B.

## hint:button-b-not-on-input

The second button must join input B (Pin 2), by the second 10 kΩ resistor.

## hint:led-off-with-both

The LED is off. Hold both buttons at the same time, and check where the second one goes.

## deeper:truth-table

A **truth table** lists every input and the output:

- A low, B low: output low
- A high, B low: output low
- A low, B high: output low
- A high, B high: output high

The 10 kΩ **pull-down** resistors hold each input low when its button is up. Without them, an input joined to nothing could read either way.

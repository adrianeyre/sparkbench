<!-- Mission 358. Words only: the circuit and checks are in 74hc85-which-is-bigger.json. -->

## title

Which number is bigger?

## summary

A 74HC85 compares two numbers from four switches and lights one of three LEDs: bigger, the same or smaller.

## complete

Your comparator works. It looks at the top bits first, and only checks lower bits when the top ones match. Combination locks and thermostats use the same idea.

## step:add-comparator

The switches make A = 2 and B = 1. Add the **74HC85** across the middle gap, notch to the left. Press **Run**: A is bigger, so the green LED lights.

## step:make-b-bigger

Select the DIP switch and tick **Switch 4**, so B = 1 + 2 = 3. Press **Run**: now B is bigger, so the red LED lights.

## tip:make-b-bigger

Select the DIP switch and tick Switch 4, which is worth 2 in B.

## hint:needs-comparator

Drag a 74HC85 comparator from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:a0-not-joined

A0 (Pin 10) must join the first switch. Put the chip where its Ghost hint shows.

## hint:green-off

The green LED should be lit. Check the chip’s notch is on the left and IA=B (Pin 3) is on +.

## hint:b-not-three

Tick **Switch 4** so that B is 3.

## hint:red-off

The red LED should be lit. Check switch 4 joins B1 (Pin 11).

## deeper:cascade

Pins 2, 3 and 4 are for joining chips. To compare 8-bit numbers, the outputs of the chip for the low bits go to these inputs on the chip for the high bits. When the high bits match, the low chip decides.

On a single chip, IA=B goes to + and the other two to −.

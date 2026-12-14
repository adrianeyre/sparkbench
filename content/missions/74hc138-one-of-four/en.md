<!-- Mission 355. Words only: the circuit and checks are in 74hc138-one-of-four.json. -->

## title

Pick one of four

## summary

Two switches make a number from 0 to 3. A 74HC138 decoder lights the LED with that number.

## complete

Your decoder picks one LED. Two switches give four numbers, and the chip pulls that one output low. Three address Pins could pick one of eight.

## step:add-decoder

Add the **74HC138** decoder across the middle gap, notch to the left. The LEDs go from + to its outputs. Press **Run**: both switches are off, so the number is 0 and the first LED lights.

## step:pick-two

Select the DIP switch and tick **Switch 2**. That makes the number 2. Press **Run**: now the third LED lights.

## tip:pick-two

Select the DIP switch: switch 1 is worth 1 and switch 2 is worth 2.

## hint:needs-decoder

Drag a 74HC138 decoder from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:address-not-joined

A0 (Pin 1) must join the first switch. Put the chip where its Ghost hint shows.

## hint:wrong-output

The wrong LED is lit. Check the notch is on the left, and E3 (Pin 6) is on the + side.

## hint:not-two

Tick **Switch 2** and leave switch 1 off, to make 2.

## deeper:active-low

The outputs are **active low**: the one picked goes low, and the rest stay high. That is why the LEDs go from + to the outputs.

Only one is low at a time, so the LEDs share one resistor. Computers use this chip to pick which memory chip answers.

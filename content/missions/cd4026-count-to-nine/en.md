<!-- Mission 350. Words only: the circuit and checks are in cd4026-count-to-nine.json. -->

## title

Count to 9 on a 7-segment display

## summary

A CD4026 counts the ticks of a 555 and lights the digit on a 7-segment display by itself.

## complete

Your counter counts! Each tick of the 555 adds one, and the CD4026 lights the right segments for each digit. After 9 it goes back to 0, and the button sends it back to 0 at any time.

## step:add-counter

The 555 clock and the display are ready. Add the **CD4026** counter across the middle gap, notch to the left. Its outputs a to g go straight to the display’s segments. Press **Run**: the digit counts up.

## step:add-reset

Add a **push button** from the + side to RST (Pin 15), by the 10 kΩ resistor. Press **Run** and hold the button: the display shows 0 and waits.

## hint:needs-counter

Drag a CD4026 counter from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:clock-not-on-clk

The chip’s CLK Pin (1) must join the 555’s output (Pin 3). Put the chip where its Ghost hint shows.

## hint:segment-a-not-joined

Output a (Pin 10) must join segment a of the display. Put the chip where its Ghost hint shows.

## hint:keep-running

Press **Run** and let it run for a few seconds.

## hint:display-dark

The display never lit. Check DEI (Pin 3) is on the + side and the display’s COM is on −.

## hint:not-counting

The digit never changed. Check the clock reaches CLK (Pin 1).

## hint:needs-button

Drag a push button from the **Parts** drawer.

## hint:button-not-on-reset

One side of the button must join the + side, the other RST (Pin 15), by the 10 kΩ resistor.

## hint:not-zero

Hold the button down. While RST is high, the display shows 0.

## deeper:carry-out

Pin 5 is **Carry Out**. It goes high each time the count goes from 9 back to 0. Join it to the CLK Pin of a second CD4026 and you can count to 99, one chip for each digit.

The CD4026’s outputs are weak, so the display needs no resistors. That is why it is a little dim.

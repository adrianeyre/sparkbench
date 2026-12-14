<!-- Mission 352. Words only: the circuit and checks are in bcd-counter-display.json. -->

## title

From binary to a digit

## summary

A 74HC161 counts in binary. Join it to a BCD decoder, a CD4511 or a 74HC4511, to show the count as a digit.

## complete

Your display counts! The counter gives a 4-bit number, and the decoder turns it into a digit. Above 9 the display goes blank: a BCD decoder only knows the digits 0 to 9.

## step:add-counter

The 555 clock, the decoder chip and the display are ready. Add the **74HC161** counter across the middle gap, notch to the left. Its Q0 to Q3 go to the decoder’s A to D. Press **Run**: the digit counts up.

## step:add-clear

Add a **push button** from MR̄ (Pin 1) to the − side, by the 10 kΩ resistor. Press **Run** and hold it: the count goes to 0 and stays there.

## hint:needs-counter

Drag a 74HC161 counter from the **Parts** drawer.

## hint:needs-decoder

The display needs a BCD decoder: a CD4511 or a 74HC4511.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:clock-not-on-cp

The counter’s CP Pin (2) must join the 555’s output (Pin 3). Put the chip where its Ghost hint shows.

## hint:counter-not-on-decoder

Q0 (Pin 14) must join the decoder’s A (Pin 7). Put the chip where its Ghost hint shows.

## hint:keep-running

Press **Run** and let it run for a few seconds.

## hint:display-dark

The display never lit. Check the decoder’s LT̄ and BĪ are on + and the display’s COM is on −.

## hint:not-counting

The digit never changed. Check CEP, CET and PĒ are on the + side.

## hint:needs-button

Drag a push button from the **Parts** drawer.

## hint:button-not-on-clear

The button joins MR̄ (Pin 1) to the − side. MR̄ clears the count when it is low.

## hint:not-cleared

Hold the button down. While MR̄ is low, every Q is low.

## deeper:two-decoders

The **CD4511** and the **74HC4511** use the same Pins and do the same job. The 74HC4511 runs from 2 to 6 V and is faster. The CD4511 runs from 3 to 15 V.

Look at 6 and 9. The 74HC4511 draws them with tails. The CD4511 leaves the tails off, so its 6 looks like a small b.

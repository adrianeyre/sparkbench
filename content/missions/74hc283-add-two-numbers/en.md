<!-- Mission 351. Words only: the circuit and checks are in 74hc283-add-two-numbers.json. -->

## title

Add two numbers in hardware

## summary

Set two numbers on switches and let a 74HC283 adder chip add them. The answer shows in binary on three LEDs.

## complete

You added numbers with a chip! Switches 1 and 2 make A, and switches 3 and 4 make B. The LEDs show the sum in binary: the first is worth 1, the second 2 and the third 4.

## step:add-adder

The switches are set to A = 3 and B = 1. Add the **74HC283** adder across the middle gap, notch to the left. Press **Run**: 3 + 1 = 4, which is 100 in binary, so only the third LED lights.

## step:add-another

Now make B = 2. Select the DIP switch, untick **Switch 3** and tick **Switch 4**. Press **Run**: 3 + 2 = 5, which is 101, so the first and third LEDs light.

## tip:add-another

Select the DIP switch. Switch 3 is worth 1 in B, and switch 4 is worth 2.

## hint:needs-adder

Drag a 74HC283 adder from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:a0-not-joined

The adder’s A0 (Pin 5) must join the first switch. Put the chip where its Ghost hint shows.

## hint:wrong-sum

The LEDs don’t show the right sum. Check the chip’s notch is on the left and every Pin is in a Hole.

## hint:b-not-two

Untick **Switch 3** and tick **Switch 4**, so B is 2.

## deeper:binary

In **binary** each place is worth twice the one before: 1, 2, 4, 8. So 101 is 4 + 1 = 5.

The chip adds four bits at a time. When a sum is over 15, the carry out (Pin 9) goes high. Join it to the carry in of a second chip and you can add 8-bit numbers. Every computer adds this way.

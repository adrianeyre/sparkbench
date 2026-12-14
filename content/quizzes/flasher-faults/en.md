## title

555 flasher faults

## summary

A 555 should flash an LED. Find the mistake that keeps it dark.

## question:reset-to-minus

The LED never flashes. Which wire goes to the wrong rail?

## hint:reset-to-minus

Pin 4 (reset) must be held high for the 555 to run.

## explain:reset-to-minus

The wire from pin 4 goes to the − rail. A low reset stops the 555, and its output stays low.

## question:no-power

The LED never flashes. Which wire is in the wrong place?

## hint:no-power

Pin 8 is the chip’s supply. Follow its wire.

## explain:no-power

The wire to pin 8 is one column away, so the 555 has no power.

## question:flasher-led-backwards

The 555 runs, but the LED never lights. What is wrong?

## hint:flasher-led-backwards

Check which way the LED faces.

## explain:flasher-led-backwards

The LED is the wrong way round, so it blocks the current from the output.

## question:flasher-led-loose

The LED never lights. Which part is in the wrong place?

## hint:flasher-led-loose

Check that the LED’s resistor joins the output.

## explain:flasher-led-loose

One leg of the LED resistor is in a row of its own, so it is not joined to the output.

## question:ground-to-plus

The LED never flashes. Which wire goes to the wrong rail?

## hint:ground-to-plus

Pin 1 of the 555 must go to −.

## explain:ground-to-plus

The wire from pin 1 goes to the + rail. Both supply pins are at +, so the chip has no power.

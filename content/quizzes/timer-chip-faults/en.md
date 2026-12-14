## title

Timer chip faults

## summary

Each timer chip should flash an LED. Find the mistake in each circuit.

## question:icm7555-reset

The LED never flashes. Which wire goes to the wrong rail?

## hint:icm7555-reset

Pin 4 (reset) must be held high for the timer to run.

## explain:icm7555-reset

The wire from pin 4 goes to the − rail. A low reset stops the ICM7555, and its output stays low.

## question:tlc555-no-power

The LED never flashes. Which wire is in the wrong place?

## hint:tlc555-no-power

Pin 8 is the chip’s supply. Follow its wire.

## explain:tlc555-no-power

The wire to pin 8 is one column away, so the TLC555 has no power.

## question:lmc555-led-backwards

The LMC555 runs, but the LED never lights. What is wrong?

## hint:lmc555-led-backwards

Check which way the LED faces.

## explain:lmc555-led-backwards

The LED is the wrong way round, so it blocks the current from the output.

## question:icm7556-second-reset

The green LED flashes, but the red one never does. Which wire goes to the wrong rail?

## hint:icm7556-second-reset

Each timer has its own reset pin: 4 and 10.

## explain:icm7556-second-reset

Pin 10 is wired to −, so the ICM7556’s second timer is held in reset. The first timer still runs.

## question:icm7556-no-power

Neither LED flashes. Which wire is in the wrong place?

## hint:icm7556-no-power

Pin 14 is the chip’s supply.

## explain:icm7556-no-power

The wire to pin 14 is one column away, so neither timer has power.

## title

Logic chip faults

## summary

Counters, flip-flops, buffers and optocouplers each have one mistake. Find it.

## question:counter-clear-high

The clock flashes, but the counter’s LEDs never change. Which wire is wrong?

## hint:counter-clear-high

A counter’s clear input must stay low to count.

## explain:counter-clear-high

The extra wire holds the counter’s clear input high. A counter held in clear can’t count: its outputs stay low.

## question:counter-unpowered

The clock flashes, but the counter’s LEDs stay dark. Which wire is wrong?

## hint:counter-unpowered

Pin 14 is the chip’s + supply.

## explain:counter-unpowered

The wire to Pin 14 is one column away, so the counter has no power.

## question:flip-flop-no-feedback

The flip-flop should flash its LED at half the clock speed. The LED stays dark. Which wire is the problem?

## hint:flip-flop-no-feedback

The Q̄ output feeds back to the D input.

## explain:flip-flop-no-feedback

The wire from D (Pin 2) is out of its row. With nothing on D, the flip-flop does not toggle.

## question:flip-flop-ground-wrong

The yellow clock flashes, but the flip-flop’s LED stays dark. Which wire is wrong?

## hint:flip-flop-ground-wrong

Pin 7 is the chip’s − supply.

## explain:flip-flop-ground-wrong

The wire from Pin 7 goes to the + rail. Both supply Pins are at +, so the flip-flop has no power.

## question:schmitt-nand-disabled

This Schmitt NAND flasher should flash its LED. The LED stays dark. Which part is set wrong?

## hint:schmitt-nand-disabled

The switch enables the gate.

## explain:schmitt-nand-disabled

The enable switch is off. With one input low, the NAND output stays high, so the clock does not run.

## question:buffer-unpowered

The sensor reads bright, but the buffer’s LED stays dark. Which wire is wrong?

## hint:buffer-unpowered

Pin 1 is this chip’s + supply.

## explain:buffer-unpowered

The wire to Pin 1 is one column away, so the buffer has no power.

## question:buffer-led-backwards

A 74HC4050 buffer’s output is high, but its LED stays dark. What is wrong?

## hint:buffer-led-backwards

Check which way the LED faces.

## explain:buffer-led-backwards

The LED is the wrong way round, so no current passes.

## question:opto-input-open

The switch is on, but the optocoupler’s LED stays dark. Which wire is the problem?

## hint:opto-input-open

The chip’s inner LED needs a way back to −.

## explain:opto-input-open

The wire from the chip’s cathode (Pin 2) to − is out of its row. The inner LED has no return path, so it never lights and nothing crosses the gap.

## question:opto-weak-input

The switch is on, but this 4N35’s output LED is almost dark. Which part has the wrong value?

## hint:opto-weak-input

Read the input resistor’s value.

## explain:opto-weak-input

The input resistor is 1 MΩ, so only a few µA flow in the chip’s inner LED. Almost no light crosses the gap.

## title

4000-series faults

## summary

CD4000 chips on 9 V, each with one mistake. Find it.

## question:cd4071-both-off

A CD4071 OR gate should light its LED, but it stays dark. Which part is set wrong?

## hint:cd4071-both-off

An OR gate needs at least one input high.

## explain:cd4071-both-off

Switch A is off, and switch B was already off. With no high input, the OR output is low.

## question:cd4070-same

A CD4070 XOR gate should light its LED, but it stays dark. Which part is set wrong?

## hint:cd4070-same

XOR is high only when the inputs are different.

## explain:cd4070-same

Switch B is on as well as A. Both inputs are high, the same, so the XOR output is low.

## question:cd4011-both-high

A CD4011 NAND gate should light its LED, but it stays dark. Which wire is the problem?

## hint:cd4011-both-high

A NAND output goes low only when both inputs are high.

## explain:cd4011-both-high

Switch A is on, and this extra wire holds input B high too. Both inputs are high, so the NAND output is low.

## question:cd4081-unpowered

A CD4081 AND gate has both inputs high, but the LED stays dark. Which wire is wrong?

## hint:cd4081-unpowered

Pin 14 is the chip’s supply.

## explain:cd4081-unpowered

The wire to pin 14 is one column away, so the chip has no power.

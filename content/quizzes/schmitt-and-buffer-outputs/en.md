## title

Schmitt gates and buffers

## summary

Predict the output of Schmitt gates, buffers and a level shifter.

## question:not-ls04

A 74LS04 NOT gate on 5 V has its input low and drives a 1 kΩ load. About what current flows in the load?

## explain:not-ls04

Low in gives high out. The 74LS output acts like 100 Ω in series with 5 V, so the current is 5 V ÷ 1100 Ω, about 4.5 mA.

## question:schmitt-hct14

A 74HCT14 Schmitt inverter on 5 V has its input low. What voltage is at its output, with a 10 kΩ load?

## explain:schmitt-hct14

A Schmitt inverter still flips its input. Low in gives high out: about 5 V.

## question:schmitt-ls14

A 74LS14 Schmitt inverter on 5 V has its input low and drives a 1 kΩ load. About what current flows in the load?

## explain:schmitt-ls14

Low in gives high out. With the 74LS output’s 100 Ω, the current is about 5 V ÷ 1100 Ω, or 4.5 mA.

## question:schmitt-cd40106

A CD40106 Schmitt inverter on 5 V has its input low. What voltage is at its output, with a 10 kΩ load?

## explain:schmitt-cd40106

Low in gives high out: about 5 V.

## question:schmitt-nand-hc132

A 74HC132 Schmitt NAND gate on 5 V has both inputs low. What voltage is at its output, with a 10 kΩ load?

## explain:schmitt-nand-hc132

NAND is high unless both inputs are high. Both are low, so the output is 5 V.

## question:schmitt-nand-cd4093

A CD4093 Schmitt NAND gate on 5 V has one input high and one low. What voltage is at its output, with a 10 kΩ load?

## explain:schmitt-nand-cd4093

One input is low, so the NAND output is high: about 5 V.

## question:buffer-cd4050

A CD4050 buffer on 5 V has its input held high by a switch. What voltage is at its output, with a 10 kΩ load?

## explain:buffer-cd4050

A buffer copies its input, but with a strong output. High in gives high out: about 5 V.

## question:buffer-hc4050

A 74HC4050 buffer on 5 V has its input held high by a switch, and drives a 1 kΩ load. About what current flows in the load?

## explain:buffer-hc4050

High in gives high out. This buffer’s output acts like about 200 Ω in series with 5 V, so the load carries about 5 V ÷ 1200 Ω, which is 4.2 mA.

## question:level-shifter-high-side

A level shifter joins a 3.3 V side and a 5 V side. With nothing pressed, what voltage is on the 5 V side’s HV1 Pin?

## explain:level-shifter-high-side

Each channel has a pull-up on both sides. With no signal pulling it low, HV1 sits at the 5 V of the high side.

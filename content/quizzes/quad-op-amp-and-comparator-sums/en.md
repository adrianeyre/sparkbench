## title

Quad op-amp and comparator sums

## summary

The TL074 follows the LM324’s rules. The LM2903 and LM2901 pull their outputs low.

## question:tl074-follower

One op-amp in a TL074 is a follower. Its input comes from 10 kΩ above 20 kΩ on 9 V. What is the voltage at its output (pin 1)?

## explain:tl074-follower

The input is two thirds of 9 V: 6 V. The follower copies it, so the output is 6 V.

## question:tl074-gain-load

An op-amp in a TL074 has a gain of 2 and an input of 1.5 V. What current flows through a 2.2 kΩ load on its output?

## explain:tl074-gain-load

The output is 2 × 1.5 V = 3 V. The load carries 3 V ÷ 2200 Ω, about 1.4 mA.

## question:lm2903-plus

An LM2903’s + input comes from 10 kΩ above 4.7 kΩ, on 9 V. What is the voltage at its + input?

## explain:lm2903-plus

The 4.7 kΩ gets 4.7 ÷ 14.7 of 9 V, which is about 2.9 V.

## question:lm2903-led

The LM2903’s + input (2.9 V) is below its − input (4.5 V), so its output pulls low. A yellow LED and 1 kΩ hang from +9 V to the output. What current flows through the LED?

## explain:lm2903-led

A low output acts like a switch to −. The resistor gets about 9 − 1.8 = 7.2 V, so 7.2 V ÷ 1000 Ω is about 7.2 mA.

## question:lm2901-led

An LM2901 is set up the same way, with its green LED on 470 Ω. Its output pulls low. What current flows through the LED?

## explain:lm2901-led

The resistor gets about 9 − 2 = 7 V, so 7 V ÷ 470 Ω is about 15 mA.

## question:lm2901-resistor

With the LM2901’s output low, what is the voltage across the LED’s 470 Ω resistor?

## explain:lm2901-resistor

The green LED takes about 2 V of the 9 V, and the low output takes almost none. The resistor gets about 7 V.

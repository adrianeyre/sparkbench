## title

Comparator outputs

## summary

A comparator checks which input is higher. Predict its inputs and its LED.

## question:plus-input

The comparator’s + input comes from 10 kΩ above 4.7 kΩ, on 9 V. What is the voltage at the + input?

## explain:plus-input

The 4.7 kΩ gets 4.7 ÷ 14.7 of 9 V, which is about 2.9 V.

## question:minus-input

Its − input comes from two 10 kΩ resistors on 9 V. What is the voltage at the − input?

## explain:minus-input

Two equal resistors split 9 V in half: 4.5 V.

## question:led-on

The + input (2.9 V) is below the − input (4.5 V), so the output pulls low. A yellow LED and 1 kΩ hang from +9 V to the output. What current flows through the LED?

## explain:led-on

A low output acts like a switch to −. The resistor gets about 9 − 1.8 = 7.2 V, so 7.2 V ÷ 1000 Ω is about 7.2 mA.

## question:lm339-led

An LM339 is set up the same way, with its LED on 470 Ω. Its output pulls low. What current flows through the LED?

## explain:lm339-led

The resistor gets about 7.2 V. 7.2 V ÷ 470 Ω is about 15 mA.

## question:lm339-resistor

With the LM339’s output low, what is the voltage across the LED’s 470 Ω resistor?

## explain:lm339-resistor

The LED takes about 1.8 V of the 9 V, and the low output takes almost none. The resistor gets about 7.2 V.

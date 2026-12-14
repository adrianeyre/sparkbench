## title

Followers and gain

## summary

An op-amp copies or multiplies its input voltage. Predict its output.

## question:follower

Two 10 kΩ resistors set 4.5 V on an LM358 wired as a follower, on a 9 V supply. What is the voltage at its output (pin 1)?

## explain:follower

A follower copies its + input to its output. The + input is at 4.5 V, so the output is about 4.5 V.

## question:follower-led

The follower’s 4.5 V output drives a red LED through 470 Ω. What current flows through the LED?

## explain:follower-led

The output holds 4.5 V. The resistor gets 4.5 − 1.8 = 2.7 V, so 2.7 V ÷ 470 Ω is about 5.7 mA.

## question:gain-of-two

An LM358 has a gain of 2: two 10 kΩ resistors set it. Its input is 2 V. What is its output voltage?

## explain:gain-of-two

The output is gain × input: 2 × 2 V = 4 V.

## question:gain-of-three

An LM358 has a gain of 3. Its input comes from 4.7 kΩ over 1 kΩ on 9 V, about 1.58 V. What is its output voltage?

## explain:gain-of-three

The output is 3 × 1.58 V, about 4.7 V.

## question:too-much-gain

The same gain-of-3 LM358 now gets 4.5 V at its input, on a 9 V supply. What is its output voltage?

## explain:too-much-gain

3 × 4.5 V would be 13.5 V, but an output cannot go above its supply. An LM358 output tops out about 1.5 V below the supply: about 7.5 V.

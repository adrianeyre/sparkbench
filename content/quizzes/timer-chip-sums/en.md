## title

Timer chip sums

## summary

The CMOS 555s and the ICM7556 have the same two-thirds point. Predict what they drive.

## question:icm7555-control

Inside an ICM7555, three equal resistors split the supply. On 9 V, what is the voltage at pin 5 (control)?

## explain:icm7555-control

Pin 5 is two thirds of the supply: 2 ÷ 3 × 9 V = 6 V.

## question:tlc555-control

A TLC555 runs on 5 V. What is the voltage at its pin 5 (control)?

## explain:tlc555-control

Two thirds of 5 V is about 3.3 V.

## question:lmc555-led

An LMC555 on 5 V has its output held high, almost at 5 V. It lights a green LED through 220 Ω. What current flows?

## explain:lmc555-led

The resistor gets about 5 − 2 = 3 V. So 3 V ÷ 220 Ω is about 14 mA.

## question:icm7556-control

An ICM7556 holds two timers. On 9 V, what is the voltage at pin 3, the first timer’s control pin?

## explain:icm7556-control

Each timer has its own two-thirds point: 2 ÷ 3 × 9 V = 6 V.

## question:icm7556-led

On the ICM7556, both outputs are held high, almost at 9 V. The second timer lights a green LED through 220 Ω. What is the voltage across the 220 Ω resistor?

## explain:icm7556-led

The green LED takes about 2 V of the 9 V, so the resistor gets about 7 V.

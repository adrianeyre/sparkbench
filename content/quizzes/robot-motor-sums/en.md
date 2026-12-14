## title

Robot motor sums

## summary

A battery pack of four AA cells powers a robot’s wheel motors. Work out what the motors and its status LED get.

## question:motor-voltage

A pack of four 1.5 V cells feeds both wheel motors through a switch, side by side. What voltage reaches the left motor’s L+ terminal?

## explain:motor-voltage

Four cells in series give 4 × 1.5 V = 6 V. Side by side, each motor gets the whole 6 V, less a little lost inside the pack.

## question:motors-in-series

Now the two motors are in series across the 6 V pack: L− joins R+. What voltage is at the point between them?

## explain:motors-in-series

Two matching motors in series share the voltage equally, like two equal resistors. Each takes 3 V, so the point between them sits at 3 V.

## question:red-status-led

A red status LED (about 2 V) and a 470 Ω resistor sit across the 6 V feed. What current does the LED take?

## explain:red-status-led

The resistor takes 6 V − 2 V = 4 V. Then 4 V ÷ 470 Ω ≈ 8.5 mA.

## question:green-status-led

Swap in a green status LED (about 2.1 V) and a 330 Ω resistor. What current does it take now?

## explain:green-status-led

The resistor takes 6 V − 2.1 V = 3.9 V. Then 3.9 V ÷ 330 Ω ≈ 12 mA.

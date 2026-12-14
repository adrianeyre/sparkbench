<!-- Mission 412. Words only: the circuit and checks are in two-motors-drv8833.json. -->

## title

Two motors on a DRV8833

## summary

A small robot needs two motors that each turn both ways. A DRV8833 drives two DC motors from four board Pins.

## complete

Both motors run. The DRV8833 holds two H-bridges, one for each motor. PWM on one input sets a motor’s speed, and which input gets it sets the way. Turn one motor back and a robot spins on the spot.

## step:add-drv8833

Add a **DRV8833** driver. IN1 goes to pin 9, IN2 to pin 10, IN3 to pin 3 and IN4 to pin 11. VCC goes to the + rail and GND to the − rail. Join EEP to the board’s 5V, or the chip sleeps. Press **Run**.

## step:add-motors

Add two **DC motors**. Put one on OUT1 and OUT2, and the other on OUT3 and OUT4. Press **Run**: both turn forwards, then one turns back, as a robot does to spin.

## hint:needs-drv8833

Drag a DRV8833 driver from the **Parts** drawer.

## hint:in1-not-on-9

IN1 must join the board’s pin 9.

## hint:in2-not-on-10

IN2 must join the board’s pin 10.

## hint:in3-not-on-3

IN3 must join the board’s pin 3.

## hint:in4-not-on-11

IN4 must join the board’s pin 11.

## hint:drv8833-asleep

EEP must join the board’s 5V. When EEP is low, the chip sleeps.

## hint:drv8833-power

The DRV8833’s VCC must reach the + rail, the motors’ supply.

## hint:drv8833-ground

The DRV8833’s GND must reach the − rail, the board’s ground.

## hint:needs-motors

Drag two DC motors from the **Parts** drawer.

## hint:motor-a

Put one motor’s legs on OUT1 and OUT2.

## hint:motor-b

Put the other motor’s legs on OUT3 and OUT4.

## hint:motor-current

The motors aren’t doing what they should yet.

## hint:motors-still

The motors don’t turn. Check EEP is on 5V and VCC is on the + rail.

## hint:no-spin

The board never got to the spin. Let the Circuit run for a second.

## deeper:two-bridges

An H-bridge has four switches round a motor. Close one pair and current flows one way; close the other pair and it flows back. The DRV8833 has two H-bridges, so one chip can drive both wheels of a robot.

## deeper:small-motors

The DRV8833 gives each motor up to about 1.5 A, from 2.7 V to 10.8 V. That suits small robot motors. A bigger motor needs a bigger driver, such as a BTS7960.

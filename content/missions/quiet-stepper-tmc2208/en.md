<!-- Mission 414. Words only: the circuit and checks are in quiet-stepper-tmc2208.json. -->

## title

Quiet stepper with a TMC2208

## summary

A 3D printer’s steppers can whine. A TMC2208 drives them almost silently. Send it STEP and DIR pulses to turn a NEMA 17 half a turn each way.

## complete

Your stepper turns, quietly. Each pulse on STEP moves the motor one microstep, and DIR picks the way. The TMC2208 shapes the current in its coils smoothly, so the motor hums far less than with an older driver.

## step:add-tmc2208

Add a **TMC2208** driver. STEP goes to pin 3 and DIR to pin 4. VIO goes to the board’s 5V, and VM to the + rail for the motor’s 12 V. Join both GND pins and EN to the − rail: EN low turns the driver on. Press **Run**.

## step:add-stepper

Add the **NEMA 17 stepper**. Its four wires go to A1, A2, B1 and B2. Press **Run**: the motor turns half a turn, then back, and the Serial monitor prints where it stopped.

## hint:needs-tmc2208

Drag a TMC2208 driver from the **Parts** drawer.

## hint:step-not-on-3

STEP must join the board’s pin 3.

## hint:dir-not-on-4

DIR must join the board’s pin 4.

## hint:no-logic-supply

VIO must join the board’s 5V. It powers the driver’s logic.

## hint:no-motor-supply

VM must reach the + rail, the motor’s 12 V.

## hint:tmc2208-ground

The TMC2208’s GND pins must reach the − rail.

## hint:not-enabled

EN must reach the − rail. When EN is high, the driver is off.

## hint:needs-stepper

Drag a NEMA 17 stepper motor from the **Parts** drawer.

## hint:coil-a

One coil’s two wires go to A1 and A2.

## hint:coil-b

The other coil’s two wires go to B1 and B2.

## hint:never-arrived

The motor never got there. Check each coil’s pair of wires sits on A1 and A2, or on B1 and B2.

## deeper:microsteps

A NEMA 17 takes 200 full steps a turn. With MS1 and MS2 low, the TMC2208 splits each step into 8 microsteps, so 1600 pulses make a turn and 800 make half.

## deeper:why-quiet

An older driver such as the A4988 pushes its coil current in sharp jumps, and the motor sings. The TMC2208 smooths the current into a gentle wave. That is why quiet 3D printers use it.

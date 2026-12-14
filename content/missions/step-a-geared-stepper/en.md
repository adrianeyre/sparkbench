<!-- Mission 269. Words only: the circuit and checks are in step-a-geared-stepper.json. -->

## title

Step a geared stepper

## summary

A little 28BYJ-48 stepper needs more current than a board Pin gives. A ULN2003 driver board steps it for you.

## complete

Your stepper turns one full turn, then half a turn back. The board sends four Pins in a pattern. The ULN2003 driver boosts each one, so the motor’s coils get enough current. The four LEDs on the driver light in turn as the motor steps. Gears inside the motor turn 2048 steps into one turn of the shaft.

## step:add-driver

Add a **ULN2003 driver** board. Its IN1 to IN4 Pins go to the board’s pins 8, 9, 10 and 11. Its VCC Pin goes by the red wire and its GND Pin by the black wire.

## step:add-motor

Add a **28BYJ-48 stepper**. Its four coil wires go to the driver’s four output Pins, blue, pink, yellow and orange. Its red wire goes to the + rail. Press **Run**: the motor turns one turn, then half a turn back.

## hint:needs-driver

Drag a **ULN2003 driver** from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:in1-not-on-pin

The driver’s IN1 must share a column with the board’s pin 8.

## hint:in4-not-on-pin

The driver’s IN4 must share a column with the board’s pin 11.

## hint:vcc-not-to-plus

The driver’s VCC must share a column with the red wire.

## hint:gnd-not-to-minus

The driver’s GND must share a column with the black wire.

## hint:needs-motor

Drag a **28BYJ-48 stepper** from the **Parts** drawer.

## hint:red-not-to-plus

The motor’s red wire must join the + rail.

## hint:blue-not-on-driver

The motor’s blue wire must share a column with the driver’s OUT4.

## hint:orange-not-on-driver

The motor’s orange wire must share a column with the driver’s OUT1.

## hint:program-silent

Press **Run** and wait a moment for the board to start its Program.

## deeper:why-a-driver

Each coil of this motor takes about 100 mA. A board Pin gives about 20 mA, so it cannot do the job alone. The ULN2003 holds seven Darlington transistor switches. Each one lets a tiny Pin current switch a big coil current. The small LEDs on the board show which coils are on.

## deeper:gearing

The stepper takes 32 steps to turn once. A gearbox inside slows that down 64 times. So the shaft needs 2048 steps for one turn. It turns slowly, but with good strength.

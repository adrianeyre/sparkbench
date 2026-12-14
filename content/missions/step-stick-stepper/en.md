<!-- Mission 270. Words only: the circuit and checks are in step-stick-stepper.json. -->

## title

Step a NEMA 17

## summary

A step-stick driver turns two simple signals, STEP and DIR, into the coil currents a NEMA 17 stepper needs.

## complete

Your NEMA 17 turns two turns one way, then two turns back, speeding up and slowing down. Each pulse on STEP is one step. DIR says which way. A4988 and DRV8825 drivers are called step-sticks, and they do the same job. The board never has to switch the big coil current itself.

## step:add-driver

Add a **step-stick driver**. An **A4988** is a good start; a **DRV8825** would work too. Its STEP and DIR Pins go to the board’s pins 3 and 4. Its VMOT Pin goes by the red wire and its GND Pin by the black wire. On an A4988, join RST and SLP, and put VDD by the board’s 5 V.

## step:add-motor

Add a **NEMA 17 stepper**. Its four wires go to the driver’s coil Pins: 1A and 1B for the first coil, 2A and 2B for the second. Press **Run**: the motor turns two turns, then two turns back.

## hint:needs-driver

Drag a **step-stick driver**, such as an A4988, from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:step-not-on-pin

The driver’s STEP must share a column with the board’s pin 3.

## hint:dir-not-on-pin

The driver’s DIR must share a column with the board’s pin 4.

## hint:vmot-not-to-plus

The driver’s VMOT must share a column with the red wire.

## hint:gnd-not-to-minus

The driver’s GND must share a column with the black wire.

## hint:needs-motor

Drag a **NEMA 17 stepper** from the **Parts** drawer.

## hint:motor-current

The motor isn’t getting the right current yet.

## hint:motor-still

No current reaches the motor’s coils. Check its wires meet 1A, 1B, 2A and 2B, and that the driver has power.

## hint:program-silent

The Program hasn’t finished its moves. If the motor is still, the driver may have no power on VDD, or RST and SLP may not be joined.

## deeper:microsteps

A NEMA 17 takes 200 full steps for one turn. The driver can also split each step into halves, quarters and smaller. The MS Pins choose this. Smaller steps make the motor smoother and quieter.

## deeper:current-limit

A step-stick holds the coil current at the **current limit** you set, so the coils do not burn. The motor’s own supply of 12 V is far more than its coils need. The driver chops it into pulses that give just the right current.

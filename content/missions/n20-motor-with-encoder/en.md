<!-- Mission 273. Words only: the circuit and checks are in n20-motor-with-encoder.json. -->

## title

Count a motor’s turns

## summary

A TB6612FNG runs a small N20 gear motor. Its encoder sends pulses, so the board can count turns and tell the speed.

## complete

The N20 turns and the board counts its encoder pulses. Three pulses make one turn of the motor, and 300 make one turn of the shaft, because of the 100 to 1 gearbox. The board turns the count into rpm. Counting turns is how a robot knows how far it has driven.

## step:add-driver

Add a **TB6612FNG driver**. Its AIN1, AIN2, PWMA and STBY Pins go to the board’s pins 7, 8, 5 and 9. Its VM Pin goes by the red wire, its VCC to the board’s 5V, and its GND Pins by the black wire.

## step:add-motor

Add an **N20 gear motor with encoder**. Its two motor Pins go to the driver’s AO1 and AO2. Its encoder Pin C1 goes to the board’s pin 2. Its GND goes by the black wire and its encoder power by the board’s 5V. Press **Run**: the motor turns and the Serial Monitor shows its rpm.

## hint:needs-driver

Drag a **TB6612FNG driver** from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:ain1-not-on-pin

The driver’s AIN1 must share a column with the board’s pin 7.

## hint:pwma-not-on-pin

The driver’s PWMA must share a column with the board’s pin 5.

## hint:stby-not-on-pin

The driver’s STBY must share a column with the board’s pin 9.

## hint:vm-not-to-plus

The driver’s VM must share a column with the red wire.

## hint:gnd-not-to-minus

The driver’s GND must share a column with the black wire.

## hint:needs-motor

Drag an **N20 gear motor with encoder** from the **Parts** drawer.

## hint:motor-not-on-ao1

The motor’s M1 must share a column with the driver’s AO1.

## hint:encoder-not-on-pin

The encoder’s C1 must share a column with the board’s pin 2.

## hint:motor-current

The motor isn’t getting the right current yet.

## hint:motor-still

The motor isn’t turning. Check STBY is wired: the driver sleeps until STBY goes high.

## deeper:standby-pin

The TB6612FNG has a standby Pin. Held low, it switches off both motors to save power. The Program raises STBY to wake the driver, so a missing STBY wire stops the motor.

## deeper:why-an-encoder

A motor without an encoder runs, but nobody knows how far it turned. The encoder makes a pulse for every part of a turn. Count the pulses and you know the turns. Two encoder channels also tell you which way it turned.

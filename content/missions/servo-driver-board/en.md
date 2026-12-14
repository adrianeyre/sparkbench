<!-- Mission 272. Words only: the circuit and checks are in servo-driver-board.json. -->

## title

Servos on a driver board

## summary

A PCA9685 makes the pulses for up to 16 servos from just two I2C wires. Add one, then a continuous servo.

## complete

The board only talks to the PCA9685 over two wires. The PCA9685 then makes the servo pulses itself. A normal servo goes to the angle its pulse says. A continuous servo uses the same pulse as a speed: 1.5 ms stops it, longer goes one way, shorter goes the other.

## step:add-driver

Add a **PCA9685 driver**. Its SDA and SCL Pins go to the board’s pins A4 and A5. Its VCC goes to the board’s 5V and its GND by the black wire. Its V+ Pin goes by the red wire: the servos take their power from V+. Its PWM0 Pin goes to the servo’s signal leg.

## step:add-wheel

Add a **continuous servo**. Its signal leg goes to the driver’s **PWM1** Pin. Its red leg goes by the red wire and its dark leg by the black wire. Press **Run**: the servo swings, and the wheel turns, then stops.

## hint:needs-driver

Drag a **PCA9685 driver** from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:sda-not-on-pin

The driver’s SDA must share a column with the board’s pin A4.

## hint:scl-not-on-pin

The driver’s SCL must share a column with the board’s pin A5.

## hint:vplus-not-to-plus

The driver’s V+ must share a column with the red wire.

## hint:pwm0-not-on-servo

The driver’s PWM0 must share a column with the servo’s signal leg.

## hint:needs-wheel

Drag a **continuous servo** from the **Parts** drawer.

## hint:signal-not-on-pwm1

The wheel’s signal leg must share a column with the driver’s PWM1.

## hint:wheel-not-to-plus

The wheel’s power leg must share a column with the red wire.

## hint:wheel-current

The continuous servo isn’t drawing the right current yet.

## hint:wheel-still

The wheel isn’t turning. Check its three legs: signal to PWM1, power to red, ground to black.

## deeper:two-wires

I2C is a way for chips to talk over two wires, SDA for data and SCL for the clock. The PCA9685 listens at an address, 0x40 here. The board tells it what pulse width to make on each of its 16 channels. This frees the board’s own Pins.

## deeper:continuous-servo

Inside a continuous servo the feedback to its position has been cut. It cannot find an angle. So the pulse sets speed: 1.5 ms is stop, 2 ms is full speed one way and 1 ms is full speed the other way.

<!-- Mission 407. Words only: the circuit and checks are in big-motor-bts7960.json. -->

## title

Big motor with a BTS7960

## summary

Drive a 12 V linear actuator with a BTS7960, a driver that can take 43 A, pushing its rod out and pulling it back in.

## complete

Your big motor works. The BTS7960 has two strong half-bridges: RPWM pushes the rod out and LPWM pulls it in, and the actuator’s end stops stop it at each end. The same board could drive a car seat or a wiper motor.

## step:add-driver

A linear actuator can draw 3 A, far too much for a small driver. Add a **BTS7960**. RPWM goes to pin 5 and LPWM to pin 6. R_EN, L_EN and VCC go to the board’s 5V. B+ goes to the + rail and B− and GND to the − rail.

## step:add-actuator

Add the **linear actuator**: its red wire to M+ and its black wire to M−. Press **Run**. The rod slides out for 6 seconds, then comes back in. Its end stops would stop it at each end.

## hint:needs-bts7960

Drag a BTS7960 driver from the **Parts** drawer.

## hint:too-small-drv8833

A DRV8833 gives only about 1.5 A a motor, and 10.8 V at most. Use the BTS7960 here.

## hint:too-small-l9110s

An L9110S gives only about 800 mA. Use the BTS7960 here.

## hint:stepper-driver

A TMC2208 drives stepper motors, not a DC motor like this actuator. Use the BTS7960.

## hint:rpwm-not-on-5

RPWM must join the board’s pin 5.

## hint:lpwm-not-on-6

LPWM must join the board’s pin 6.

## hint:no-logic-supply

The BTS7960’s VCC must join the board’s 5V, or it does nothing.

## hint:enable-not-high

R_EN and L_EN must join 5V, or both halves stay off.

## hint:battery-not-on-plus

B+ must reach the + rail, the 12 V supply.

## hint:battery-not-on-minus

B− must reach the − rail.

## hint:needs-actuator

Drag a linear actuator from the **Parts** drawer.

## hint:actuator-red

The actuator’s red (+) wire goes to the BTS7960’s M+.

## hint:actuator-black

The actuator’s black (−) wire goes to M−.

## hint:actuator-current

The actuator isn’t doing what it should yet.

## hint:actuator-still

The actuator doesn’t move. Check that R_EN and L_EN are on 5V and that B+ has 12 V.

## deeper:half-bridges

Each BTS7960 chip is half an H-bridge: it joins its motor wire either to B+ or to B−. With one chip high and the other low, current flows one way through the motor. Swap them and it flows the other way.

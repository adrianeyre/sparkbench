<!-- Mission 413. Words only: the circuit and checks are in one-motor-l9110s.json. -->

## title

Forwards and back on an L9110S

## summary

An L9110S is a cheap little driver for small motors. Use it to run a DC motor forwards, then backwards.

## complete

Your motor runs both ways. When A-IA and A-IB are the same, the motor stops. When one is high and the other low, it turns, and swapping them swaps the way. PWM on A-IA sets how fast.

## step:add-l9110s

Add an **L9110S** driver. A-IA goes to pin 9 and A-IB to pin 10. VCC goes to the + rail and GND to the − rail. Press **Run**.

## step:add-motor

Add a **DC motor** on the driver’s A1 and A2. Press **Run**: the motor turns forwards, then backwards.

## hint:needs-l9110s

Drag an L9110S driver from the **Parts** drawer.

## hint:aia-not-on-9

A-IA must join the board’s pin 9.

## hint:aib-not-on-10

A-IB must join the board’s pin 10.

## hint:l9110s-power

The L9110S’s VCC must reach the + rail.

## hint:l9110s-ground

The L9110S’s GND must reach the − rail, the board’s ground.

## hint:needs-motor

Drag a DC motor from the **Parts** drawer.

## hint:motor-not-on-a1

One of the motor’s legs must join the driver’s A1.

## hint:motor-not-on-a2

The motor’s other leg must join the driver’s A2.

## hint:motor-current

The motor isn’t doing what it should yet.

## hint:motor-still

The motor doesn’t turn. Check VCC is on the + rail and GND on the − rail.

## hint:no-backwards

The board never got to backwards. Let the Circuit run for a second.

## deeper:upside-down-pwm

Going backwards, A-IB is high, so the motor turns while A-IA is low. That is why the program writes 55 and not 200: the motor is on for 200 parts in 255, just as before.

## deeper:how-big

The L9110S gives each motor about 800 mA. It has a second channel, B, for a second motor. For more current, use a DRV8833 or a BTS7960.

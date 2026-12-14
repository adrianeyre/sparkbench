<!-- Mission 411. Words only: the circuit and checks are in spin-a-drone-motor.json. -->

## title

Spin a drone motor

## summary

A brushless drone motor needs an ESC. Send it servo pulses from a board: a stop pulse arms it, then longer pulses spin the motor faster.

## complete

Your drone motor spins. The ESC turned the board’s servo pulses into the three-phase power a brushless motor needs, switching its three wires in turn as the bell goes round. Its BEC could even power the board from the same battery.

## step:add-esc

Add an **ESC**: BAT+ to the + rail, BAT− and GND to the − rail, and SIG to pin 9. Press **Run**: the ESC beeps three notes, then arms when it sees the stop pulse.

## step:add-brushless

Add the **brushless motor** on the ESC’s A, B and C wires. Press **Run**: after the ESC arms, the motor spins up slowly, then faster.

## hint:needs-esc

Drag an ESC from the **Parts** drawer.

## hint:esc-signal

The ESC’s SIG wire must join the board’s pin 9, where the Servo pulses come out.

## hint:esc-battery

The ESC’s BAT+ must reach the + rail.

## hint:esc-ground

The ESC’s GND must reach the − rail, the board’s ground.

## hint:needs-brushless

Drag a brushless motor from the **Parts** drawer.

## hint:motor-a

Join the motor’s A, B and C wires to the ESC’s A, B and C.

## hint:motor-current

The brushless motor isn’t doing what it should yet.

## hint:motor-still

The motor doesn’t spin. The ESC only arms after it sees a stop pulse: check SIG is on pin 9.

## deeper:arming

An ESC won’t start until it sees the stop signal. If it ran at whatever it saw first, a propeller could start spinning at full speed the moment you plug in the battery.

## deeper:kv

This motor is 1000 KV: it turns about 1,000 rpm for every volt. On an 11.1 V battery it could spin about 11,000 rpm with nothing on it. A propeller slows it down and makes it draw far more current.

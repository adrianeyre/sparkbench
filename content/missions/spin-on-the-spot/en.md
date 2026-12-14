<!-- Mission 128. Words only: the circuit and checks are in spin-on-the-spot.json. -->

## title

Spin on the spot

## summary

Turn one wheel forwards and the other backwards, and the robot spins round where it stands.

## complete

Your robot spun round on the spot. Its wheels turned at the same speed but in opposite ways, so its middle stayed still. This is how a robot with two driven wheels turns without moving away.

## step:join-enables

The motor driver works only when its **enable** pins are HIGH. The board sets its pins 5 and 6 HIGH. Add two Wires: one from the board’s pin 5 to the driver’s pin 1, and one from pin 6 to the driver’s pin 9.

## step:spin

Open the **Arena** and press **Run**. The left wheel turns backwards and the right wheel forwards. Watch the robot spin round at least once, without wandering off.

## tip:spin

Choose **Arena** above the Bench, then press **Run**. A Run started on the Bench keeps the robot propped up, so it can’t drive. If that happens, press **Reset** and Run again in the Arena.

## hint:left-enable-missing

Join the board’s pin 5 to the driver’s pin 1, where the Ghost hint shows.

## hint:right-enable-missing

Join the board’s pin 6 to the driver’s pin 9, where the Ghost hint shows.

## hint:not-spinning

The robot hasn’t spun round once yet. Check that the Run is in the Arena, and that both enable Wires are in.

## hint:wandered-off

The robot moved away instead of turning where it stands. Both wheels must turn at the same speed, in opposite ways.

## deeper:turn-radius

When both wheels go the same way at different speeds, the robot drives round a curve. The bigger the difference, the tighter the curve. When the speeds are equal and opposite, the curve shrinks to a point: the middle of the axle. That is a spin on the spot.

<!-- Mission 388. Words only: the circuit and checks are in wire-an-emergency-stop.json. -->

## title

Wire an emergency stop

## summary

A workshop saw needs a big red button that anyone can hit to stop it at once. Wire an emergency stop in line with its motor.

## complete

Your machine has a stop. The emergency stop is normally closed, so it is part of the circuit that runs the motor. Hit it and the circuit opens. It latches, so the motor can’t start again until someone twists the button free on purpose.

## step:add-stop

The **emergency stop** stands on the Bench. Its terminal **11** is on the + rail, and **12** comes to the breadboard, where a green lamp shows power is getting through. The saw’s motor goes to −. Add a **Wire** from 12’s row to the motor’s + leg, so the stop is in line with the motor. Press **Run**: the button is not pressed, so the motor spins.

## step:hit-stop

Hit the stop: click the red button. The motor stops, and stays stopped.

## tip:hit-stop

Click the red button on the Bench, or tick **Pressed in** in the Settings panel.

## hint:needs-stop

The **emergency stop** is missing. Put it back on the Bench.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:stop-not-on-plus

Terminal **11** of the emergency stop must reach the red + rail.

## hint:stop-not-to-motor

Terminal **12** must reach the motor’s + terminal, so the stop is in line with it.

## hint:motor-not-running

The motor isn’t running. Is the button free (not stopped)? Are 11 and 12 on + and the motor?

## hint:motor-still-running

The motor still runs. Hit the button while it runs. If it still runs, check that nothing joins + to the motor around the stop.

## deeper:normally-closed

Why normally closed? If a wire to the stop breaks, the machine stops too. A normally open stop with a broken wire would do nothing when you hit it, and nobody would know until it mattered.

## deeper:contactor

A real machine’s motor draws too much current for a button. The emergency stop goes in the **coil** circuit of a contactor instead. Hit it, the coil lets go, and the contactor’s big contacts cut the motor.

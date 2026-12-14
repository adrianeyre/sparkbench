<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

An **ESC** (electronic speed controller) drives a brushless motor from a battery.

It takes servo pulses, so use the Servo library. A 1 ms pulse is stop, and 2 ms is full speed.

When it powers up, it plays three rising notes. Then it waits for a stop pulse before it will run. This is called arming. If it sees full speed first, it beeps and stays off.

Its 5V wire is a BEC: a 5 V supply that can power your board.

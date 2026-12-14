<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **SN754410 motor driver** contains two H-bridges. An H-bridge is a set of switches that can send current through a motor either way, so it can spin forwards or backwards. One chip can run two DC motors.

It is a 16-pin chip with the same pin layout as the L293D, and it can supply more current per motor. It has separate pins for the logic supply and the motor supply, and the middle pins go to ground.

It is a common way to drive two motors on a small robot.

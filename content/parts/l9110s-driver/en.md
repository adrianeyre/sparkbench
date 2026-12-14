<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

An **L9110S** board has two small motor chips, one for each motor. It is cheap and simple, good for toy motors.

Each motor has two inputs. A-IA high and A-IB low turns motor A one way. Swap them to turn it back. Both the same stops it.

For speed, send PWM to one input.

VCC powers both the chips and the motors, from 2.5 V to 12 V. Each motor can take up to about 800 mA.

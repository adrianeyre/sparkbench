<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **N20 gear motor with encoder** is a tiny DC motor with a gearbox and a sensor that counts how far it turns. A magnet on the motor passes two Hall sensors, giving pulses on channels A and B: 3 each motor turn, 300 each turn of the output shaft.

Counting the pulses tells you how far a wheel has turned, and comparing A with B tells you which way. The motor itself needs a driver such as the TB6612FNG.

It is used for robot wheels that need to drive an exact distance.

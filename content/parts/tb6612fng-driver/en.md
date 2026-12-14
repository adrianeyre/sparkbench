<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **TB6612FNG dual motor driver** runs two small DC motors forwards or backwards. For each motor, IN1 and IN2 set the direction and PWM sets the speed; STBY must be high for it to work.

It gives up to 1.2 A for each motor from up to 15 V, and works with 3.3 V or 5 V logic. It loses much less voltage than an L298N, so the motors get nearly all of the supply.

It is often used in small robots.

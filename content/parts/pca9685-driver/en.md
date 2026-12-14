<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **PCA9685 servo driver** makes 16 PWM outputs from two I2C wires, so one microcontroller can control many servos or dim many LEDs.

You set its frequency, 50 Hz for servos, and then when each output switches on and off in each cycle. The servos are powered from the V+ terminal by their own supply, not from the microcontroller.

It is used for robot arms, walking robots and other projects with lots of servos.

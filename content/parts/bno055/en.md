<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **BNO055** is an absolute orientation sensor. Like other nine-axis sensors it has an accelerometer, a gyroscope and a compass, but it also has a small processor that fuses their readings. So it gives the heading, roll and pitch straight away, in degrees, with no maths on the board.

The board has nine pins: VIN, GND, SDA, SCL, RST, INT, ADR, PS0 and PS1. Its regulator lets it run from 3 V to 5 V. It answers at I2C address 0x28, or 0x29 with ADR high. It takes about two thirds of a second to start up; holding RST low resets it.

It suits robots that need to know which way they face, camera gimbals and motion trackers. On a robot in the Arena it reads the robot's real pose.

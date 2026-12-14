<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **MPU9250** is a nine-axis motion sensor: a three-axis accelerometer (tilt and shaking), a three-axis gyroscope (how fast it turns) and a three-axis compass (an AK8963 inside the same package), all in one chip.

The GY-9250 board has ten pins: VCC, GND, SCL, SDA, EDA, ECL, AD0, INT, NCS and FSYNC. Its regulator lets it run from 3 V to 5 V. It answers at I2C address 0x68, or 0x69 with AD0 high. The compass answers at 0x0C once the board turns on the chip's bypass, as the libraries do. NCS is pulled high for I2C.

It suits drones, balancing robots and compasses that still work when tilted. On a robot in the Arena it feels the robot's real tilt, turning and heading.

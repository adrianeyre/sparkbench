<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **ADXL335** is a three-axis accelerometer with analogue outputs. Each of X, Y and Z is a voltage: **1.65 V** with no pull along that axis, and **0.33 V more for each g** (up to ±3 g). Lying flat, Z feels gravity (1 g, so about 1.98 V) and X and Y read 1.65 V.

The GY-61 board has five pins: VCC, X, Y, Z and GND. Its regulator lets it run from 3 V to 5 V. A board reads each axis with `analogRead`, so no library is needed. Each output has the chip's own 32 kΩ resistance behind it.

It suits tilt meters, shake detectors and simple game controllers. On a robot in the Arena it feels gravity as the robot tilts.

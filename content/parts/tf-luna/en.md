<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **TF-Luna** is a small lidar: it sends pulses of invisible infrared light and times their return to measure distance from **0.2 to 8 m**, 100 times a second. It also reports how strong the reflection was and its own temperature.

Its six-way cable has 5V, RXD/SDA, TXD/SCL, GND, CONFIG and MUX. It runs from 3.7 V to 5.2 V, but its signal lines are 3.3 V. With CONFIG left open it sends a 9-byte frame on TXD at 115200 baud (it starts with 0x59 0x59). With CONFIG wired to GND it becomes an I2C device at address 0x10 instead; it has no pull-ups of its own, so the bus needs them.

It suits parking sensors, drones that hold their height and robots that map a room. On a robot in the Arena it measures the real distance ahead.

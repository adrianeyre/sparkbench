<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **DRV2605** is a chip that makes a small vibration motor buzz in different ways. It has 123 effects built in, like clicks, buzzes and slow pulses.

It talks over I2C at address 0x5A. Join SDA and SCL to the board's I2C Pins, with pull-ups.

Pick effects by number, load them into its sequence, and send GO. The motor on M+ and M− plays them.

Use the Adafruit_DRV2605 library in C, or adafruit_drv2605 in Python.

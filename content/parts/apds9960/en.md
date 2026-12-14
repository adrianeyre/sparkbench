<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **APDS-9960** is three sensors in one small package. It tells how close something is (a proximity number from 0, far, to 255, very near), reads red, green, blue and clear light, and sees a hand sweep up, down, left or right. It talks to a board over I2C at address 0x39.

It sits on a small purple board with a dark oblong package that has two windows: one for an infrared LED and one for the sensors. Its INT pin goes low when something happens, such as a gesture or a hand coming close. It runs on 3.3 V only: 5 V on VCC damages it.

It suits touch-free switches, lamps you wave at, and phones that turn off the screen when held to your ear.

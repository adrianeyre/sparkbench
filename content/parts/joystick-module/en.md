<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **joystick module** is a thumb stick on a small board. Under the stick are two 10 kΩ potentiometers. One is for left and right, on VRx. The other is for down and up, on VRy.

When the stick is in the middle, each output is half the supply, so analogRead gives about 512. Push it all the way and the reading goes near 0 or near 1023.

Press the stick down to join SW to GND. SW has no pull-up, so use INPUT_PULLUP.

On the Bench, drag the stick during a Run. Let go and it springs back to the middle.

<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **MAX30102** shines red and infrared light into a fingertip and measures how much comes back. Each heartbeat pushes a little more blood into the finger, which soaks up a little more light, so the reading dips in time with your pulse.

It talks to a board over I2C at address 0x57 and keeps its readings in a queue of 32 samples. A program finds the heartbeat in the infrared readings, and compares red with infrared to estimate SpO₂, how much oxygen the blood carries.

It is used in pulse oximeters, heart-rate monitors and fitness gadgets. A simulated finger never replaces a real medical device.

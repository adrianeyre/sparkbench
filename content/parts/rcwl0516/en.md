<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **RCWL-0516** is a microwave radar motion sensor. It sends out a weak radio signal at about 3 GHz and listens for the tiny change in frequency a moving person causes. It sees through thin walls, plastic and wood, so it can be hidden inside a box.

It sits on a long green board with five pins: 3V3, GND, OUT, VIN and CDS. Power it from VIN with 4 to 28 V; the 3V3 pin gives out the board's own 3.3 V for a small load. OUT goes high, at 3.3 V, when it sees movement, and stays high for about 2 s after the movement stops. Pull CDS low to switch the sensing off, as a light sensor fitted there does in daylight.

It reaches about 7 m and cannot tell how far away the movement is. It suits hidden motion sensors, automatic lights and alarms.

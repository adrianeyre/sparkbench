<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **5-channel line sensor array** is a board with five reflective sensors in a row along its front edge, all looking down. Each one shines infrared light at the floor and measures how much comes back, so a robot can tell where a dark line is under it: to the left, in the middle or to the right.

Each channel has two outputs. Its analog output (A1 to A5) is a voltage that rises over a dark surface and falls over a light one. Its digital output (D1 to D5) comes from a comparator: it goes high over a dark line and low over a light floor, and the channel's small LED lights while it sees a light surface. The blue trimmer sets the sensitivity: turn it up and more surfaces count as dark. Power it from 3.3 V or 5 V; the outputs swing up to the supply.

It is used on line-following robots: read the five digital outputs to steer towards the line, or the analog outputs to find its middle more exactly.

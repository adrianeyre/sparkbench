<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **4-channel relay module** has four relays, each with its own input. It lets a board switch lamps, pumps and other loads.

Join VCC to 5 V, GND to GND and IN1 to IN4 to board Pins. The inputs are active low: set a Pin LOW and its relay clicks on. Its red LED lights too.

Each relay has three screw terminals. COM is joined to NC when the relay is off, and to NO when it is on.

The inputs go through opto-isolators. The JD-VCC jumper joins the relays' supply to VCC. Take it off and power JD-VCC from its own 5 V to keep the relays apart from the board.

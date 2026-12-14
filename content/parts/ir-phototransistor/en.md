<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

An **IR phototransistor** is a transistor switched by light instead of by a base Wire. Infrared light falling on it lets current flow from its collector to its emitter: the more light, the more current, until it is fully on. Its dark lens blocks most ordinary light, so it mostly sees infrared.

It looks like a 5 mm LED with two leads. The shorter lead, on the side with the flat, is the collector (C); the longer one is the emitter (E). Put a resistor from the supply to the collector and the emitter to ground: the collector's voltage then falls as the light grows. Read it with an analog pin, or let it switch a digital pin.

It is used to sense an IR LED's beam: in light gates, counters, remote control receivers and line sensors.

<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **556** is two 555 timers in one chip. Each half can make a pulse of a set length or flash on and off by itself.

It is a 14-pin chip with a notch or dot marking pin 1. The two timers share the power pins: pin 14 goes to the positive supply and pin 7 to ground. Each timer has its own trigger, threshold, discharge, control, reset and output pins, one set on each side.

Use it when you need two timers at once, such as a slow blink that switches a tone on and off, or two flashers running at different speeds.

<!-- Template. Words only: the Circuit is in max485-modbus-link.json. -->

## title

Two boards over RS-485

## summary

Two boards talk Modbus RTU over a twisted pair, each through a MAX485 module. The master writes a register that lights the slave’s LED and reads back the slave’s light level. Each module drives the pair only while its DE Pin is HIGH, and the 120 Ω terminators on both modules stop reflections.

## run

Press **Run** and open the **Serial monitor** for the master: the other board’s light level prints every second and its LED blinks. Move the light sensor’s **Light** to change the reading. Swap a module’s A and B wires and Run again: the master gets no answer.

<!-- Template. Words only: the Circuit is in pico-max485-modbus.json. -->

## title

Pico Modbus over RS-485 in Python

## summary

A Pico-style board is a Modbus RTU master with the umodbus MicroPython library, asking a second board (the slave at address 1, in C) for a register over RS-485. The Pico’s MAX485 runs at 3.3 V and the other at 5 V: on the pair only the difference between A and B counts. GP6 switches the driver on while the Pico sends.

## run

Press **Run** and open the **Serial monitor** for the master: the seconds counted on the slave print every second, and its own LED toggles.

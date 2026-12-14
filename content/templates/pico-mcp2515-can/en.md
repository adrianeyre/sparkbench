<!-- Template. Words only: the Circuit is in pico-mcp2515-can.json. -->

## title

Pico CAN bus in Python

## summary

A Pico-style board sends its dial’s reading in CAN frame 0x100 with the mcp2515 MicroPython driver; a second board (in C) sets an LED’s brightness from it. The Pico’s MCP2515 runs from the 5 V VBUS line; its SPI lines are fine at 3.3 V.

## run

Press **Run**, open the **Serial monitor** and turn the dial: the LED follows.

<!-- Template. Words only: the Circuit is in pi-pico-nrf24-radio-link.json. -->

## title

Pi to Pico over radio

## summary

A Pi-style board sends with pyrf24, the RF24 library's Python binding, and a Pico-style board receives with MicroPython's nrf24l01 driver: the Pi's button lights the Pico's LED.

## run

Press **Run** and wait for the Pi-style board to start up, then hold its button: the Pico's LED lights. The **Network monitor** lists the 4-byte messages. Change `radio.channel` on the Pi and the messages are lost.

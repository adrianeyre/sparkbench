<!-- Template. Words only: the Circuit is in pico-mhz19-co2.json. -->

## title

Pico MH-Z19 in Python

## summary

A Pico-style board asks an MH-Z19 for the CO₂ level on a UART with the mhz19 MicroPython driver and lights an LED above 1000 ppm.

## run

Press **Run** and open the **Serial monitor**. It preheats for a minute, reading 400 ppm. Then select the sensor and raise its **CO₂ level** above 1000 ppm: the LED comes on.

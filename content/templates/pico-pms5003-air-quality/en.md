<!-- Template. Words only: the Circuit is in pico-pms5003-air-quality.json. -->

## title

Pico PMS5003 in Python

## summary

A Pico-style board reads a PMS5003 on a UART with the pms5003 MicroPython driver and lights an LED above 35 µg/m³ of PM2.5.

## run

Press **Run** and open the **Serial monitor**. Select the sensor and raise its **PM2.5 (fine dust)** to 100: the readings climb as its fan settles (about 30 seconds), and the LED comes on.

<!-- Template. Words only: the Circuit is in pms5003-air-quality.json. -->

## title

PMS5003 particle counter

## summary

A Mega-style board reads the PMS5003’s message every second on Serial1 with the PMS library: PM1.0, PM2.5 and PM10. Above 35 µg/m³ of PM2.5 it lights an LED.

## run

Press **Run** and open the **Serial monitor**. Select the sensor and raise its **PM2.5 (fine dust)** to 100: the readings climb as its fan settles (about 30 seconds), and the LED comes on.

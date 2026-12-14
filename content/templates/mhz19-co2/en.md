<!-- Template. Words only: the Circuit is in mhz19-co2.json. -->

## title

MH-Z19 CO₂ meter

## summary

A Mega-style board asks an MH-Z19 for the CO₂ level on Serial1 with the MHZ19 library every 2 seconds. Above 1000 ppm it lights an LED: time to open a window.

## run

Press **Run** and open the **Serial monitor**. It preheats for a minute, reading 400 ppm. Then select the sensor and raise its **CO₂ level** above 1000 ppm: the LED comes on.

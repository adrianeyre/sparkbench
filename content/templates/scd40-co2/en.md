<!-- Template. Words only: the Circuit is in scd40-co2.json. -->

## title

SCD40 CO₂ monitor

## summary

A board starts an SCD40’s periodic measurement with the SensirionI2CScd4x library and reads CO₂, temperature and humidity every 5 seconds. Above 1000 ppm it lights an LED.

## run

Press **Run** and open the **Serial monitor**: a reading every 5 seconds. Select the sensor and raise its **CO₂ level** above 1000 ppm: the LED comes on at the next reading.

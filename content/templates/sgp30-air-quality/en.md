<!-- Template. Words only: the Circuit is in sgp30-air-quality.json. -->

## title

SGP30 air quality

## summary

A board reads eCO₂ and TVOC from an SGP30 every second. After its 15 s warm-up, a red LED says the air is stuffy and a green one that it is fresh.

## run

Press **Run** and open the **Serial monitor**. It reads 400 ppm while it warms up. Then select the air sensor and raise its **eCO₂** above 1000 ppm: the red LED comes on.

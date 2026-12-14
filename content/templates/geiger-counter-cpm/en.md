<!-- Template. Words only: the Circuit is in geiger-counter-cpm.json. -->

## title

Geiger counter

## summary

A board counts a Geiger counter’s clicks on an interrupt for ten seconds at a time, turns them into counts per minute and microsieverts an hour, and lights a warning LED far above the background.

## run

Press **Run** and open the **Serial monitor**: every ten seconds a reading prints. Select the counter and raise its **Radiation level** above 1 µSv/h: the LED lights.

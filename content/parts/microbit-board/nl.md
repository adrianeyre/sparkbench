<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Een **micro:bit-achtig board** is een board van 3,3 V, gemaakt om mee te leren. Aan de voorkant zitten 25 rode leds in een raster van 5 × 5 en twee knoppen, A en B. Binnenin zitten een versnellingsmeter, die kantelen en schudden voelt, een kompas en een temperatuursensor. Tijdens het draaien stel je de kanteling, het schudden, de kompasrichting en de temperatuur in bij **Sensoren en knoppen**.

Zijn pinnen zijn gouden vlakjes langs de onderrand. De grote ringen, 0, 1, 2, 3V en GND, zijn het makkelijkst om aan te sluiten; de kleine vlakjes zijn de andere pinnen. Het staat op de werkbank naast het breadboard. Houd 5 V weg van zijn pinnen.

Je programmeert het in MicroPython: begin met `from microbit import *`, en dan `display.show(Image.HEART)`, `button_a.is_pressed()` of `accelerometer.get_x()`.

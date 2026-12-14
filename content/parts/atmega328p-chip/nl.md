<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **ATmega328P** is de microcontroller van een Arduino Uno, los in een chip met 28 pinnen. Hij draait dezelfde programma's, in C of Python, met dezelfde pinnummers D0 tot D13 en A0 tot A5.

Op een breadboard moet je hem geven wat het board van de Uno hem geeft: 5 V op VCC (pin 7) en AVCC (pin 20), GND op pin 8 en 22, en een pull-up van 10 kΩ van RESET (pin 1) naar 5 V.

Zijn instelling **Klok** is **Intern 8 MHz**, waarvoor niets anders nodig is, of **Extern kristal**: dan heeft hij een kristal van 16 MHz nodig tussen XTAL1 en XTAL2 (pin 9 en 10), met een condensator van 22 pF van elk ervan naar GND.

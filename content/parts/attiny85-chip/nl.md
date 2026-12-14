<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **ATtiny85** is een piepkleine microcontroller in een chip met 8 pinnen. Hij heeft vijf I/O-pinnen, genummerd 0 tot 4, en draait programma's in C of Python op zijn eigen klok van 8 MHz.

Pin 0, 1 en 4 kunnen PWM, en pin 2, 3 en 4 kunnen analoge spanningen lezen. Hij heeft geen seriële poort, en hij praat I2C via zijn USI-hardware, met de bibliotheek **TinyWireM** in plaats van Wire.

Geef hem 5 V op VCC (pin 8) en GND op pin 4, en zijn programma start.

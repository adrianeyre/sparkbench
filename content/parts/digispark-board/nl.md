<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Een **Digispark-achtig board** is een piepklein board gebouwd rond de ATtiny85, een chip met acht pinnen. Het heeft geen USB-aansluiting: het uiteinde van het board heeft de vorm van een USB-stekker, dus het gaat direct in een computer.

Het heeft zes pinnen, P0 tot P5, en geen seriële poort. In plaats daarvan maakt de DigiKeyboard-bibliotheek er een **USB-toetsenbord** van: een programma kan tekst typen en toetsen indrukken op de computer. DigiKeyboard.delay wacht en houdt USB ondertussen in leven.

P3 en P4 dragen de USB-signalen; P3 heeft een pull-up van 1,5 kΩ, dus hij leest HIGH als er niets op aangesloten is. Zijn led zit op P1. Voed het via USB, of met 7–16 V op VIN.

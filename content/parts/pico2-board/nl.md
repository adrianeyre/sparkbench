<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Een **Pico 2-achtig board** is de snellere opvolger van het Pico-achtige board. Het heeft de RP2350-chip, dezelfde 40 pinnen in dezelfde volgorde en dezelfde 3,3 V-logica, dus een schakeling die voor de Pico is gebouwd, werkt hier ook. Zijn eigen led zit op GP25.

Het grote verschil is dat de meeste GPIO-pinnen 5 V verdragen: een signaal van 5 V van een sensor kan direct in een pin zonder hem pijn te doen. De analoge pinnen GP26, GP27 en GP28 kunnen dat niet, dus houd 5 V daar weg. Zijn uitgangen werken nog steeds op 3,3 V.

Gebruik het voor MicroPython- of C-projecten die meer snelheid nodig hebben, of die sensoren van 5 V lezen, zoals de echo van een ultrasone afstandssensor.

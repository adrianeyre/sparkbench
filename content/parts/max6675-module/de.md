<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **MAX6675** liest ein **Thermoelement vom Typ K**: zwei verschiedene Metalle, an der Spitze zusammengeschweißt, die eine winzige Spannung erzeugen, etwa 41 µV pro Grad. Der Chip verstärkt sie, gleicht die Temperatur seiner eigenen Anschlüsse aus und macht daraus eine Zahl von **0 bis 1023,75 °C** in Viertelgraden.

Er sendet nur, über SPI: Die Platine zieht **CS** auf LOW und taktet mit **SCK** 16 Bit aus **SO** heraus. Bit 2 ist gesetzt, wenn das Thermoelement offen, abgezogen oder kaputt ist, und die Bibliothek liest dann NaN. Alle 0,22 s ist ein neuer Messwert bereit.

Thermoelemente messen dort, wo andere Sensoren schmelzen: in Öfen, Brennöfen, Räucheröfen, an Lötkolben und an Düsen von 3D-Druckern.

<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **MCP4131** ist ein digitales Potentiometer. Er hat eine Widerstandsbahn von P0A nach P0B und einen Schleifer, P0W, der darauf entlanggleitet, genau wie bei einem Drehknopf. Ein Board bewegt den Schleifer über SPI statt einer Hand. Es gibt 129 Stellungen: 0 setzt den Schleifer an P0B und 128 an P0A, und er startet in der Mitte. Die ganze Bahn hat 5 kΩ, 10 kΩ, 50 kΩ oder 100 kΩ, gewählt über die Einstellung **Widerstand** des Bauteils.

Er ist ein Chip mit 8 Pins. CS, SCK und SDI/SDO sind seine SPI-Pins, und VSS und VDD versorgen ihn mit 1,8 V bis 5,5 V. Um den Schleifer zu setzen, ziehe CS auf LOW und sende zwei Bytes: 0x00, dann die Stellung. Ein einzelnes Byte 0x04 bewegt ihn einen Schritt nach oben und 0x08 einen Schritt nach unten. Die Enden der Bahn müssen zwischen VSS und VDD bleiben.

Nutze ihn dort, wo ein Programm den Knopf drehen soll: für eine Lautstärkeregelung, den Kontrast eines Bildschirms oder die Verstärkung eines Verstärkers.

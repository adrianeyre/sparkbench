<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Dieses Display steckte in alten **Nokia**-Handys. Es ist ein graues LCD mit 84 mal 48 Pixeln auf einer roten Platine mit grüner oder blauer Hintergrundbeleuchtung.

Es spricht über SPI, mit CE zur Auswahl, DC für Befehle oder Daten und RST zum Neustart. Der Pin BL schaltet die Hintergrundbeleuchtung ein. Sein Chip, der PCD8544, läuft mit 3,3 V. Mehr als etwa 3,6 V an VCC können ihn beschädigen.

Es wird für stromsparende Grafik verwendet, die bei Tageslicht gut lesbar ist.

<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ein **TFT-Bildschirm** zeigt volle Farbe. Dieser hat 1,3 Zoll Diagonale, ist quadratisch und hat 240 mal 240 Pixel auf einem IPS-Panel, deshalb sieht er aus jedem Winkel scharf aus.

Er spricht über SPI an SCL (dem Takt) und SDA (den Daten). DC sagt Befehl oder Daten, und RES startet ihn neu. Dieses Modul hat **keinen CS-Pin**, also hört es immer zu: Es kann seine SPI-Drähte nicht mit einem anderen Gerät teilen. BLK schaltet die Hintergrundbeleuchtung aus, wenn er auf low gezogen wird; bleibt er offen, bleibt sie an.

Jeder Pixel ist eine 16-Bit-Farbe im Format RGB565. IPS-Panels brauchen den Befehl „invert“, um echte Farben zu zeigen, und den schickt die Bibliothek für dich.

Er wird für helle Anzeigen, Uhren-Zifferblätter und Bilder verwendet.

<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ein **Grafik-LCD** zeigt 128 mal 64 dunkle Pixel auf einem hellen, beleuchteten Feld. Sein ST7920-Controller kann über acht parallele Datenleitungen sprechen oder seriell über nur drei.

Für den seriellen Modus legst du **PSB** auf 0 V. Dann wird **RS** zur Chip-Auswahl (high zum Zuhören), **R/W** trägt die Daten, und **E** ist der Takt. Bleibt PSB offen, hält der Pull-up-Widerstand der Platine den Bildschirm im parallelen Modus, und er beachtet die seriellen Leitungen nicht.

Versorge ihn mit 5 V an VDD und VSS, und schalte die Hintergrundbeleuchtung über BLA (+) und BLK (−) ein. Die Bibliothek U8g2 zeichnet in ein Bild im Speicher und schickt es dann auf einmal.

Er wird für Menüs, Diagramme und große, gut lesbare Schrift benutzt.

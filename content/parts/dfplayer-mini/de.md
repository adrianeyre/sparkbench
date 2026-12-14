<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **DFPlayer Mini** ist ein winziger MP3-Player. Er spielt nummerierte Titel von einer microSD-Karte und hat einen 3-W-Verstärker an Bord, sodass ein kleiner Lautsprecher direkt an SPK_1 und SPK_2 angeschlossen wird. Eine Platine steuert ihn seriell mit 9600 Baud über 10 Byte lange Befehle wie „Titel 3 abspielen“ oder „Lautstärke 20“. Der Player antwortet, zum Beispiel wenn ein Titel zu Ende ist. BUSY ist LOW, solange ein Titel spielt.

Hier enthält die Karte die Melodien der App als Titel 1, 2, 3 und so weiter, und sie werden als Rechtecktöne über den Lautsprecher gespielt. Entferne in seinen Einstellungen das Häkchen bei **microSD-Karte eingesteckt**, um zu sehen, was ein Programm tut, wenn die Karte fehlt. IO_1 und IO_2 springen zum vorigen und zum nächsten Titel, wenn du sie kurz mit GND verbindest.

Er läuft mit 3,2 V bis 5 V. Bei einer 5-V-Platine setze einen 1-kΩ-Widerstand in die Leitung vom TX der Platine zum RX des Players. Ohne ihn kann der Player Störungen der Platine aufschnappen, die du als Rauschen hörst.

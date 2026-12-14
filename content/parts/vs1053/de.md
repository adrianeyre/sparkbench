<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **VS1053** ist ein MP3-Decoder auf einem Chip. Er nimmt die Bytes einer MP3-Datei (oder WAV, Ogg oder MIDI), verwandelt sie wieder in Musik und spielt sie über seine Kopfhörerbuchse ab, sodass das Board die Datei nur weiterreichen muss. Dieses Modul hat außerdem einen Steckplatz für eine **microSD-Karte**, also liegen die Dateien auf der Karte. Auf der Werkbank hält die Karte vier Titel, track001.mp3 bis track004.mp3: ein Ding-Dong, eine gesprochene Nachricht, das Westminster-Glockenspiel und eine Melodie.

Er spricht über SPI mit einem Board, mit drei Pins zur Chipauswahl: **XCS** für seine Befehlsregister (Lautstärke, Modus, Status), **XDCS** für die Musikdaten und **SDCS** für die Karte. **DREQ** geht auf HIGH, wenn er für mehr Daten bereit ist, und **XRST** auf LOW setzt ihn zurück. Die Stiftleiste hat VCC, GND, SCK, MISO, MOSI, XCS, XDCS, SDCS, DREQ und XRST, und er läuft mit 3,3 bis 5 V.

Er passt zu Musikplayern, sprechenden Türklingeln und Soundeffekten. Ein Programm benutzt in C die Bibliothek **Adafruit_VS1053** oder in MicroPython den Treiber **vs1053_syn**: starte ihn, stelle die Lautstärke ein und spiele eine Datei über ihren Namen ab.

<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **VS1053** is een MP3-decoder op een chip. Hij neemt de bytes van een MP3-bestand (of WAV, Ogg of MIDI), maakt er weer muziek van en speelt die af op zijn koptelefoonaansluiting, dus het board hoeft het bestand alleen door te geven. Deze module heeft ook een sleuf voor een **microSD-kaart**, dus de bestanden staan op de kaart. Op de werkbank staan er vier nummers op de kaart, track001.mp3 tot track004.mp3: een ding-dong, een gesproken bericht, de Westminster-klokken en een deuntje.

Hij praat met een board via SPI, met drie chipselectiepinnen: **XCS** voor zijn opdrachtregisters (volume, modus, status), **XDCS** voor de muziekdata en **SDCS** voor de kaart. **DREQ** wordt HIGH als hij klaar is voor meer data, en **XRST** LOW reset hem. De header is VCC, GND, SCK, MISO, MOSI, XCS, XDCS, SDCS, DREQ en XRST, en hij werkt op 3,3 tot 5 V.

Hij past bij muziekspelers, pratende deurbellen en geluidseffecten. Een programma gebruikt de **Adafruit_VS1053**-bibliotheek in C of de **vs1053_syn**-driver in MicroPython: start hem, zet het volume en speel een bestand af met zijn naam.

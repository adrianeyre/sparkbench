<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **VS1053** è un decodificatore MP3 su un chip. Prende i byte di un file MP3 (o WAV, Ogg o MIDI), li ritrasforma in musica e la suona dalla sua presa per le cuffie, così la scheda deve solo passargli il file. Questo modulo ha anche uno slot per **scheda microSD**, così i file stanno sulla scheda. Sul banco la scheda contiene quattro tracce, da track001.mp3 a track004.mp3: un din-don, un messaggio parlato, i rintocchi di Westminster e una melodia.

Comunica con una scheda via SPI, con tre pin di selezione del chip: **XCS** per i suoi registri di comando (volume, modalità, stato), **XDCS** per i dati musicali e **SDCS** per la scheda di memoria. **DREQ** va a HIGH quando è pronto per altri dati, e **XRST** a LOW lo resetta. Il connettore ha VCC, GND, SCK, MISO, MOSI, XCS, XDCS, SDCS, DREQ e XRST, e funziona da 3,3 a 5 V.

Va bene per lettori musicali, campanelli parlanti ed effetti sonori. Un programma usa la libreria **Adafruit_VS1053** in C o il driver **vs1053_syn** in MicroPython: lo avvia, imposta il volume e suona un file con il suo nome.

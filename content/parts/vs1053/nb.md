<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**VS1053** er en MP3-dekoder på en brikke. Den tar bytene fra en MP3-fil (eller WAV, Ogg eller MIDI), gjør dem om til musikk igjen og spiller den i hodetelefonkontakten, så kortet bare trenger å sende fila videre. Denne modulen har også en plass for **microSD-kort**, så filene ligger på kortet. På benken har kortet fire spor, track001.mp3 til track004.mp3: en ding-dong, en talt beskjed, Westminster-klokkene og en melodi.

Den snakker med et kort over SPI, med tre brikkevalgpinner: **XCS** for kommandoregistrene (volum, modus, status), **XDCS** for musikkdataene og **SDCS** for minnekortet. **DREQ** går HIGH når den er klar for mer data, og **XRST** LOW tilbakestiller den. Pinnerekken er VCC, GND, SCK, MISO, MOSI, XCS, XDCS, SDCS, DREQ og XRST, og den går på 3,3 til 5 V.

Den passer til musikkspillere, snakkende dørklokker og lydeffekter. Et Program bruker biblioteket **Adafruit_VS1053** i C eller driveren **vs1053_syn** i MicroPython: start den, still inn volumet og spill en fil etter navnet.

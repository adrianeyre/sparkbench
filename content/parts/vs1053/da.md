<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**VS1053** er en MP3-dekoder på en chip. Den tager bytene fra en MP3-fil (eller WAV, Ogg eller MIDI), gør dem til musik igen og spiller dem i sit hovedtelefonstik, så boardet kun skal sende filen videre. Dette modul har også en plads til **microSD-kort**, så filerne ligger på kortet. På Værkbænken har kortet fire numre, track001.mp3 til track004.mp3: en ding-dong, en talt besked, Westminster-klokkespillet og en melodi.

Den taler med et board over SPI med tre chip select-ben: **XCS** til dens kommandoregistre (lydstyrke, tilstand, status), **XDCS** til musikdataene og **SDCS** til kortet. **DREQ** går HIGH, når den er klar til flere data, og **XRST** LOW nulstiller den. Listen er VCC, GND, SCK, MISO, MOSI, XCS, XDCS, SDCS, DREQ og XRST, og den kører på 3,3 til 5 V.

Den passer til musikafspillere, talende dørklokker og lydeffekter. Et program bruger biblioteket **Adafruit_VS1053** i C eller driveren **vs1053_syn** i MicroPython: start den, indstil lydstyrken, og afspil en fil ved dens navn.

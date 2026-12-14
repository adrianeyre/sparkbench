<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**VS1053** är en MP3-avkodare på ett chip. Den tar byten i en MP3-fil (eller WAV, Ogg eller MIDI), gör om dem till musik igen och spelar dem i sitt hörlursuttag, så att kortet bara behöver skicka vidare filen. Den här modulen har också en plats för **microSD-kort**, så filerna ligger på minneskortet. På Arbetsbänken har minneskortet fyra spår, track001.mp3 till track004.mp3: ett ding-dong, ett talat meddelande, Westminsterklockorna och en melodi.

Den pratar med ett kort via SPI, med tre chipvalsstift: **XCS** för dess kommandoregister (volym, läge, status), **XDCS** för musikdatan och **SDCS** för minneskortet. **DREQ** går HÖG när den är redo för mer data, och **XRST** LÅG återställer den. Kontaktlisten är VCC, GND, SCK, MISO, MOSI, XCS, XDCS, SDCS, DREQ och XRST, och den går på 3,3 till 5 V.

Den passar för musikspelare, pratande dörrklockor och ljudeffekter. Ett Program använder biblioteket **Adafruit_VS1053** i C eller drivrutinen **vs1053_syn** i MicroPython: starta den, ställ in volymen och spela en fil via dess namn.

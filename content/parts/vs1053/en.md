<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **VS1053** is an MP3 decoder on a chip. It takes the bytes of an MP3 (or WAV, Ogg or MIDI) file, turns them back into music and plays them on its headphone socket, so the board only has to pass the file along. This module also has a **microSD card** slot, so the files live on the card. On the Bench the card holds four tracks, track001.mp3 to track004.mp3: a ding-dong, a spoken message, the Westminster chimes and a tune.

It talks to a board over SPI, with three chip-select pins: **XCS** for its command registers (volume, mode, status), **XDCS** for the music data, and **SDCS** for the card. **DREQ** goes HIGH when it is ready for more data, and **XRST** LOW resets it. The header is VCC, GND, SCK, MISO, MOSI, XCS, XDCS, SDCS, DREQ and XRST, and it runs on 3.3 to 5 V.

It suits music players, talking doorbells and sound effects. A Program uses the **Adafruit_VS1053** library in C or the **vs1053_syn** driver in MicroPython: begin it, set the volume, and play a file by its name.

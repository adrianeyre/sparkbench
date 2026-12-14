<!-- Mission 186. Words only: the circuit and checks are in mp3-jukebox.json. -->

## title

An MP3 jukebox

## summary

Play music files. A VS1053 decodes MP3 tracks from its microSD card, and the board picks the tracks over SPI.

## complete

Your jukebox plays all three tracks. The VS1053 does the hard work of decoding; the board only sends it the file, a little at a time, whenever DREQ says it is ready for more.

## step:add-decoder

The board’s Program plays three tracks on a **VS1053**. Select the board to read it.

Add the **VS1053** board. Power it: **VCC** to **5V** and **GND** to **GND**. Then SPI: **SCK** to **D13**, **MOSI** to **D11** and **MISO** to **D12**. Then its control Pins: **XCS** to **D10**, **XDCS** to **D8**, **DREQ** to **D3** and **XRST** to **D9**. Press **Run**: the board finds the chip, but not the card.

## step:add-card-select

The microSD card has its own chip select. Add a **Wire** from **SDCS** to **D4** and **Run** again: the tracks play one after another.

## hint:needs-decoder

Drag a **VS1053** from the **Parts** drawer (it is with the sound parts).

## hint:decoder-not-powered

Wire **VCC** to **5V** and **GND** to **GND**.

## hint:decoder-not-on-spi

Three SPI wires: **SCK** to **D13**, **MOSI** to **D11** and **MISO** to **D12**. MOSI is data out of the board, so it goes to the module’s MOSI.

## hint:controls-not-wired

**XCS** (commands) to **D10**, **XDCS** (sound data) to **D8**, **DREQ** to **D3** and **XRST** to **D9**.

## hint:not-found

The board can’t talk to the VS1053. Check the three SPI wires and **XCS**: a swapped MOSI and MISO loses every answer.

## hint:card-not-wired

The microSD card has its own chip select: wire **SDCS** to **D4**, or the board can’t find the files.

## hint:not-playing

Wait 3 seconds: the first track must end before track 2 starts. If it says “No card”, check **SDCS** on **D4**.

## deeper:what-mp3-is

An MP3 file keeps only the parts of a sound people can hear well, so it is about ten times smaller. Turning it back into sound takes lots of maths: the VS1053 has a chip just for that.

## deeper:two-chip-selects

The VS1053 listens on two chip selects: **XCS** for commands, like the volume, and **XDCS** for the music itself. The card has a third, so three devices share one set of SPI wires.

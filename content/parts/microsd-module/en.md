<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **microSD card module** holds a microSD card so a board can save files on it, such as a log of readings every few seconds. The board talks to the card over SPI: SCK, MOSI, MISO and CS. Files you write show in the **SD card** panel while the Run goes on, where you can read them or download them.

It sits on a small blue board with a six-pin header: GND, VCC, MISO, MOSI, SCK and CS. A card needs 3.3 V, so the board has a regulator and a level shifter. Give VCC 5 V: on 3.3 V the regulator can't keep up and the card stays silent. The input pins take 5 V signals, and MISO answers at 3.3 V, which 5 V boards still read as high.

The card here is pretend: it holds a FAT-like filesystem that lives in the Run. Press **Reset** and the card is empty again. Taking the card out or cutting the power keeps its files. A card is written in blocks of 512 bytes, so text reaches it when the file is flushed or closed.

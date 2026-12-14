<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **RDM6300** reads **125 kHz** EM4100 tags, the older kind of card and key fob used for doors and time clocks. It doesn't need a library to start it: when a tag comes near its flat antenna coil, it sends the tag's ID out of **TX** at **9600 baud**, again and again while the tag stays.

Each message is 14 bytes: **0x02** to start, **10 hex characters** (a version byte and the 4-byte ID), **2 hex characters** of checksum (all five bytes XORed together), and **0x03** to end. Join its TX to the board's RX; its RX isn't used.

It runs on **5 V** only. Its tags are not the same as 13.56 MHz MIFARE cards: an RC522 or PN532 can't read them, and it can't read theirs. Use the **Tag held to the reader** Stimulus to choose a tag. It suits door entry, time clocks and pet feeders that know each tag.

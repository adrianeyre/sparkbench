<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **RC522 RFID reader** reads cards and key fobs held a few centimetres away, by radio at 13.56 MHz. The copper loop round the board is its antenna. Each card has a unique ID, its UID, which a board reads over SPI to tell one card from another.

The cards are MIFARE Classic 1K: as well as the UID, each holds 1 KB of memory in 64 blocks of 16 bytes. A Program can read and write the blocks once it has given the right key, so a card can carry a name, a balance or a count. Block 0 holds the UID and can't be changed.

In the simulator the **Tag at the reader** Stimulus holds the card, the key fob or an unknown card to the reader, or none. Each has its own UID, and what a Program writes to a card stays on it for the rest of the Run.

It runs on 3.3 V only: 5 V on its 3.3V Pin damages it. Its SDA Pin is the SPI chip select.

It suits door locks, signing in and anything that opens for the right card.

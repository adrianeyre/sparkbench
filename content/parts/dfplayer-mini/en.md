<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **DFPlayer Mini** is a tiny MP3 player. It plays numbered tracks from a microSD card and has a 3 W amplifier on board, so a small speaker goes straight across SPK_1 and SPK_2. A board controls it over serial at 9600 baud, with 10-byte commands such as "play track 3" or "volume 20". The player answers, for example when a track finishes. BUSY is LOW while a track plays.

Here, the card holds the app's tunes as tracks 1, 2, 3 and so on, and they play as square-wave notes through the speaker. Untick **microSD card in** in its Settings to see what a Program does when the card is missing. IO_1 and IO_2 skip to the previous and next track when you briefly connect them to GND.

It runs on 3.2 V to 5 V. With a 5 V board, put a 1 kΩ resistor in the line from the board's TX to the player's RX. Without it the player can pick up noise from the board, which you hear as hiss.

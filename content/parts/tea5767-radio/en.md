<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **TEA5767 module** is an **FM radio** a board tunes over **I2C**, at address **0x60**. To tune it, the Program writes **5 bytes** holding the frequency (as a PLL number) and settings such as mute and mono; there are no registers to point at. Reading 5 bytes back tells it whether it is tuned, the **signal level** (0–15) and whether the station is in **stereo**.

Here it hears a few pretend stations in the FM band, 87.5–108 MHz. Tune near one and the level jumps up; between stations there is only weak noise. A search finds the next station on its own.

It runs on **3.3 V or 5 V**, with its headphone amplifier and aerial socket on the board. It suits desk radios and receivers with a display and buttons to tune.

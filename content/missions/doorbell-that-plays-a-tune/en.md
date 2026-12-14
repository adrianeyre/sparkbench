<!-- Mission 151. Words only: the circuit and checks are in doorbell-that-plays-a-tune.json. -->

## title

Doorbell that plays a tune

## summary

A plain buzzer is boring. Build a doorbell that plays a real ding-dong from a memory card when someone presses the button.

## complete

Your doorbell plays a tune. The board sends the player a short serial command, “play track 6”. The player reads the track from its card and drives the speaker by itself, so the board is free again at once.

## step:add-player

The board’s Program talks to the player through **SoftwareSerial** on D10 and D11. Select the board to read it.

Add the **DFPlayer Mini**. Wire **VCC** to the board’s **5V** and **GND** to −. Its **TX** goes to **D10**. Its **RX** goes to the free end of the 1 kΩ resistor. Press **Run**: the Serial monitor says “Press the doorbell”.

## step:add-speaker

Now give it a voice. Wire the speaker across **SPK_1** and **SPK_2**. Press the button while it runs: the Serial monitor says “Ding dong!”. Turn on sound to hear it.

## hint:needs-player

Drag a **DFPlayer Mini** from the **Parts** drawer onto the breadboard.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:player-not-powered

Wire the player’s **VCC** to the board’s **5V** pin and its **GND** to −.

## hint:player-serial-not-wired

Cross the serial lines: the player’s **TX** to **D10**, and its **RX** to the resistor that comes from **D11**.

## hint:player-not-answering

The board can’t find the player. Check its four Wires, then press **Run** again and wait a second.

## hint:speaker-not-wired

Wire one speaker leg to **SPK_1** and the other to **SPK_2**.

## hint:no-ding-dong

Press **Run**, wait for “Press the doorbell”, then press the button.

## deeper:why-the-resistor

The board talks at 5 V, but the player works at 3.3 V inside. The 1 kΩ resistor limits the current into its RX pin and stops hiss getting into the speaker.

## deeper:serial-commands

Each command is 10 bytes. It starts with 0x7E, then holds the command number, two bytes of value and a checksum, and ends with 0xEF. “Play track 6” is command 0x03 with the value 6.

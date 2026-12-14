<!-- Mission 198. Words only: the circuit and checks are in fingerprint-door.json. -->

## title

Fingerprint door lock

## summary

Make a door that opens for the right finger. Wire an optical fingerprint reader to the board, then try a finger it knows.

## complete

The door opens for a finger it knows. The reader stores a pattern of each enrolled finger, not a photo. The board only asks: did you find a match, and which one?

## step:add-reader

The board has a **C** Program, a lock **servo** on D9 and a green LED on D7. Select the board to read the Program.

Add the **optical fingerprint reader**. Wire **V+** to **5V** and **GND** to **GND**. Its **TX** sends to the board, so it goes to **D2**. Its **RX** listens, so it goes to **D3**. Press **Run** and open the **Serial monitor**.

## step:open-the-door

Select the reader and set **Finger on the glass** to **Finger A**. The door unlocks for three seconds.

## tip:open-the-door

Select the reader and set **Finger on the glass** to **Finger A**.

## hint:needs-reader

Drag an **Optical fingerprint reader** from the **Parts** drawer.

## hint:reader-not-powered

Wire the reader’s **V+** to **5V** and **GND** to **GND**.

## hint:reader-not-wired

Cross the serial wires: the reader’s **TX** to **D2** and its **RX** to **D3**. Each one’s TX talks to the other’s RX.

## hint:no-reader

The board can’t find the reader. Check that TX and RX are not swapped, then press **Run** again.

## hint:door-locked

Select the reader and set **Finger on the glass** to **Finger A** or **Finger B**. **Finger C** is not enrolled.

## deeper:enrol

To enrol a finger, the reader takes two pictures of it, turns each into a pattern of ridge ends and splits, and checks they agree. Then it stores the pattern at a number from 1 to 127.

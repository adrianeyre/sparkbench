<!-- Mission 296. Words only: the circuit and checks are in a-four-digit-stopwatch.json. -->

## title

A four-digit stopwatch

## summary

Count minutes and seconds on a four-digit display, with its colon in the middle. It has only two signal wires.

## complete

The stopwatch counts. The two wires look like I2C, but they are not: the TM1637 chip has its own simple signal, so any two Pins on the board will do.

## step:add-display

The board has a **C** Program that counts the seconds since it started. Select the board to read it.

Add the **TM1637 4-digit display**. Wire **GND** to **GND**, **VCC** to **5V**, **CLK** to **D2** and **DIO** to **D3**.

## step:run-it

Press **Run**. The digits count up, with a colon between the minutes and the seconds.

## tip:run-it

Press **Run** and watch the digits.

## hint:needs-display

Drag a **TM1637 4-digit display** from the **Parts** drawer.

## hint:display-not-wired

The display needs four wires: **GND** to **GND**, **VCC** to **5V**, **CLK** to **D2** and **DIO** to **D3**.

## hint:display-dark

The display is dark. Check that **CLK** and **DIO** are not swapped, then press **Run**.

## deeper:segments

Each digit is seven segments, plus a dot. The chip keeps all the segments lit for you, one digit at a time, very fast. The board only sends a number now and then. The colon is just one more segment, switched on by a bit in the number.

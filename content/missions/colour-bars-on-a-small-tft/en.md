<!-- Mission 295. Words only: the circuit and checks are in colour-bars-on-a-small-tft.json. -->

## title

Colour bars on a small TFT

## summary

The 1.8 inch TFT shows colour. Wire it up and draw three bars: red, green and blue.

## complete

Three bars of colour. Every dot gets 16 bits: five for red, six for green and five for blue. Any small TFT on this wiring does the same job, and only the Program’s library changes.

## step:add-power

The board has a **C** Program that draws the bars. Select the board to read it.

Add the **1.8" TFT**. Any TFT from the **Parts** drawer shares these Pins, but use this one. Wire **GND** to **GND**. Wire **VCC** and **LED** (the backlight) to **5V**. Then the five signal wires. **SCK** goes to **D13** and **MOSI** to **D11**. **CS** goes to **D10**, **DC** to **D9** and **RESET** to **D8**.

## step:run-it

Press **Run**. Three bars of colour appear: red, green and blue.

## tip:run-it

Press **Run** and watch the TFT.

## hint:needs-tft

Drag a **1.8" TFT** from the **Parts** drawer.

## hint:tft-not-powered

The TFT needs **GND** on **GND**, and **VCC** and **LED** both on **5V**.

## hint:tft-not-wired

Check the five signal wires: **SCK** to **D13**, **MOSI** to **D11**, **CS** to **D10**, **DC** to **D9** and **RESET** to **D8**.

## hint:tft-blank

The screen shows no bars yet. Check that **SCK** and **MOSI** are not swapped, then press **Run**.

## deeper:rgb565

A colour dot is 16 bits: 5 for red, 6 for green and 5 for blue. Green gets the extra bit because our eyes are best at telling greens apart. That gives 65 536 colours.

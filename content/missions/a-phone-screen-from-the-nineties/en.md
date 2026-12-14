<!-- Mission 294. Words only: the circuit and checks are in a-phone-screen-from-the-nineties.json. -->

## title

A phone screen from the nineties

## summary

The Nokia 5110 screen is tiny, grey and very cheap. It runs at 3.3 V, so power it from the board’s 3.3 V Pin and show a title.

## complete

The old phone screen works. It has 84 dots across and 48 down, and only runs at 3.3 V. Its backlight Pin is an LED, so it shares the same 3.3 V.

## step:add-power

The board has a **C** Program that writes a title. Select the board to read it.

Add the **Nokia 5110** screen. Wire **GND** to **GND**. Wire **VCC** and **LIGHT** to the board’s **3V3** Pin, not **5V**. Then the five signal wires. **SCK** goes to **D13** and **MOSI** to **D11**. **CS** goes to **D4**, **DC** to **D5** and **RES** to **D3**.

## step:run-it

Press **Run**. The title appears, with a line under it.

## tip:run-it

Press **Run** and watch the screen.

## hint:needs-screen

Drag a **Nokia 5110** screen from the **Parts** drawer.

## hint:screen-not-powered

The screen needs **GND** on **GND**, and **VCC** and **LIGHT** both on **3V3**.

## hint:screen-not-wired

Check the five signal wires: **SCK** to **D13**, **MOSI** to **D11**, **CS** to **D4**, **DC** to **D5** and **RES** to **D3**.

## hint:screen-blank

The screen shows no title yet. It needs **3V3**, not **5V**, so check its power wires. Then press **Run**.

## deeper:voltage

The 5110 chip is made for 3.3 V. At 5 V it can be damaged. This board gives 5 V on its signal Pins too, which real builders fix with resistors that cut the signal down. The simulator is kinder than the real thing.

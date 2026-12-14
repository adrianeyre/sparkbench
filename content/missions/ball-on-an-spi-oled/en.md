<!-- Mission 293. Words only: the circuit and checks are in ball-on-an-spi-oled.json. -->

## title

A ball on the SPI OLED

## summary

This OLED has seven pins, not four. Wire it to the board’s SPI Pins and roll a ball across the screen.

## complete

The ball rolls. SPI uses a clock wire and a data wire, plus three more: one to choose the screen, one to say “this is a command or a dot”, and one to reset it. It is faster than I2C, but needs more wires.

## step:add-power

The board has a **C** Program that rolls a ball. Select the board to read it.

Add the **7-pin OLED (SPI)**. Wire **GND** to **GND** and **VCC** to **5V**. Then the five signal wires. **SCK** (the clock) goes to **D13** and **MOSI** (the data) to **D11**. **CS** goes to **D10**, **DC** to **D9** and **RES** to **D8**.

## step:run-it

Press **Run**. The ball rolls across the screen.

## tip:run-it

Press **Run** and watch the OLED.

## hint:needs-oled

Drag a **7-pin OLED (SPI)** from the **Parts** drawer.

## hint:oled-not-powered

The OLED needs **GND** on **GND** and **VCC** on **5V**.

## hint:oled-not-wired

Check the five signal wires: **SCK** to **D13**, **MOSI** to **D11**, **CS** to **D10**, **DC** to **D9** and **RES** to **D8**.

## hint:oled-blank

The screen shows nothing yet. Check that **SCK** and **MOSI** are not swapped, then press **Run**.

## deeper:spi

On SPI the board, the master, sends bits down MOSI, and one pulse on SCK says “read one now”. Chip select, CS, goes low to wake only this screen, so several parts can share SCK and MOSI.

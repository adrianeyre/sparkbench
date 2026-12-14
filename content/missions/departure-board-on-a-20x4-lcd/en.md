<!-- Mission 138. Words only: the circuit and checks are in departure-board-on-a-20x4-lcd.json. -->

## title

Departure board on a 20×4 LCD

## summary

A bus stop needs a board showing the next three buses. Two rows are not enough: use a 20×4 LCD, which has four rows of twenty characters.

## complete

The departure board is up. The 20×4 LCD is driven just like the 16×2: the Program only tells it which row and column to write to next.

## step:add-lcd

The board’s **Python** Program writes one bus on each row. Select the board to read it.

Add the **20×4 LCD (I2C)**. Wire **GND** to **GND**, **VCC** to **3V3**, **SDA** to **GP4** and **SCL** to **GP5**.

## step:run-it

Press **Run**. Four rows fill: a heading, then three buses. Change a time in the Program and run it again.

## tip:run-it

Press **Run** and watch the LCD.

## hint:needs-lcd

Drag a **20×4 LCD (I2C)** from the **Parts** drawer.

## hint:lcd-not-wired

The LCD needs four wires: **GND** to **GND**, **VCC** to **3V3**, **SDA** to **GP4** and **SCL** to **GP5**.

## hint:lcd-blank

The LCD shows no words yet. Check that **SDA** and **SCL** are not swapped, and that its **Address** Setting is 0x27, as the Program says.

## deeper:row-order

Inside the LCD, row 2 carries on from where row 0 ends, and row 3 from row 1. So text that runs past the end of row 0 shows up on row 2, not row 1. That’s why the Program moves to each row before writing it.

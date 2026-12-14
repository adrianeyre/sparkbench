<!-- Mission 292. Words only: the circuit and checks are in frame-on-the-big-oled.json. -->

## title

A frame on the big OLED

## summary

The 1.3 inch OLED looks like the small ones, but it has a different chip inside. Wire it up and draw a frame, a circle and a label.

## complete

The picture sits in the middle. The screen has an SH1106 chip, so the Program uses the SH1106 library. The older library would draw the same picture a little off to one side.

## step:add-oled

The board has a **C** Program that draws a frame and a circle. Select the board to read it.

Add the **1.3" OLED (SH1106)**. Wire **GND** to **GND**, **VCC** to **5V**, **SDA** to **A4** and **SCL** to **A5**.

## step:run-it

Press **Run**. The frame fits the screen, with the circle and the word **SH1106** in the middle.

## tip:run-it

Press **Run** and watch the OLED.

## hint:needs-oled

Drag a **1.3" OLED (SH1106)** from the **Parts** drawer.

## hint:oled-not-wired

The OLED needs four wires: **GND** to **GND**, **VCC** to **5V**, **SDA** to **A4** and **SCL** to **A5**.

## hint:oled-blank

The screen shows no label yet. Check that **SDA** and **SCL** are not swapped, then press **Run**.

## deeper:chips

The SSD1306 chip has 128 columns of memory. The SH1106 has 132, and the screen shows the middle 128. A Program for the wrong chip starts two columns too early, so the picture shifts. That is why the Program names its chip.

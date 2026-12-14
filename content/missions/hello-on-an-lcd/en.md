<!-- Mission 136. Words only: the circuit and checks are in hello-on-an-lcd.json. -->

## title

Hello on an LCD

## summary

A café wants a sign on its door. Wire a 16×2 LCD to the Pico-style board and make it say the café is open.

## complete

The sign is up. Two wires of I2C carry every letter, and the backpack on the LCD turns them into the dots of each character.

## step:add-lcd

The **Pico-style board** has a **Python** Program loaded. Select the board to read it.

Add the **16×2 LCD (I2C)**. Wire **GND** to **GND**, **VCC** to **3V3**, **SDA** to **GP4** and **SCL** to **GP5**.

## step:run-it

Press **Run**. The sign says the café is open. To try **C**, choose it for the board above the code: the C Program does the same.

## tip:run-it

Press **Run** and watch the LCD.

## hint:needs-lcd

Drag a **16×2 LCD (I2C)** from the **Parts** drawer.

## hint:lcd-not-wired

The LCD needs four wires: **GND** to **GND**, **VCC** to **3V3**, **SDA** to **GP4** and **SCL** to **GP5**.

## hint:lcd-blank

The LCD shows no words yet. Check that **SDA** and **SCL** are not swapped. If there is an error under the code, it names the line that failed.

## deeper:backpack

The bare LCD needs at least six wires. The small board on its back, the **backpack**, is an I2C port expander: it turns two wires into eight outputs. The Program never sets a dot itself. It sends a letter code, and the LCD draws that letter from its own font.

## deeper:three-volts

Many LCDs are made for 5 V. Here it runs from **3V3**, because the backpack pulls SDA and SCL up to its own supply. At 5 V it would pull the Pico’s Pins above 3.3 V, which they can’t take.

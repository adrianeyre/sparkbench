<!-- Mission 297. Words only: the circuit and checks are in letters-on-a-segment-display.json. -->

## title

Letters on a segment display

## summary

Seven segments can only draw a few letters. A 14-segment display can spell real words. Make it say COOL.

## complete

The display spells COOL. Fourteen segments per character is enough for the whole alphabet, and a small chip on the back, the HT16K33, takes the letters over I2C.

## step:add-display

The board has a **C** Program that writes four letters. Select the board to read it.

Add the **14-segment display**. Wire **GND** to **GND**, **VCC** to **5V**, **SDA** to **A4** and **SCL** to **A5**.

## step:run-it

Press **Run**. The display spells **COOL**. Change a letter in the Program and run it again.

## tip:run-it

Press **Run** and read the display.

## hint:needs-display

Drag a **14-segment display** from the **Parts** drawer.

## hint:display-not-wired

The display needs four wires: **GND** to **GND**, **VCC** to **5V**, **SDA** to **A4** and **SCL** to **A5**.

## hint:display-dark

The display is dark. Check that **SDA** and **SCL** are not swapped. The Program looks for it at address 0x70, so leave its **Address** Setting alone.

## deeper:address

On I2C each part has an address, like a house number. This display starts at 0x70, and its solder pads can move it up to 0x77. The Program has to ask for the right number, or nobody answers.

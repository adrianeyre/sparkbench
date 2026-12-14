<!-- Mission 291. Words only: the circuit and checks are in knob-meter-on-a-small-oled.json. -->

## title

Knob meter on a small OLED

## summary

A knob sets a number from 0 to 1023. Show it on a slim OLED that is only 32 dots tall, with a bar that fills to match.

## complete

The little screen follows the knob. Any OLED on this wiring would work: they all share four wires, power, ground, SCL and SDA, and the Program picks the screen size.

## step:add-oled

The board has a **C** Program, and a knob is already wired to **A0**. Select the board to read the Program.

Add a **128×32 OLED**. Any small OLED from the **Parts** drawer will do, but use this one. Wire **GND** to **GND**, **VCC** to **5V**, **SDA** to **A4** and **SCL** to **A5**.

## step:turn-it

Press **Run**. The number and the bar follow the knob. Turn the knob right up: the bar fills the screen.

## tip:turn-it

Press **Run**, then turn the knob up.

## hint:needs-oled

Drag a **128×32 OLED** from the **Parts** drawer.

## hint:oled-not-wired

The OLED needs four wires: **GND** to **GND**, **VCC** to **5V**, **SDA** to **A4** and **SCL** to **A5**.

## hint:oled-blank

The screen shows nothing yet. Check that **SDA** and **SCL** are not swapped, then press **Run**.

## deeper:sizes

The 128×32 OLED has 128 dots across and 32 down: half the height of the common 128×64 one. It uses the same chip and the same four wires. Only the Program changes: it says 32 instead of 64.

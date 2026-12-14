<!-- Mission 137. Words only: the circuit and checks are in bakery-queue-on-a-bare-lcd.json. -->

## title

Bakery queue sign on a bare LCD

## summary

A bakery wants a “Now serving” sign. This time the LCD has no backpack: wire its six signal lines yourself, and set its contrast with a knob.

## complete

The queue sign counts. Without a backpack, the board drives the LCD’s own lines: RS picks command or letter, E says “read now”, and four data lines carry each byte in two halves.

## step:add-lcd

The board’s **Python** Program uses **GpioLcd** to drive a bare LCD. Select the board to read it.

Add the **16×2 LCD** (the one with 16 pins). Power it: **VSS** to **GND**, **VDD** to **VBUS** (5 V), and **RW** to **GND**, so the LCD only listens. Then the six signal lines: **RS** to **GP6**, **E** to **GP7**, and **D4**–**D7** to **GP8**–**GP11**.

## step:add-contrast

Add a **10 kΩ potentiometer** for contrast: its ends to **VBUS** and **GND**, its middle pin to the LCD’s **V0**. Add a **220 Ω resistor** from **VBUS** to **A** (the backlight), and wire **K** to **GND**.

## step:run-it

Press **Run**. The sign says who is being served, with a heart the Program drew dot by dot, and the ticket number goes up each second. Turn the knob: too far one way and the letters fade away, too far the other and every cell is a dark block.

## tip:run-it

Press **Run** and watch the LCD. If it is blank, turn the contrast knob.

## hint:needs-lcd

Drag a **16×2 LCD** (the bare one, with 16 pins) from the **Parts** drawer.

## hint:lcd-not-powered

The LCD needs **VSS** on **GND**, **VDD** on **VBUS** and **RW** on **GND**.

## hint:lcd-not-wired

Check the six signal wires: **RS** to **GP6**, **E** to **GP7**, **D4** to **GP8**, **D5** to **GP9**, **D6** to **GP10** and **D7** to **GP11**.

## hint:no-contrast

The potentiometer’s middle pin goes to the LCD’s **V0**. Its ends go to **VBUS** and **GND**.

## hint:no-backlight

The backlight is an LED: **A** through a **220 Ω resistor** to **VBUS**, and **K** to **GND**.

## hint:lcd-blank

The LCD shows no words yet. Check that **E** and **RS** are not swapped, and turn the contrast knob. **Why isn’t it working?** can tell you more.

## deeper:four-bit

The LCD has eight data lines, D0–D7. In 4-bit mode it uses only D4–D7 and takes each byte in two halves, top half first. That saves four of the board’s Pins and is only a little slower.

## deeper:logic-levels

The LCD runs from 5 V, but the Pico’s Pins give only 3.3 V. That still counts as HIGH for the LCD’s inputs, so it works, as long as the LCD never drives a Pin back. Tying **RW** to GND keeps it listening.

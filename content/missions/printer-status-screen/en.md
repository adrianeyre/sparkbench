<!-- Mission 160. Words only: the circuit and checks are in printer-status-screen.json. -->

## title

3D printer status screen

## summary

Many 3D printers show their progress on a 128×64 ST7920 LCD. Wire one in its three-wire serial mode and show a print’s progress.

## complete

The printer’s progress grows. The ST7920 has a parallel mode too; holding **PSB** LOW picks serial mode, where **E** carries the clock, **R/W** the data and **RS** the chip select.

## step:add-lcd

The board has a **Python** Program loaded. Select the board to read it.

Add the **ST7920 graphic LCD**. Power it from 5 V: **VSS** to **GND**, **VDD** to **VBUS**. The backlight: **BLA** to **VBUS** and **BLK** to **GND**. Then the serial wires: **E** to **GP18** (clock), **R/W** to **GP19** (data) and **RS** to **GP17** (chip select). Last, wire **PSB** to **GND**: left alone it is pulled HIGH, and the LCD waits for parallel data instead.

## step:run-it

Press **Run**: the status screen shows the print’s progress.

## tip:run-it

Press **Run** and look at the LCD.

## hint:needs-lcd

Drag the **ST7920 graphic LCD** from the **Parts** drawer.

## hint:lcd-not-powered

Wire **VSS** to **GND** and **VDD** to **VBUS**.

## hint:no-backlight

Wire **BLA** to **VBUS** and **BLK** to **GND**.

## hint:lcd-not-wired

Wire **E** to **GP18**, **R/W** to **GP19** and **RS** to **GP17**.

## hint:psb-not-low

Wire **PSB** to **GND** to choose serial mode.

## hint:lcd-blank

Nothing shows. Is **PSB** on **GND**?

## deeper:serial-mode

In serial mode every byte goes as a sync byte, then its two halves. It is slower than parallel, but needs three wires instead of eleven.

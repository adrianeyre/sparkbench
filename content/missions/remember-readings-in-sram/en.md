<!-- Mission 164. Words only: the circuit and checks are in remember-readings-in-sram.json. -->

## title

Remember readings in an SRAM chip

## summary

An Uno-style board has 2 KB of memory. A 23LC1024 adds 128 KB more on SPI: save a knob reading in it, read it back and check that it matches.

## complete

The memory matches. The 23LC1024 holds 131,072 bytes: the board sends WRITE or READ, a 24-bit address, then the data. It forgets everything when its power goes off.

## step:add-knob

The board’s Program saves the reading on **A0** in a memory chip and reads it back. Select the board to read it.

Add a **potentiometer**: one end to **5V**, the other to **GND**, the wiper to **A0**.

## step:add-sram

Add the **23LC1024**. Power it: **VCC** (pin 8) to **5V**, **VSS** (pin 4) to **GND**, and **HOLD** (pin 7) to **5V** too, or the chip pauses and ignores the board. Wire SPI: **CS** (pin 1) to **D10**, **SO** (pin 2) to **D12**, **SI** (pin 5) to **D11** and **SCK** (pin 6) to **D13**. Press **Run**.

## hint:knob-not-on-a0

Wire the potentiometer’s middle pin (its wiper) to **A0**, and its two ends to **5V** and **GND**.

## hint:needs-sram

Drag a **23LC1024** from the **Parts** drawer (it is with the chips).

## hint:sram-not-powered

The 23LC1024 needs **VCC** (pin 8) on **5V** and **VSS** (pin 4) on **GND**.

## hint:hold-not-high

**HOLD** (pin 7) pauses the chip while it is LOW. Wire it to **5V** so the chip always listens.

## hint:sram-not-on-spi

Four SPI wires: **CS** (1) to **D10**, **SO** (2) to **D12**, **SI** (5) to **D11** and **SCK** (6) to **D13**. SO is data _out_ of the chip, so it goes to the board’s MISO.

## hint:memory-not-ok

Press **Run** and look for “Memory OK”. If it reads back 0, check **HOLD** and the four SPI wires.

## deeper:sram-vs-eeprom

**SRAM** (static RAM) is fast and wears out never, but forgets when the power goes. **EEPROM** and flash keep data with no power, but are slower to write and wear out after many writes.

## deeper:address-bytes

128 KB needs 17 address bits, so the chip takes three address bytes after each command. In its normal **sequential mode**, the address goes up by one after every byte, so one message can write or read a whole block.

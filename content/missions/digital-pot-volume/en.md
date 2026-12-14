<!-- Mission 163. Words only: the circuit and checks are in digital-pot-volume.json. -->

## title

Volume control with a digital pot

## summary

A potentiometer the board can turn: an MCP4131 sits between a tone and an earphone, and the board raises the volume one step at a time over SPI.

## complete

The tone gets louder in steps. The MCP4131 is a row of tiny resistors with switches between them: each SPI message closes a different switch, so the wiper moves with no knob at all.

## step:add-digital-pot

The board’s Program plays a tone on **D8** and moves an **MCP4131**’s wiper over SPI. Select the board to read it.

Add the **MCP4131**. Power it: **VDD** (pin 8) to **5V** and **VSS** (pin 4) to **GND**. Wire SPI: **CS** (pin 1) to **D10**, **SCK** (pin 2) to **D13** and **SDI** (pin 3) to **D11**. Then the track: **P0A** (pin 5) to **D8**, where the tone comes out, and **P0B** (pin 7) to **GND**.

## step:add-earphone

Add a **resistor** from the wiper, **P0W** (pin 6), and set it to **1 kΩ**. Add an **earphone** from the resistor to **GND**. Press **Run**: the Serial monitor counts the volume up to 128, and the tone gets louder.

## hint:needs-digital-pot

Drag an **MCP4131** from the **Parts** drawer (it is with the chips).

## hint:pot-not-powered

The MCP4131 needs **VDD** (pin 8) on **5V** and **VSS** (pin 4) on **GND**.

## hint:pot-not-on-spi

Three SPI wires: **CS** (1) to **D10**, **SCK** (2) to **D13** and **SDI** (3) to **D11**. The MCP4131 has one data Pin for both ways, so it takes the board’s MOSI.

## hint:track-not-wired

The track runs from **P0A** (pin 5) to **P0B** (pin 7): the tone from **D8** into P0A, and P0B to **GND**.

## hint:needs-earphone

Drag an **earphone** and a **resistor** from the **Parts** drawer: wiper → 1 kΩ → earphone → GND.

## hint:no-volume

Press **Run** and wait for “Volume 128” in the Serial monitor: the Program steps up every 0.3 seconds.

## hint:too-quiet

The earphone hears almost nothing. Check that the resistor joins the wiper (**P0W**, pin 6) to the earphone, and that the earphone’s other side is on **GND**.

## deeper:steps-not-turns

A knob slides smoothly; the MCP4131 jumps between **129 positions**. Two bytes over SPI pick one: the command (0x00 means “write the wiper”) and the position, 0 to 128.

## deeper:track-and-wiper

Like any potentiometer it is a divider: the wiper gives the part of the signal between P0A and P0B. At 0 it sits on P0B (ground: silent); at 128 it sits on P0A (the whole tone). The chip can only handle signals between its own GND and 5V.

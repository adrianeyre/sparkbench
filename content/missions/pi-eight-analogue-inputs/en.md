<!-- Mission 162. Words only: the circuit and checks are in pi-eight-analogue-inputs.json. -->

## title

Eight analogue inputs on a Pi-style board

## summary

The Pi-style computer has no analogue inputs at all. Give it eight with an MCP3008 on its SPI Pins, then read two knobs.

## complete

The Pi reads both knobs. The MCP3008 measures each voltage and sends it back over SPI as a 10-bit number, which gpiozero turns into a value from 0 to 1.

## step:add-adc

The **Pi-style computer** has a **Python** Program loaded that reads an **MCP3008**. Select the board to read it.

Add the **MCP3008**. Power it from the Pi: **VDD** (pin 16) and **VREF** (pin 15) to **3V3**, **AGND** (pin 14) and **DGND** (pin 9) to **GND**. Then the SPI Pins: **CLK** (pin 13) to **GPIO11**, **DIN** (pin 11) to **GPIO10**, **DOUT** (pin 12) to **GPIO9** and **CS** (pin 10) to **GPIO8**.

## step:add-left-knob

Add a **potentiometer**: one end to **3V3**, the other to **GND**, and its middle pin (the wiper) to **CH0** (pin 1). Press **Run**: after the Pi starts up, the Serial monitor shows CH0 at 50 %.

## step:add-right-knob

CH1 reads 0 % with nothing on it. Add a second **potentiometer** the same way, its wiper on **CH1** (pin 2), and **Run** again.

## hint:needs-adc

Drag an **MCP3008** from the **Parts** drawer (it is with the chips).

## hint:adc-not-powered

The MCP3008 needs **VDD** (16) and **VREF** (15) on **3V3**, and **AGND** (14) and **DGND** (9) on **GND**. Pin 1 is at the end with the notch.

## hint:adc-not-on-spi

Four SPI wires: **CLK** (13) to **GPIO11**, **DIN** (11) to **GPIO10**, **DOUT** (12) to **GPIO9** and **CS** (10) to **GPIO8**. DIN is data _into_ the chip, so it goes to the Pi’s MOSI.

## hint:knob-not-on-ch0

The potentiometer’s middle pin is its wiper: wire it to **CH0**, pin 1 of the MCP3008.

## hint:no-reading

No 50 % yet. Press **Run** and wait for the Pi to start up (about 2 seconds). If CH0 stays at 0 %, check the four SPI wires: a swapped DIN and DOUT loses every reading.

## hint:no-ch1-reading

Wire the second potentiometer’s wiper to **CH1** (pin 2), its ends to **3V3** and **GND**, then **Run** again.

## deeper:why-no-analogue

A Pi’s chip has only digital GPIO: each Pin is HIGH or LOW. An **ADC** (analogue-to-digital converter) measures a voltage and turns it into a number. The MCP3008 compares the input with **VREF** and gives 0 to 1023: here 1023 means 3.3 V.

## deeper:spi-message

Each reading is one short SPI conversation. The Pi takes **CS** LOW, sends a start bit and the channel number on **DIN**, and the chip answers with ten bits on **DOUT** while the Pi ticks **CLK**. Then CS goes HIGH again.

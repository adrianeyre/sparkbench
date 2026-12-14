<!-- Mission 165. Words only: the circuit and checks are in adc0804-voltmeter.json. -->

## title

An 8-bit voltmeter with the ADC0804

## summary

Older ADCs have no SPI: the ADC0804 puts all eight bits of its answer on eight Pins at once. Build a voltmeter with its WR, INTR and RD handshake.

## complete

The voltmeter works. WR starts a conversion, INTR says it is done, and RD asks the chip to drive its eight data Pins: a parallel interface, faster than SPI but hungry for Pins.

## step:add-adc

The board’s Program reads an **ADC0804**. Select the board to read it.

Add the **ADC0804**. Power it: **VCC** (pin 20) to **5V**; **A GND** (8), **D GND** (10), **CS** (1) and **VIN(−)** (7) to **GND**. The handshake: **RD** (2) to **D10**, **WR** (3) to **D11**, **INTR** (5) to **D12**. The data: **DB0** (18) to **DB7** (11) on **D2** to **D9**.

## step:add-knob

Add a **potentiometer**: one end to **5V**, the other to **GND**, the wiper to **VIN(+)** (pin 6). Press **Run**: with the knob halfway, the reading is about 128 of 255.

## hint:needs-adc0804

Drag an **ADC0804** from the **Parts** drawer (it is with the chips).

## hint:adc0804-not-powered

**VCC** (pin 20) goes to **5V**. **A GND** (8), **D GND** (10), **CS** (1) and **VIN(−)** (7) all go to **GND**: CS LOW keeps the chip selected.

## hint:handshake-not-wired

Three control wires: **RD** (2) to **D10**, **WR** (3) to **D11** and **INTR** (5) to **D12**.

## hint:data-not-wired

Eight data wires: **DB0** is pin 18 and goes to **D2**; **DB7** is pin 11 and goes to **D9**. The bits run backwards along the chip.

## hint:knob-not-on-vin

Wire the potentiometer’s wiper to **VIN(+)**, pin 6, and its ends to **5V** and **GND**.

## hint:no-reading

Press **Run**. If the Program never prints, INTR is not reaching **D12**. If the number looks wrong, check the order of the eight data wires.

## deeper:successive-approximation

Inside, the ADC0804 guesses: is the input above half of full scale? Above three quarters? Each answer fixes one bit, from the top bit down, so eight guesses give eight bits. That takes about 100 microseconds.

## deeper:parallel-vs-serial

Eight wires carry all eight bits at once, so a parallel ADC is quick to read but uses 11 of the board’s Pins. The MCP3008 sends its bits one after another on SPI: slower, but four Pins for eight channels.

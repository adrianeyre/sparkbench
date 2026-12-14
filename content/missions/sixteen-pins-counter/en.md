<!-- Mission 331. Words only: the circuit and checks are in sixteen-pins-counter.json. -->

## title

Sixteen more Pins: a counter

## summary

A scoreboard needs lots of lights. An MCP23017 adds sixteen Pins over I2C. Start with four LEDs that count in binary.

## complete

The LEDs count from 0 to 15. The MCP23017 has two ports of eight Pins, A and B. The Program writes the count to port A all at once, and reads the button on port B.

## step:add-expander

The LEDs, the button, the pull-up resistors and the board’s **C** Program are ready. Select the board to read it.

Add the **MCP23017**. Wire **VDD** to **5V** and **VSS** to **GND**. **SDA** goes to **A4** and **SCL** to **A5**. **A0**, **A1** and **A2** go to **GND**, for address 0x20. **RESET** goes to **5V**: while it is LOW, the chip does nothing.

## step:count

Press **Run** and open the **Serial monitor**. The LEDs count up twice a second, and the board prints each count. Wait for **Count: 3**: the first two LEDs are lit.

## tip:count

Press **Run** and wait two seconds.

## hint:needs-expander

Drag an **MCP23017** from the **Parts** drawer onto the breadboard.

## hint:expander-not-powered

Wire the chip’s **VDD** to **5V** and its **VSS** to **GND**.

## hint:bus-not-wired

Wire **SDA** to **A4** and **SCL** to **A5**.

## hint:address-not-set

Wire **A0**, **A1** and **A2** to **GND**. The Program looks for the chip at 0x20.

## hint:held-in-reset

Wire **RESET** to **5V**. While it is LOW, the chip stays switched off.

## hint:not-counting

The count hasn’t reached 3 yet. Press **Run** and wait. If it says “No MCP23017 found”, check SDA, SCL and RESET.

## deeper:two-ports

The MCP23017 has 16 Pins in two ports of eight: GPA0 to GPA7 and GPB0 to GPB7. A Program can set a whole port in one go, or one Pin at a time.

## deeper:own-pull-ups

Each Pin has its own pull-up inside the chip, turned on in the Program. That is why the button on GPB0 needs no resistor.

<!-- Mission 344. Words only: the circuit and checks are in can-module-self-test.json. -->

## title

CAN module self-test

## summary

Cars use CAN to let dozens of parts share two wires. Test an MCP2515 CAN module on its own in loopback mode, with an LED to say it worked.

## complete

The MCP2515 heard its own frame. In loopback mode the module keeps its frames inside, so you can test the wiring before a second node joins the bus.

## step:add-led

The board has a **Python** Program loaded. The **MCP2515 CAN bus module** is on SPI: **SCK** on **GP18**, **SI** on **GP19**, **SO** on **GP16** and **CS** on **GP17**.

Add an **LED** with a **470 Ω resistor** from **GP15** to **GND**. It lights when the test passes.

## step:run-it

Press **Run** and open the **Serial monitor**. The module sends a frame and gets it straight back, and the LED lights.

## tip:run-it

Press **Run** and open the **Serial monitor**.

## hint:needs-module

The **MCP2515 CAN bus module** should be on the Bench beside the board.

## hint:spi-not-wired

SI is the module’s data in (the board’s MOSI, **GP19**), SO its data out (MISO, **GP16**).

## hint:needs-led

Drag an **LED** and a **resistor** from the **Parts** drawer.

## hint:no-loopback

Nothing came back. Check the four SPI wires: with SI and SO swapped the module never hears the board.

## deeper:two-wires

CANH and CANL carry every frame as a difference, like RS-485. Every node checks each frame and acknowledges it, so a frame nobody hears is noticed at once.

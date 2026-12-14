<!-- Mission 330. Words only: the circuit and checks are in eight-more-pins-over-i2c.json. -->

## title

Eight more Pins over I2C

## summary

A control panel needs buttons and lights, but the board’s Pins are full. A PCF8574 adds eight more Pins using just the two I2C wires.

## complete

Each button lights the LED opposite it. The board and the PCF8574 talk over SDA and SCL. The board asks the chip at address 0x20 for its eight Pins, then sends new values back.

## step:add-expander

The buttons, the LEDs, the pull-up resistors and the board’s **C** Program are ready. Select the board to read it.

Add the **PCF8574**. Wire **VCC** to **5V** and **GND** to **GND**. **SDA** goes to **A4** and **SCL** to **A5**. **A0**, **A1** and **A2** go to **GND**, which sets its address to 0x20.

## step:press-a-button

Press **Run** and open the **Serial monitor**. Hold the first button: the LED opposite it lights, and the board prints **Buttons: 1110**. A pressed button reads 0.

## tip:press-a-button

Press **Run**, then hold the first button.

## hint:needs-expander

Drag a **PCF8574** from the **Parts** drawer onto the breadboard.

## hint:expander-not-powered

Wire the chip’s **VCC** to **5V** and its **GND** to **GND**.

## hint:bus-not-wired

Wire **SDA** to **A4** and **SCL** to **A5**.

## hint:address-not-set

Wire **A0**, **A1** and **A2** to **GND**. The Program looks for the chip at 0x20.

## hint:no-press-seen

The Serial monitor doesn’t show **Buttons: 1110** yet. Press **Run**, then hold the first button. If it says “No PCF8574 found”, check SDA and SCL.

## deeper:weak-high

A PCF8574 Pin set to 1 is only a weak pull-up, so a button can still pull it to 0. That is how the same Pins work as inputs and outputs. An LED from 5 V lights when its Pin goes to 0.

## deeper:addresses

A0, A1 and A2 give eight addresses, from 0x20 to 0x27. Up to eight PCF8574s can share the same two wires: 64 more Pins.

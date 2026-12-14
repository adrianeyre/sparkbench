<!-- Mission 342. Words only: the circuit and checks are in two-boards-over-rs485.json. -->

## title

Two boards over RS-485

## summary

Two boards share one twisted pair through their MAX485 modules. Give the slave a light sensor, and the master asks for its reading with Modbus.

## complete

The master asks, the slave answers, over two wires. RS-485 sends each bit as a difference between A and B, so noise that hits both wires cancels out. That is why it works over hundreds of metres.

## step:add-sensor

Both boards have **Python** Programs loaded, and each has a **MAX485 RS-485 module**: **DI** on **GP0**, **RO** on **GP1**, **DE** and **RE** on **GP2**, and **A** to **A**, **B** to **B** between them.

Give the slave (the right-hand board) a light sensor: an **LDR** from its **3V3** to **GP26**, and a **10 kΩ resistor** from **GP26** to **GND**.

## step:run-it

Press **Run** and open the **Serial monitor** for the master. The light level on the other board prints every second. Select the LDR and change its **Light**: the reading follows.

## tip:run-it

Press **Run** and open the **Serial monitor**.

## hint:needs-modules

Both boards need their **MAX485 RS-485 module**.

## hint:a-on-b

A and B are the two wires of the pair: they must not be joined to each other.

## hint:needs-ldr

Drag an **LDR** from the **Parts** drawer.

## hint:ldr-not-wired

The LDR goes from the slave’s **3V3** to **GP26**, and the 10 kΩ resistor from **GP26** to **GND**.

## hint:no-answer

No answer yet. Check that **A** goes to **A** and **B** to **B**: swapped, the bits come out upside down.

## deeper:differential

A is about 2 V above B for a 1, and below it for a 0. The receiver only looks at the difference, so it ignores noise that pushes both wires up or down together.

## deeper:termination

Each module has a 120 Ω resistor across A and B. One at each end of the pair stops the signal bouncing back from the ends of a long cable.

## deeper:driver-enable

Only one module may drive the pair at a time. Each board sets DE HIGH just while it sends, then LOW to listen.

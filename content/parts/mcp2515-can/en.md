<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **MCP2515 module** puts a board on a **CAN bus**, the network cars and machines use. The MCP2515 controller talks to the board over **SPI** (SCK, SI, SO, CS and INT), and a TJA1050 transceiver drives the bus pair, **CANH** and **CANL**, on the screw terminal.

Every message has an identifier, and when two nodes talk at once the lower identifier wins without either message being spoiled. Every other node acknowledges a good message, so a node alone on the bus gets no answer.

The module has an **8 MHz crystal** (some have 16 MHz). The Program must say the same crystal (`MCP_8MHZ`), or the bit rate comes out wrong and no other node understands it. Every node on a bus needs the same bit rate. Put a **120 Ω terminator** across CANH and CANL at each end of the bus: the **J1 jumper** fits one, the **120 Ω terminator fitted** Setting here. Join CANH to CANH and CANL to CANL.

It needs **5 V** for its transceiver. It suits car diagnostics, robots and machines whose controllers share one pair of wires.

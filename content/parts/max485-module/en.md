<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **MAX485 module** turns a board's serial port into **RS-485**: one twisted pair of wires, A and B, that can carry bytes hundreds of metres to many boards. It is half duplex, so only one module may talk at a time. Raise **DE** (driver enable) to talk and pull **RE** low to listen; most people join DE and RE to one board Pin, HIGH while sending and LOW the rest of the time. Wait for the bytes to go out (`Serial.flush()`) before dropping DE, or the end of the message is lost.

**DI** takes the board's TX and **RO** gives what it hears to the board's RX. Join every module's **A** to A and **B** to B: swapped, nothing gets through. A long bus needs a **120 Ω terminator** across A and B at each end. The module has one fitted; switch off **120 Ω terminator fitted** on any module in the middle of a bus.

It runs on **5 V**; its DI reads a 3.3 V board's TX happily. It suits long serial links between boards, Modbus sensors and machines in factories and greenhouses.

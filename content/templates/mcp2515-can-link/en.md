<!-- Template. Words only: the Circuit is in mcp2515-can-link.json. -->

## title

Two boards on a CAN bus

## summary

Two boards each have an MCP2515 CAN module on SPI. One sends its dial’s position in a CAN frame with ID 0x100 five times a second; the other’s module pulls INT LOW when the frame is in, and the board sets its LED’s brightness from it. Every frame needs the other node to acknowledge it.

## run

Press **Run** and open the **Serial monitor**, then turn the dial: the LED on the other board follows. Untick **120 Ω terminator fitted** on one module and Run again to see the Diagnosis.

<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **nRF24L01** is a small 2.4 GHz radio. It sends short messages, up to 32 bytes each, to other nRF24L01 modules across a room. A board sets it up and passes it messages over SPI (CE, CSN, SCK, MOSI and MISO). Its IRQ pin goes LOW when a message arrives or a send finishes.

Two radios hear each other only when they agree on everything: the same channel (0 to 125), the same data rate (250 kbps, 1 Mbps or 2 Mbps), the same payload size, and a five-byte address that the sender writes to and the receiver has a reading pipe open on. The receiver must be listening. When a message gets through, the receiver sends back an acknowledgement, so the sender knows it arrived.

It runs on 3.3 V only: 5 V damages it, although its signal pins accept a 5 V board's levels. Sending draws short bursts of current, so put a 10 µF capacitor across VCC and GND right at the module. Without one, the radio resets or drops messages. Its 2×4 header doesn't fit a breadboard, so it sits on the Bench and you wire to its pins.

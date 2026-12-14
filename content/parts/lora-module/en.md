<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **LoRa module** is a long-range radio. It uses a chip such as the SX1278 or the RFM95, and spreads each packet over a wide band in rising "chirps", so a tiny signal can still be heard: a few kilometres in open country, from a battery that lasts for months. In return it is slow, sending only a few hundred bytes a second.

The breakout has eight Pins: GND, 3.3V, MISO, MOSI, SCK and NSS for SPI, RST to reset it, and DIO0, which goes HIGH when a packet has been sent or has arrived. It runs on 3.3 V only. The radio sits under the metal shield can, and the coiled spring is its antenna.

Two LoRa modules only hear each other when they share four things: the frequency (such as 433 MHz), the spreading factor (7 to 12: higher is slower but reaches further), the bandwidth (such as 125 kHz) and the sync word (0x12 unless both Programs change it). The `LoRa` library in C and the `lora` module in Python set them. It suits weather stations, field sensors and beacons.

<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **DS18B20** is a digital thermometer chip, here sealed in a stainless-steel tube on a waterproof cable so it can sit in water, soil or a freezer. It reads from −55 to 125 °C, to ±0.5 °C, in steps of 0.5 °C up to 0.0625 °C depending on the resolution you choose.

It talks on the **1-Wire** bus: one data wire, **DQ** (yellow), plus **VDD** (red) and **GND** (black). The board starts every message with a reset pulse, and each probe has its own 64-bit ROM code, so many probes can share one pin. DQ needs a **4.7 kΩ** pull-up resistor to the supply: the probe and the board only ever pull the line low.

A full 12-bit reading takes 750 ms. If you read before asking for a conversion, you get 85 °C, the value it powers up with.

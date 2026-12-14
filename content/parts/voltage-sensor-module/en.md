<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **voltage sensor module** is a voltage divider on a small board: a 30 kΩ and a 7.5 kΩ resistor. It divides the voltage on its screw terminal by five, so up to 25 V becomes up to 5 V, safe for a 5 V board's analog pin.

Put the voltage to measure on **VCC** and **GND**, and read **S**. Multiply what you read by five to get the voltage back. The **+** pin isn't connected to anything.

It is used to watch a battery or a solar panel.

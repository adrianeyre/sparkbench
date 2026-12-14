<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **MLX90614** is an infrared thermometer: it measures the temperature of whatever it points at without touching it, from −70 to 380 °C, and its own (the room's) temperature too. It looks through a little window in the top of its round metal can, with a field of view of about 90°, so get close to small objects.

It sits on a small board (often labelled GY-906) with four pins: VIN, GND, SCL and SDA. It talks I2C at address 0x5A, using SMBus messages with a checksum byte (PEC) at the end. Readings are ready a quarter of a second after it powers up.

It suits forehead thermometers, checking a mug or a radiator, and finding hot spots in a circuit.
